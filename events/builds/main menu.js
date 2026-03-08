const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { builds } = require('../../configs/builds.json')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("builds_menu")) {
            let value = interaction.values[0] // البيت اللى اختاره

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام المتجر**`,
                flags: [64]
            })

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            if(!userData) {
                userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                await userData.save();
            }

            userData = userData.characters[check.character]
            if(userData.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - انت مكلبش لايمكنك شراء عقار**`
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`buildBuy_${value}`)
                    .setStyle("Success")
                    .setLabel("شـراء الـمـنـزل")
            )

            const build = builds[value] // معلومات البيت اللى الشخص اختاره

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(`${build.image}`)
                .setDescription(`**<:emoji_289:1366866888012988476> — أسـم الـمـنـزل ( ${build.name} )
🚗 - سـعـة الـكـراج ( ${build.garage} سـيـارات)
📦 - سـعـة الـمـخـزن ( ${build.storage} )
<:emoji_217:1366865933066567871> - مـوقـع الـمـنـزل ( ${build.location} )
<:emoji_43:1367128329462874153> - سـعـر الـمـنـزل ( ${build.price.toLocaleString("en-US")} ) **`)

            interaction.message.edit({ components: interaction.message.components })
            await interaction.reply({
                embeds: [embed],
                flags: [64],
                components: [row]
            })

        }
    }
};
