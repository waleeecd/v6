const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , { cars } = require('../../configs/cars.json')
    , userBase = require('../../Database/userBase');
    
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("carBuildchoose_")) {
            const value = interaction.customId.split("_")[1] // السيارة اللى الشخص مختارها
            , car = cars[value] // معلومات السيارة
            , choosen_build = interaction.values[0] // البيت اللي الشخص اختاره

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            let build = data.builds.find(b => b.privateId == choosen_build)
            if(!build) return interaction.update({
                components: [],
                embeds: [],
                content: `**:x: | فشلت عملية شراء السيارة ، لا استطيع ايجاد هذا العقار داخل بياناتك ربما تم بيعه او حذفه**`
            })

            if(build.garage <= build.cars.length) return interaction.update({
                content: `**:x: | الكراج مملتئ لا يمكنك شراء سيارات أخرى**`,
                flags: [64],
                components: [],
                embeds: []
            })

            let car_check = build.cars.find(c => c.name.toLowerCase() == car.name.toLowerCase()) // لو اشتراها قبل كدة لنفس البيت
            if (car_check) return interaction.update({
                content: `**:x: | لقد قمت بشراء هذه السيارة لهذا البيت من قبل**`,
                flags: [64],
                components: [],
                embeds: []
            })

            if (data.cash < car.price) return interaction.reply({
                content: `**:x: | رصيدك الكاش أقل من سعر السيارة**`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                .setCustomId(`carBuyConfirm_${value}_${choosen_build}`)
                .setStyle("Success")
                .setLabel("شـراء"),

                new Discord.ButtonBuilder()
                .setCustomId("carBuyCancel")
                .setStyle("Danger")
                .setLabel("إلـغـاء")
            )

            interaction.update({
                components: [row],
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_220:1366866029304873010> - هـل تـريـد إكـمـال عـمـلـيـة الـشـراء ؟**`)]
            })
        }
    }
};
