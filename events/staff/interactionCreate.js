const Discord = require("discord.js");
const userBase = require("../../Database/userBase"); // المسار صحيح حسب مشروعك
const roleIDs = [
  "1365464100221616188","1365464101593022466","1365464103002574908","1365464105787592815",
  "1365464107326636132","1365464108765286460","1365464111676129311","1365464114738106478",
  "1365464116030083252","1365464117816590368","1365464119314088047","1365464126809178265",
  "1365464128222920805","1365464129501921382","1365464131213463653","1365464132949901323",
  "1365464134283427941","1365464135848169472","1365464137307521044","1365464138549297192",
  "1365464142688948244","1365464152167940188","1365464159218696284","1365464173949227029",
  "1365464175341731840","1365464183352725524","1365464187555549265","1365464189044260954",
  "1365464192068489216","1365464202646524045","1365501138706628731","1365502435342160004",
  "1365658708344049694","1365660583206322288","1365660784490844220","1365660942704316497",
  "1365661251228663818","1365661378463137822","1365662596958650398","1365662962601295962",
  "1367028983932911689","1367598656118849607","1367599259628601364","1367613939545800774",
  "1367613973859668038","1367614012195340419","1367614044869099650","1368327262843310163",
  "1400175975421051046"
];

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        try {
            if (!interaction) return;
            if (!interaction.isButton() && !interaction.isModalSubmit()) return;

            // ----- زر الإجازة -----
            if (interaction.isButton() && interaction.customId === "vacation_menu") {
                const takeBtn = new Discord.ButtonBuilder()
                    .setCustomId("vacation_take")
                    .setLabel("طلب إجازة")
                    .setStyle(Discord.ButtonStyle.Success);

                const row = new Discord.ActionRowBuilder().addComponents(takeBtn);

                return interaction.reply({ content: "اختر أحد الخيارات:", components: [row], ephemeral: true });
            }

            // ----- طلب الإجازة -----
            if (interaction.isButton() && interaction.customId === "vacation_take") {
                const member = interaction.member;
                const hasRole = member.roles.cache.some(r => roleIDs.includes(r.id));
                if (!hasRole) return interaction.reply({ content: "❌ أنت لا تملك أي رتبة من رتب الإدارة المطلوبة.", ephemeral: true });

                const modal = new Discord.ModalBuilder().setCustomId("vacation_modal").setTitle("طلب إجازة");

                const daysInput = new Discord.TextInputBuilder()
                    .setCustomId("vac_days")
                    .setLabel("مدة الإجازة (أيام: 1 - 4)")
                    .setStyle(Discord.TextInputStyle.Short)
                    .setPlaceholder("اكتب رقم من 1 إلى 4")
                    .setMinLength(1)
                    .setMaxLength(2)
                    .setRequired(true);

                const reasonInput = new Discord.TextInputBuilder()
                    .setCustomId("vac_reason")
                    .setLabel("سبب الإجازة")
                    .setStyle(Discord.TextInputStyle.Paragraph)
                    .setPlaceholder("اكتب سبب الإجازة...")
                    .setMinLength(3)
                    .setMaxLength(300)
                    .setRequired(true);

                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(daysInput),
                    new Discord.ActionRowBuilder().addComponents(reasonInput)
                );

                return interaction.showModal(modal);
            }

            // ----- مودال الإجازة -----
            if (interaction.isModalSubmit() && interaction.customId === "vacation_modal") {
                const member = interaction.member;
                const guild = interaction.guild;

                const daysRaw = interaction.fields.getTextInputValue("vac_days").trim();
                const reason = interaction.fields.getTextInputValue("vac_reason").trim();

                const days = parseInt(daysRaw, 10);
                if (isNaN(days) || days < 1 || days > 4) {
                    return interaction.reply({ content: "❌ مدة الإجازة غير صحيحة. أدخل رقم من 1 إلى 4.", ephemeral: true });
                }

                let userDoc = await userBase.findOne({ guild: guild.id, user: member.id });
                if (!userDoc) userDoc = await userBase.create({ guild: guild.id, user: member.id });

                // تحقق الكول داون 10 أيام
                if (userDoc.vacation && userDoc.vacation.cooldown && userDoc.vacation.cooldown > Date.now()) {
                    const remainingMs = userDoc.vacation.cooldown - Date.now();
                    const remainingDays = Math.ceil(remainingMs / 86400000);
                    return interaction.reply({ content: `⚠️ لا يمكنك طلب إجازة الآن. المتبقي في الكول داون: **${remainingDays} يوم**.`, ephemeral: true });
                }

                const rolesToRemove = member.roles.cache.filter(r => roleIDs.includes(r.id)).map(r => r.id);
                if (rolesToRemove.length > 0) await member.roles.remove(rolesToRemove).catch(console.error);

                const endAt = Date.now() + days * 86400000;
                const cooldown = Date.now() + 10 * 86400000; // كول داون 10 أيام

                userDoc.vacation = {
                    active: true,
                    roles: rolesToRemove,
                    reason,
                    endAt,
                    cooldown,
                    notified: false
                };
                await userDoc.save();

                const logChannel = guild.channels.cache.get("1370090535108481095");
                const daysTxt = days === 1 ? "يوم واحد" : `${days} أيام`;
                if (logChannel) {
                    logChannel.send(`🟡 **طلب إجازة جديد**\n> الإداري: <@${member.id}>\n> المدة: ${daysTxt}\n> السبب: ${reason}`);
                }

                return interaction.reply({ content: `✔ تم تسجيل الإجازة (${daysTxt}). تم سحب الرتب المتاحة وحفظها.`, ephemeral: true });
            }

            // ----- تفاعل زر إرجاع الرتب موجود للتوافق مع الملف الآخر -----
            if (interaction.isButton() && (interaction.customId === "vacation_return" || interaction.customId === "return_roles_direct")) {
                const member = interaction.member;
                const guild = interaction.guild;

                let userDoc = await userBase.findOne({ guild: guild.id, user: member.id });
                if (!userDoc || !userDoc.vacation || !userDoc.vacation.active || !userDoc.vacation.roles?.length) {
                    return interaction.reply({ content: "❌ لا توجد رتب محفوظة لإرجاعها لديك.", ephemeral: true });
                }

                try {
                    await member.roles.add(userDoc.vacation.roles).catch(console.error);
                } catch (err) {
                    console.error(err);
                }

                userDoc.vacation = {
                    active: false,
                    roles: [],
                    reason: "",
                    endAt: 0,
                    cooldown: userDoc.vacation.cooldown || 0,
                    notified: false
                };
                await userDoc.save();

                return interaction.reply({ content: "✔ تم إرجاع رتبك بنجاح.", ephemeral: true });
            }

        } catch (err) {
            console.error("Interaction error:", err);
            if (!interaction.replied) interaction.reply({ content: "حدث خطأ داخلي.", ephemeral: true }).catch(() => {});
        }
    }
};
