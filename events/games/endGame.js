const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js')
    , { endInterval } = require("./priority.js")
    , { users: collecting } = require("../manufacturing/collecting.js")
    , { users: manufacturing } = require("../manufacturing/manufacturing.js")
    , { users: upgrade } = require("../manufacturing/upgrade.js")
    , { list: tlweetListed } = require("../tlweet/accept.js");
    
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "game_end") {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.games_admin) return interaction.reply({
                content: `:x: | لا يمكنك إنهاء القيم بسبب عدم تعيين مسؤولين الاقيام`,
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
                content: `:x: | الاقيام مقفلة في الوقت الحالي بالفعل`,
                flags: [64]
            })

            if (!data.game_channels) return interaction.reply({
                content: `:x: | لا يمكنك إنهاء القيم بسبب عدم تعين رومات الاقيام`,
                flags: [64]
            })

            let ch = interaction.guild.channels.cache.get(data.game_channels.ads)
            if (!ch) return interaction.reply({
                content: `:x: | تعذر قفل القيم بسبب عدم إيجاد روم تنبيهات الاقيام داخل هذا السيرفر`,
                flags: [64]
            })

            let embedd = new Discord.EmbedBuilder()
               .setColor("#470283")
               .setImage("https://i.imgur.com/CiuZFiO.png")
               .setDescription(`**<:emoji_211:1366863662563721347> -  إشـعـار إعـصـار

<:emoji_224:1366866183781089282> -  يـوجـد إعـصـار فـي الـمـديـنـة يـجـب عـلـى جـمـيـع الـلاعـبـيـن الـخـروج مـن الـرحـلـة و إنـتـظـار الـرحـلات الـقـادمـة

رحـلـة كـانـت مـمـتـعـة و نـعـوضـكـم الـرحـلات الـقـادمـة

<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم أوقـات سـعـيـدة فـي سـاوث سـايـد**`)

            ch.send({
                embeds: [embedd],
                content: `|| @everyone ||`
            })

            // إرسال رسالة في روم اللوق بأنه تم إنهاء القيم
            const logChannel = interaction.guild.channels.cache.get("1388606536825438309");
            if (logChannel) {
                logChannel.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_211:1366863662563721347> - تـم إنـهـاء الـقـيـم بـواسـطـة | ${interaction.user}**`)
                    ]
                }).catch(() => 0);
            }

            // إعادة تعيين البيانات في الداتابيز
            data.game = false
            data.joins = []
            data.policejoins = []
            await data.save();

            collecting.clear();
            manufacturing.clear();
            upgrade.clear();
            endInterval()

            tlweetListed.clear();

            interaction.reply({
                content: `:white_check_mark: | تم إنهاء القيم بنجاح`,
                flags: [64]
            })
        }
    }
};
