const {
    StringSelectMenuBuilder,
    ActionRowBuilder,
    EmbedBuilder
} = require("discord.js");

const userBase = require('../../Database/userBase');
const guildBase = require('../../Database/guildBase');

module.exports = {
    name: `اضافة-نقاط`,
    run: async (client, message, args, Discord) => {

        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.points_admin) return message.reply({
            content: `:x: | تعذر اضافة نقاط بسبب عدم تعيين رتبة مسؤولين النقاط`
        });

        if (!message.guild.roles.cache.get(data.points_admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة مسؤولين النقاط داخل السيرفر`
        });

        const extraRoles = [
            "1367616970777694219",
            "1365464094672420884",
            "1365446927772287097"
        ];

        if (
            !message.member.roles.cache.has(data.points_admin) &&
            !extraRoles.some(r => message.member.roles.cache.has(r))
        ) {
            return message.reply({
                content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر`
            });
        }

        let member = message.mentions.members.first();
        if (!member) return message.reply({
            content: `:x: | يجب عليك منشن الاداري الذي تريد إضافة نقاط له`
        });

        if (member.user.bot) return message.reply({
            content: `:x: | لا تستطيع إضافة نقاط إلي بوتات`
        });

        if (!member.roles.cache.has(data.staff_role)) return message.reply({
            content: `:x: | لا يمكنك إضافة نقاط لغير الاداريين`
        });

        let amount = args[1];
        if (!amount || isNaN(amount)) return message.reply({
            content: `:x: | يجب عليك تحديد كمية النقاط الذي تريد إضافتها للعضو`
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
            .setCustomId(`addPoints-${member.user.id}-${amount}`)
            .setPlaceholder("اختر نوع النقاط لإضافتها")
            .addOptions(
                Object.entries(sections).map(([key, label]) => ({
                    label,
                    value: key
                }))
            );

        let row = new ActionRowBuilder().addComponents(menu);

        await message.reply({
            content: `📌 | اختر نوع النقاط لإضافتها للعضو ${member}`,
            components: [row]
        });

        // ====== listener للتفاعل ======
        const filter = (i) =>
            i.customId.startsWith("addPoints-") &&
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

            user.points[section] += Number(amount);
            await user.save();

            // 🟢 رسالة عامة للجميع في نفس الروم
            await interaction.channel.send({
                content: `✅ | تم إضافة **${amount}** نقطة في قسم **${sections[section]}** للعضو <@${userId}> بواسطة <@${interaction.user.id}>`
            });

            // 🟢 إرسال لوق للروم المخصص
            const logChannel = interaction.guild.channels.cache.get("1419969645460459590");
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle("إضافة نقاط")
                    .setColor("Green")
                    .addFields(
                        { name: "المسؤول", value: `<@${interaction.user.id}>`, inline: true },
                        { name: "المستلم", value: `<@${userId}>`, inline: true },
                        { name: "العدد", value: `${amount}`, inline: true },
                        { name: "القسم", value: `${sections[section]}`, inline: true }
                    )
                    .setTimestamp();
                logChannel.send({ embeds: [embed] });
            }

            // 🟢 تحديث الرسالة الأصلية لإخفاء المنيو
            await interaction.update({ components: [] });

            collector.stop();
        });

        collector.on("end", (collected) => {
            if (collected.size === 0) {
                message.reply({ content: "⌛ | انتهى الوقت ولم يتم اختيار القسم." });
            }
        });
    }
};
