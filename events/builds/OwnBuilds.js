const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { builds } = require('../../configs/builds.json')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("OwnBuilds")) {
            const owner = interaction.customId.split("_")[1]
            if (interaction.user.id != owner) return;

            const value = interaction.values[0] // ايدي البيت اللى اختاره عشان يعدل فيه
            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام المتجر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - انت مكلبش لايمكنك التعديل عقار**`
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`houseCars_${value}`)
                    .setStyle("Secondary")
                    .setLabel("كـراج الـمـنـزل"),

                new Discord.ButtonBuilder()
                    .setCustomId(`houseSafeAdd_${value}`)
                    .setStyle("Secondary")
                    .setLabel("وضـع غـرض"),

                new Discord.ButtonBuilder()
                    .setCustomId(`houseSafeTake_${value}`)
                    .setStyle("Secondary")
                    .setLabel("أخـذ غـرض"),

                new Discord.ButtonBuilder()
                    .setCustomId(`houseSafeShow_${value}`)
                    .setStyle("Secondary")
                    .setLabel("رؤيـة الـخـزيـنـة")
            )

            let row2 = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`houseSell_${value}`)
                    .setStyle("Danger")
                    .setLabel("بـيـع الـمـنـزل")
            )

            const build = data.builds.find(build => build.privateId == value)
            if(!build) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه`
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(`${build.image}`)
                .setDescription(`**<:emoji_289:1366866888012988476> — أسـم الـمـنـزل ( ${build.name} )
🚗 - سـعـة الـكـراج ( ${build.garage} سـيـارات)
📦 - سـعـة الـمـخـزن ( ${build.storage} )
<:emoji_217:1366865933066567871> - مـوقـع الـمـنـزل ( ${build.location} )
<:emoji_43:1367128329462874153> - سـعـر الـمـنـزل ( ${build.price.toLocaleString("en-US")} ) **`)

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row, row2]
            })

        }
    }
};
