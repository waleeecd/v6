const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("staff_point")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id });
                await data.save();
            }

            if (!data.staff_role) return interaction.reply({
                content: `:x: | تعذر الكشف عن النقاط بسبب عدم تعيين رتبة الادارة`,
                flags: [64]
            });

            if (!interaction.guild.roles.cache.get(data.staff_role)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`,
                flags: [64]
            });

            if (!interaction.member.roles.cache.has(data.staff_role)) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستخدام هذا الزر لانك لست اداري`,
                flags: [64]
            });

            let user = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!user) {
                user = new userBase({ guild: interaction.guild.id, user: interaction.user.id });
                await user.save();
            }

            if (!user.points) user.points = {};

            // 🧠 حساب المجموع الكلي شامل help_trip و hire
            let totalPoints = 
                (user.points.start_game || 0) +
                (user.points.join_game || 0) +
                (user.points.id || 0) +
                (user.points.gmc || 0) +
                (user.points.take_ticket || 0) +
                (user.points.tf3el || 0) +
                (user.points.take_report || 0) +
                (user.points.others || 0) +
                (user.points.help_trip || 0) +
                (user.points.hire || 0);

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "كـشـف الـنـقـاط" })
                .setThumbnail(interaction.guild.iconURL())
                .setTimestamp()
                .setFooter({ text: interaction.user.username, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                .setDescription(`**<:South_Side:1369372298959654924> - فـتـح رحـلـة | ${user.points.start_game || 0}

<:South_Side:1369372298959654924> - حـضـور رحـلـة | ${user.points.join_game || 0}

<:South_Side:1369372298959654924> - مسـاعـدة رحـلـة | ${user.points.help_trip || 0}

<:South_Side:1369372298959654924> - قـبـول هـويـات | ${user.points.id || 0}

<:South_Side:1369372298959654924> - حـضـور رقـابـي | ${user.points.gmc || 0}

<:South_Side:1369372298959654924> - إسـتـلام تـذكـرة | ${user.points.take_ticket || 0}

<:South_Side:1369372298959654924> - الـتـفـعـيـل | ${user.points.tf3el || 0}

<:South_Side:1369372298959654924> - إسـتـلام شـكـوى | ${user.points.take_report || 0}

<:South_Side:1369372298959654924> - الإضـافـة | ${user.points.others || 0}

<:South_Side:1369372298959654924> - الـتـوظـيـف الإداري | ${user.points.hire || 0}

<:South_Side:1369372298959654924> - الـمـجـمـوع الـكـلـي | ${totalPoints}**`);

            await interaction.reply({
                embeds: [embed],
                flags: [64]
            });
        }
    }
};
