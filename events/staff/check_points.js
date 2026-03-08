const Discord = require('discord.js')
const guildBase = require('../../Database/guildBase')
const userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId.startsWith("check_points")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.points_admin) return interaction.reply({
                content: `:x: | تعذر كشف نقاط بسبب عدم تعيين رتبة مسؤولين النقاط`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.points_admin)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة مسؤولين النقاط داخل السيرفر`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has(data.points_admin)) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستخدام هذا الزر لانك لست مسؤول عن النقاط`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`showPoints`)
                .setTitle('كـشـف نـقـاط');

            const userId = new Discord.TextInputBuilder()
                .setCustomId('userId')
                .setLabel("أيـدي الـشـخـص دسـكـورد")
                .setPlaceholder("مـثـل : 922208402875236364")
                .setRequired(true)
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(userId)
            modal.addComponents(row1);
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("showPoints")) {
            const userId = interaction.fields.getTextInputValue('userId');
            const member = interaction.guild.members.cache.get(userId)

            if (!member) return interaction.reply({
                content: `:x: | لا استطيع ايجاد عضو بهذا الايدي داخل هذا السيرفر`,
                flags: [64]
            })

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            if (!data.staff_role) return interaction.reply({
                content: `:x: | تعذر الكشف عن النقاط بسبب عدم تعيين رتبة الادارة`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.staff_role)) return interaction.reply({
                content: `**:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر**`,
                flags: [64]
            })

            if (!member.roles.cache.has(data.staff_role)) return interaction.reply({
                content: `**:x: | لا يمكنك الكشف عن نقاط هذا الايدي لانه ليس اداري**`,
                flags: [64]
            })

            let user = await userBase.findOne({ guild: interaction.guild.id, user: member.id })
            if (!user) {
                user = new userBase({ guild: interaction.guild.id, user: member.id })
                await user.save();
            }

            if (!user.points) user.points = {};

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "كـشـف الـنـقـاط" })
                .setThumbnail(interaction.guild.iconURL())
                .setTimestamp()
                .setFooter({ text: member.user.username, iconURL: member.user.avatarURL({ dynamic: true }) })
                .setDescription(`**<:South_Side:1369372298959654924> - فـتـح رحـلـة | ${user.points.start_game || 0}
                
<:South_Side:1369372298959654924> - حـضـور رحـلـة | ${user.points.join_game || 0}

<:South_Side:1369372298959654924> - قـبـول هـويـات | ${user.points.id || 0}

<:South_Side:1369372298959654924> - حـضـور رقـابـي | ${user.points.gmc || 0}

<:South_Side:1369372298959654924> - إسـتـلام تـذكـرة | ${user.points.take_ticket || 0}

<:South_Side:1369372298959654924> - الـتـفـعـيـل | ${user.points.tf3el || 0}

<:South_Side:1369372298959654924> - إسـتـلام شـكـوى | ${user.points.take_report || 0}

<:South_Side:1369372298959654924> - الإضـافـة | ${user.points.others || 0}

<:South_Side:1369372298959654924> - التوظيف الإداري | ${user.points.hire || 0}

<:South_Side:1369372298959654924> - الـمـجـمـوع الـكـلـي | ${Object.values(user.points).reduce((acc, val) => acc + val, 0)}**`)

            await interaction.reply({
                embeds: [embed],
                flags: [64]
            })
        }
    }
};
