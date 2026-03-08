const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "game_alert") {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.games_admin) return interaction.reply({
                content: `:x: | لا يمكنك وضع تنبيهات الرحلة بسبب عدم تعيين مسؤولين الاقيام`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.games_admin)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة مسؤولين الاقيام داخل السيرفر`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has(data.games_admin)) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستخدام هذا الزر لانك غير مسؤول عن الاقيام`,
                flags: [64]
            })

            if (!data.game) return interaction.reply({
                content: `:x: | لا يمكنك وضع تنبيهات الرحلة بسبب أن الاقيام مقفلة في الوقت الحالي`,
                flags: [64]
            })

            if (!data.game_channels) return interaction.reply({
                content: `:x: | لا يمكنك تنبيه القيم بسبب عدم تعين رومات الاقيام`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId("alert_choose")
                    .setMaxValues(1)
                    .setPlaceholder("أنـقـر لـرؤيـة أنـواع الـتـنـبـيـهـات")
                    .addOptions([
                        { label: "بـدء الـرحـلـة", description: "إرسال تنبيه أن الرحلة بدأت", value: "alert_start" },
                        { label: "اسـتـمـرار الـرحـلـة", description: "إرسال تنبيه أن الرحلة مستمرة", value: "alert_continue" },
                        { label: "تـنـبـيـه طـرد", description: "تصويت على طرد شخص", value: "vote_kick" },
                        { label: "تـنـبـيـه يـدوي", description: "إنـزال تـنـبـيـه بالـصـيـغـة الـذي تـريـدهـا", value: "south_alert" }
                    ])
            )

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "لـوحـة تـحـكـم الأقـيـام" })
                .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394422160147087482/IMG_6439.png?ex=6876c056&is=68756ed6&hm=ec0d946ddbf895a393a371f62a999ae9ddbb45837241844cd479845434bafb03&")
                .setDescription(`**<:SouthHS:1369757461065498675> - قـم بـأخـتـيـار نـوع الـتـنـبـيـه**`);

            await interaction.reply({ components: [row], embeds: [embed], flags: [64] })
        }

        if (interaction.customId === "alert_choose") {
            let choice = interaction.values[0];
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            if (!data.game_channels) return interaction.reply({ content: `:x: | لا يمكنك تنبيه القيم بسبب عدم تعين رومات الاقيام`, flags: [64] })

            let ch = interaction.guild.channels.cache.get(data.game_channels.ads)
            if (!ch) return interaction.reply({ content: `:x: | تعذر وضع تنبيهات الرحلة بسبب عدم إيجاد روم تنبيهات الاقيام داخل هذا السيرفر`, flags: [64] })

            let logCh = interaction.guild.channels.cache.get("1388606536825438309");

            let embed = new Discord.EmbedBuilder().setColor("#470283").setImage("https://i.imgur.com/CiuZFiO.png")

            if (choice === "alert_start") {
                embed.setDescription(`**<:emoji_251:1366866688901120021> - إشـعـار تـنـبـيـه إداري\n\n<:emoji_252:1366866546793779352> - الـتـنـبـيـه | تـم بـدأ الـرحـلـة حـيـاكـم الـلـه\n\n<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم أوقـات سـعـيـدة فـي سـاوث سـايـد**`)
                ch.send({ embeds: [embed], content: `||@everyone||` })
                interaction.reply({ content: `**:white_check_mark: | تم التنبيه على بدأ الرحلة بنجاح**`, flags: [64] })
                if (logCh) logCh.send(`**📢 تم إرسال تنبيه\nالإداري: ${interaction.user}\nنوع التنبيه: بدء الرحلة**`);
            } else if (choice === "alert_continue") {
                embed.setDescription(`**<:emoji_252:1366866546793779352> - إشـعـار تـنـبـيـه إداري\n\n<:SouthHS:1369757461065498675> - الـتـنـبـيـه | الـرحـلـة مـسـتـمـره لـحـد الان حـيـاكـم الـلـه\n\n<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم أوقـات سـعـيـدة فـي سـاوث سـايـد**`)
                ch.send({ embeds: [embed], content: `||@everyone||` })
                interaction.reply({ content: `:white_check_mark: | تم التنبيه على استمرار الرحلة بنجاح`, flags: [64] })
                if (logCh) logCh.send(`**📢 تم إرسال تنبيه\nالإداري: ${interaction.user}\nنوع التنبيه: استمرار الرحلة**`);
            } else if (choice === "vote_kick") {
                const modal = new Discord.ModalBuilder().setCustomId(`alertGame_kick`).setTitle('إنـزال تـنـبـيـه');
                const input = new Discord.TextInputBuilder().setCustomId('kick_user').setLabel("ايـدي الـمـخـرب").setStyle("Short");
                modal.addComponents(new Discord.ActionRowBuilder().addComponents(input));
                await interaction.showModal(modal);
            } else if (choice === "south_alert") {
                const modal = new Discord.ModalBuilder().setCustomId(`alertGame_south`).setTitle('إنـزال تـنـبـيـه');
                const input = new Discord.TextInputBuilder().setCustomId('south_user').setLabel("الـتـنـبـيـه").setStyle("Short");
                modal.addComponents(new Discord.ActionRowBuilder().addComponents(input));
                await interaction.showModal(modal);
            }
        }

        if (interaction.customId === "alertGame_kick") {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            let ch = interaction.guild.channels.cache.get(data.game_channels.ads)
            let logCh = interaction.guild.channels.cache.get("1388606536825438309");
            const ADS = interaction.fields.getTextInputValue('kick_user')
            let embedd = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.imgur.com/CiuZFiO.png")
                .setDescription(`**<:emoji_251:1366866688901120021> - إشـعـار تـنـبـيـه إداري\n\n<:emoji_252:1366866546793779352> - الـرجـاء مـن الـجـمـيـع تـصـويـت طـرد عـلـى | ( ${ADS} )\n\n<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم أوقـات سـعـيـدة فـي سـاوث سـايـد**`)
            ch.send({ embeds: [embedd], content: `||@everyone||` })
            interaction.reply({ content: `**:white_check_mark: | تم إرسال التنبيه بنجاح**`, flags: [64] })
            if (logCh) logCh.send(`**📢 تم إرسال تنبيه\nالإداري: ${interaction.user}\nنوع التنبيه: طرد (ID: ${ADS})**`);
        }

        if (interaction.customId === "alertGame_south") {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            let ch = interaction.guild.channels.cache.get(data.game_channels.ads)
            let logCh = interaction.guild.channels.cache.get("1388606536825438309");
            const ADS = interaction.fields.getTextInputValue('south_user')
            let embedd = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.imgur.com/CiuZFiO.png")
                .setDescription(`**<:emoji_251:1366866688901120021> - إشـعـار تـنـبـيـه إداري\n\n<:emoji_252:1366866546793779352> - الـتـنـبـيـه | ${ADS}\n\n<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم أوقـات سـعـيـدة فـي سـاوث سـايـد**`)
            ch.send({ embeds: [embedd], content: `||@everyone||` })
            interaction.reply({ content: `:white_check_mark: | تم إرسال التنبيه بنجاح`, flags: [64] })
            if (logCh) logCh.send(`**📢 تم إرسال تنبيه\nالإداري: ${interaction.user}\nنوع التنبيه: يدوي\nالنص: ${ADS}**`);
        }
    }
};
