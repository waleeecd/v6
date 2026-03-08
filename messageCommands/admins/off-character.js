const Discord = require("discord.js")
const userBase = require("../../Database/userBase")
const guildBase = require("../../Database/guildBase")

module.exports = {
    name: `off-character`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.idd || !data.idd.admin) return message.reply({
            content: `:x: | تعذر قفل الشخصية بسبب عدم تعيين مسؤولين الهويات`
        })

        if (!message.guild.roles.cache.get(data.idd.admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.idd.admin)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لقفل الشخصية لانك غير مسؤول عن الهويات`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `:x: | يجب عليك منشن الشخص الذي تريد قفل شخصيته`
        })

        let db = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if (!db) {
            db = new userBase({ guild: message.guild.id, user: user.id })
            await db.save();
        }

        if (!db.another_character) return message.reply({
            content: `:x: | الشخصية الرابعة للعضو ${user} مغلقة بالفعل`
        })

        db.another_character = false
        await db.save();

        await message.reply({
            content: `:white_check_mark: | تم قفل الشخصية الرابعة على العضو ${user} بنجاح`
        })

        user.send({
            embeds: [new Discord.EmbedBuilder().setColor("#660000").setDescription(`**<:GCRP:1352677189036019764> - تم قفل الشخصية الرابعة لك

<:GCRP:1352799832288264244> - بواسطة | ${message.author}**`)]
        })
    }
};
