const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , { addPoint } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("endCome")) {
            const [, user, memberId, type] = interaction.customId.split("_")
            if (interaction.user.id != user) return interaction.reply({
                content: `:x: | لا يمكنك استخدام هذا الزر`,
                flags: [64]
            })

            let member = interaction.guild.members.cache.get(memberId)
            if (!member) return interaction.reply({
                content: `:x: | لا استطيع ايجاد العضو داخل هذا السيرفر`,
                flags: [64]
            })

            member.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1371184290284568726/IMG_6177.png?ex=68223662&is=6820e4e2&hm=2d0ff4c3a20957bb734b2848bf987a08fb048c2fe88765ac06ff5e7c82981df7&")
                    .setDescription(`**<:emoji_252:1366866609414869092> - South Side System .

<:emoji_224:1366866183781089282> - عزيزي اللاعب | ${member}
تم الانتهاء من الاستدعاء بشكل ناجح
من قبل الإداري | ${interaction.user}

متمنين لك التوفيق - <a:AnimEmoteLoveRed:1367113045729345538>**`)]
            }).then(async () => {
                let herer = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`:white_check_mark: | تم إنهاء الاستدعاء وإضافة 2 نقاط ادارية`)

                await interaction.message.edit({
                    components: [],
                    embeds: [herer]
                })
            }).catch(async () => {
                let herer = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`:x: | تم إضافة لك 2 نقاط ادارية لكن لم اتمكن من إرسال رسالة الانهاء للعضو`)

                await interaction.message.edit({
                    components: [],
                    embeds: [herer]
                })
            })

            addPoint(interaction.guild.id, interaction.user.id, "take_report", 2)

            // لوق الاستدعاءات
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let ch = interaction.guild.channels.cache.get(data.comes.log)
            if (!ch) return;

            ch.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_224:1366866183781089282> - إنـهـاء الإسـتـدعـاء الـعـضـو |

<:emoji_248:1366866328526520341> - مـن قـبـل الإداري | ${interaction.user}

<:emoji_214:1366865738094215198> - نـوع الإسـتـدعـاء | ${type}**`)]
            })
        }
    }
};
