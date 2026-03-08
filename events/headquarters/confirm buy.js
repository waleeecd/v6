const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , { headquarters } = require('../../configs/headquarters.json')
    , userBase = require('../../Database/userBase')
    , { logs } = require("../../configs/info.json");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("headquarterBuy_")) {
            const value = interaction.customId.split("_")[1] // المقر اللى الشخص اختاره
                , headquarter = headquarters[value]; // معلومات المقر

            Object.assign(headquarter, {
                safe: [],
                privateId: Date.now().toString(10) % 100000000
            }); // إضافة خزنة للمقر وايدي للمقر

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            let house_check = data.headquarters.find(c => c.location.toLowerCase() == headquarter.location.toLowerCase())
            if (house_check) return interaction.update({
                content: `**:x: | لقد قمت بشراء هذا المقر من قبل**`,
                flags: [64],
                components: [],
                embeds: []
            })

            if (data.cash < headquarter.price) return interaction.reply({
                content: `**:x: | رصيدك الكاش أقل من سعر المقر**`,
                flags: [64]
            })

            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $push: {
                        [`characters.${check.character}.headquarters`]: headquarter // هيضيف المقر في مقرات الشخص
                    },
                    $inc: {
                        [`characters.${check.character}.cash`]: -Number(headquarter.price) // هيخصم سعر المقر من الكاش
                    }
                }
            );

            interaction.update({
                components: [],
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم شـراء الـمـقـر بـنـجـاح**`)]
            })

            // رسالة اللوق
            let channel = interaction.guild.channels.cache.get(logs["inv"])
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_289:1366866888012988476> - الـمـقـر | ${headquarter.location}

<:emoji_43:1367128329462874153> - بـسـعـر | ${headquarter.price}

South Side System .**`)]
            })
        }
    }
};
