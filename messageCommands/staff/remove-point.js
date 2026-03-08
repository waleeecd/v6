const {
    StringSelectMenuBuilder,
    ActionRowBuilder
} = require("discord.js");

const userBase = require('../../Database/userBase');
const guildBase = require('../../Database/guildBase');

module.exports = {
    name: `ازالة-نقاط`,
    run: async (client, message, args, Discord) => {

        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.points_admin) return message.reply({
            content: `:x: | تعذر إزالة نقاط بسبب عدم تعيين رتبة مسؤولين النقاط`
        });

        if (!message.guild.roles.cache.get(data.points_admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة مسؤولين النقاط داخل السيرفر`
        });

        // الرتب المسموح لها استخدام الأمر
        const extraRoles = [
            "1367616970777694219",
            "1365502435342160004",
            "1365464142688948244"
        ];

        // التحقق من صلاحية العضو
        if (
            !message.member.roles.cache.has(data.points_admin) &&
            !extraRoles.some(r => message.member.roles.cache.has(r))
        ) {
            return message.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الامر**`
            });
        }

        let member = message.mentions.members.first();
        if (!member) return message.reply({
            content: `**:x: | يجب عليك منشن الاداري الذي تريد خصم نقاط منه**`
        });

        if (member.user.bot) return message.reply({
            content: `:x: | لا تستطيع خصم نقاط من بوتات`
        });

        if (!member.roles.cache.has(data.staff_role)) return message.reply({
            content: `**:x: | لا يمكنك ازالة نقاط من غير الاداريين**`
        });

        let amount = args[1];
        if (!amount || isNaN(amount)) return message.reply({
            content: `**:x: | يجب عليك تحديد كمية النقاط الذي تريد خصمها من العضو**`
        });

        let user = await userBase.findOne({ guild: message.guild.id, user: member.user.id });
        if (!user) {
            user = new userBase({ guild: message.guild.id, user: member.user.id });
            await user.save();
        }

        // خريطة أسماء الأقسام
        const sections = {
            start_game: "فتح رحلة",
            join_game: "حضور رحلة",
            id: "قبول هويات",
            gmc: "حضور رقابي",
            take_ticket: "استلام تذكرة",
            tf3el: "التفعيل",
            take_report: "استلام شكوى",
            others: "الإضافة",
            help_trip: "مساعدة رحلة",
            hire: "التوظيف الإداري"
        };

        // منيو اختيار القسم
        let menu = new StringSelectMenuBuilder()
            .setCustomId(`removePoints-${member.user.id}-${amount}`)
            .setPlaceholder("اختر نوع النقاط لإزالتها")
            .addOptions(
                Object.entries(sections).map(([key, label]) => ({
                    label,
                    value: key
                }))
            );

        let row = new ActionRowBuilder().addComponents(menu);

        await message.reply({
            content: `📌 | اختر نوع النقاط لإزالتها من العضو ${member}`,
            components: [row]
        });

        // ====== listener للتفاعل ======
        const filter = (i) =>
            i.customId.startsWith("removePoints-") &&
            i.user.id === message.author.id;

        const collector = message.channel.createMessageComponentCollector({
            filter,
            time: 60_000
        });

        collector.on("collect", async (interaction) => {
            let [_, userId, amount] = interaction.customId.split("-");
            let section = interaction.values[0]; // نوع النقاط

            let user = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            if (!user) {
                return interaction.reply({ content: "❌ | لم يتم العثور على بيانات العضو", ephemeral: true });
            }

            if (user.points[section] < Number(amount)) {
                return interaction.reply({
                    content: `❌ | العضو لا يملك نقاط كافية في قسم **${sections[section]}**`,
                    ephemeral: true
                });
            }

            user.points[section] -= Number(amount);
            await user.save();

            await interaction.reply({
                content: `✅ | تم خصم ${amount} نقطة من قسم **${sections[section]}** للعضو <@${userId}>`
            });

            collector.stop();
        });

        collector.on("end", (collected) => {
            if (collected.size === 0) {
                message.reply({ content: "⌛ | انتهى الوقت ولم يتم اختيار القسم." });
            }
        });
    }
};
