const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { headquarters } = require('../../configs/headquarters.json')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("headquarters_menu")) {
            let value = interaction.values[0] // المقر اللى اختاره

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
            if (!userData) {
                userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                await userData.save();
            }

            userData = userData.characters[check.character]
            if (userData.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - انت مكلبش لايمكنك شراء مقر**`
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`headquarterBuy_${value}`)
                    .setStyle("Success")
                    .setLabel("شـراء الـمـقـر")
            )

            const headquarter = headquarters[value] // معلومات المقر اللى الشخص اختاره

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(`${headquarter.image}`)
                .setDescription(`**<:emoji_217:1366865933066567871> - مـوقـع الـمـقـر : ( ${headquarter.location} )
<:emoji_43:1367128329462874153> - سـعـر الـمـقـر : ( $${headquarter.price.toLocaleString("en-US")} )
<:SouthHS:1369757461065498675> - سـعـة الـخـزنـة ( ${headquarter.storage} )
<:emoji_220:1366866029304873010> -  مـقـر صـنـع حـشـيـش : نـوع الـمـقـر**`)

            interaction.message.edit({ components: interaction.message.components })
            await interaction.reply({
                embeds: [embed],
                flags: [64],
                components: [row]
            })

        }
    }
};
