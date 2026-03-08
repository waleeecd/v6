const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { headquarters } = require('../../configs/headquarters.json')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("OwnHeadquarters")) {
            const owner = interaction.customId.split("_")[1]
            if (interaction.user.id != owner) return;

            const value = interaction.values[0] // ايدي المقر اللى اختاره عشان يعدل فيه
            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام المتجر`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - انت مكلبش لايمكنك التعديل على المقر**`
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`weedCollecting_${value}`)
                    .setStyle("Secondary")
                    .setLabel("تـجـمـيـع حـشـيـش"),

                new Discord.ButtonBuilder()
                    .setCustomId(`weedSafeAdd_${value}`)
                    .setStyle("Secondary")
                    .setLabel("وضـع حـشـيـش"),

                new Discord.ButtonBuilder()
                    .setCustomId(`weedSafeTake_${value}`)
                    .setStyle("Secondary")
                    .setLabel("أخـذ حـشـيـش"),

                new Discord.ButtonBuilder()
                    .setCustomId(`weedSafeShow_${value}`)
                    .setStyle("Secondary")
                    .setLabel("رؤيـة الـخـزيـنـة"),

                new Discord.ButtonBuilder()
                    .setCustomId(`weedDelivery_${value}`)
                    .setStyle("Secondary")
                    .setLabel("تـوصـيـل الـحـشـيـش")
            )

            const headquarter = data.headquarters.find(headquarter => headquarter.privateId == value)
            if (!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `**:x: | لا أستطيع إيجاد هذا المقر في بياناتك**`
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(`${headquarter.image}`)
                .setDescription(`**<:emoji_217:1366865933066567871> - مـوقـع الـمـقـر : ( ${headquarter.location} )
<:emoji_43:1367128329462874153> - سـعـر الـمـقـر : ( $${headquarter.price.toLocaleString("en-US")} )
<:SouthHS:1369757461065498675> - سـعـة الـخـزنـة ( ${headquarter.storage} )
<:emoji_220:1366866029304873010> -  مـقـر صـنـع حـشـيـش : نـوع الـمـقـر**`)

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })

        }
    }
};
