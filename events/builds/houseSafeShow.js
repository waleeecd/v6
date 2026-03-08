const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName } = require("../../configs/functions");
    
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("houseSafeShow")) {
            const [, choosen_build] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            const build = data.builds.find(build => build.privateId == choosen_build) // بيانات البيت من داتا بيز الشخص
            if(!build) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه`
            })

            if (build.safe.length <= 0) return interaction.reply({
                content: `**:x: | ليس لديك اغراض في الخزينة لعرضها**`,
                flags: [64]
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`${build.safe.map((item, i) => `**#${i + 1}** - ${itemName(item.item)} ( ${item.count} )`).join("\n")}`)
                .setFooter({ text: `الـمـخـزن | ${build.safe.length}/${build.storage}` })

            await interaction.reply({
                embeds: [embed],
                flags: [64]
            })
        }
    }
};
