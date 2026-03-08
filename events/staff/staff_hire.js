const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    EmbedBuilder
} = require("discord.js");

const userBase = require("../../Database/userBase");
const { addPoint } = require("../../configs/functions");

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        if (interaction.isButton()) {
            if (interaction.customId === "hire_staff") {

                // ✅ قائمة الرتب المسموح لها باستخدام الزر
                const allowedRoles = [
                    "1365662962601295962", // الرتبة القديمة
                    "1367616970777694219",
                    "1365464094672420884"
                ];

                // تحقق من صلاحيات أي رتبة من الرتب المسموح لها
                if (!allowedRoles.some(roleId => interaction.member.roles.cache.has(roleId))) {
                    return interaction.reply({
                        content: "**❌ ليس لديك صلاحية لاستخدام هذا الزر .**",
                        ephemeral: true
                    });
                }

                const modal = new ModalBuilder()
                    .setCustomId("hire_staff_modal")
                    .setTitle("تـوظـيـف إداري");

                const input = new TextInputBuilder()
                    .setCustomId("hire_user_input")
                    .setLabel("اكتب يوزر الشخص المراد توظيفه")
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                const row = new ActionRowBuilder().addComponents(input);
                modal.addComponents(row);

                return interaction.showModal(modal);
            }
        }

        if (interaction.isModalSubmit()) {
            if (interaction.customId === "hire_staff_modal") {
                const username = interaction.fields.getTextInputValue("hire_user_input").trim();
                const guild = interaction.guild;

                if (username === interaction.user.username) {
                    return interaction.reply({ content: "**❌ لا يمكنك توظيف نفسك**", ephemeral: true });
                }

                const member = guild.members.cache.find(m => m.user.username === username);
                if (!member) {
                    return interaction.reply({ content: "**❌ لم أجد العضو بهذا اليوزر .**", ephemeral: true });
                }

                const rolesToAdd = [
                    "1365464138549297192", // أساسية
                    "1365464137307521044",
                    "1365464135848169472"
                ];

                if (rolesToAdd.every(r => member.roles.cache.has(r))) {
                    return interaction.reply({ content: "**❌ هذا الشخص لديه الرتب مسبقًا .**", ephemeral: true });
                }

                try {
                    await member.roles.add(rolesToAdd);
                } catch (err) {
                    console.error(err);
                    return interaction.reply({ content: "**❌ حدث خطأ أثناء إعطاء الرتب .**", ephemeral: true });
                }

                // 🔹 أضف نقاط للتوظيف
                await addPoint(interaction.guild.id, interaction.user.id, "hire", 3);

                // 🔹 سجل العملية في لوق
                const logChannel = guild.channels.cache.get("1407914230576975884");
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor("Green")
                        .setTitle("📋 عملية توظيف إداري")
                        .addFields(
                            { name: "الـمـسـؤول", value: `${interaction.user} (${interaction.user.id})`, inline: true },
                            { name: "الـعـضـو", value: `${member.user} (${member.id})`, inline: true },
                            { name: "الـنـقـاط الـمـضـافـة", value: `+2 hire`, inline: true },
                        )
                        .setFooter({ text: `الـتـاريـخ: ${new Date().toLocaleString("ar-EG")}` });

                    await logChannel.send({ embeds: [embed] });
                }

                // 🔹 إرسال الاستبيان في روم محدد
                const surveyChannel = guild.channels.cache.get("1365652366397018143");
                if (surveyChannel) {
                    await surveyChannel.send({
                        content: `**__ 

مـنـور الإدارة بـيـن أخـوانـك <a:AnimEmoteLoveRed:1367113045729345538> 

- ${member}

الـرجـاء مـنـك مـراجـعـة : 

<#1365466509719371908> 

<#1365466420917571677> 

<#1365466498432372836> 

<#1387771341217992754> 

__** 
|| <@&1365464138549297192> ||`
                    });
                }

                return interaction.reply({
                    content: `<:South907:1369750926465699952> - تـم الـتـوظـيـف ${member.user} بـنـجـاح و إضـافـة لـك نـقـطـتـيـن .`,
                    ephemeral: true
                });
            }
        }
    }
};
