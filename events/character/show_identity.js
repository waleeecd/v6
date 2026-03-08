const guildBase = require('../../Database/guildBase')
const userBase = require('../../Database/userBase')
const Discord = require("discord.js");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId === "character") {
            if (interaction.values[0] === "show_identity") {
                let data = await guildBase.findOne({ guild: interaction.guild.id })
                if (!data) {
                    data = new guildBase({ guild: interaction.guild.id })
                    await data.save();
                }

                if (!data.game) return interaction.reply({
                    content: `:x: | الاقيام مقفلة في الوقت الحالي`,
                    flags: [64]
                })

                let check = data.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `:x: | انت غير مسجل دخول في القيم`,
                    flags: [64]
                })

                let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                db = db.characters[check.character]

                let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_215:1366865818775851139> - الأسـم الأول | ${db.id.first}
            
<:emoji_215:1366865818775851139> - الأسـم الأخـيـر | ${db.id.last}

<:emoji_215:1366865818775851139> -  تـاريـخ الـمـيـلاد | ${db.id.date}

<:emoji_215:1366865818775851139> - مـكـان الـمـيـلاد | ${db.id.place}

<:emoji_215:1366865818775851139> - الـجـنـس | ${db.id.gender}

<:emoji_215:1366865818775851139> - رقـم هـويـتـك | ${db.id.number}**`)
                .setThumbnail(interaction.guild.iconURL())
                .setTimestamp();

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    embeds: [embed],
                    flags: [64]
                });
            }
        }
    }
}
