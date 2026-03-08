const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName } = require("../../configs/functions");
    
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("weedSafeShow")) {
            const [, choosen_headquarter] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            const headquarter = data.headquarters.find(headquarter => headquarter.privateId == choosen_headquarter) // بيانات المقر من داتا بيز الشخص
            if(!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `**:x: | لا أستطيع إيجاد هذا المقر في بياناتك**`
            })

            if (headquarter.safe.length <= 0) return interaction.reply({
                content: `**:x: | ليس لديك اغراض في الخزينة لعرضها**`,
                flags: [64]
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`${headquarter.safe.map((item, i) => `**#${i + 1}** - ${itemName(item.item)} ( ${item.count} )`).join("\n")}`)
                .setFooter({ text: `الـكـميـة | ${headquarter.safe.find(i => i.item === "حشيش")?.count || 0}/${headquarter.storage} حـبـة` })

            await interaction.reply({
                embeds: [embed],
                flags: [64]
            })
        }
    }
};
