const Discord = require("discord.js")
const userBase = require("../../Database/userBase")
const guildBase = require("../../Database/guildBase")

module.exports = {
    name: `اضافة-كوينز`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.mafia_coin) return message.reply({
            content: `:x: | تعذر اضافة كوين بسبب عدم تعيين مسؤول الكوينات`
        })

        if (!message.guild.roles.cache.get(data.mafia_coin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.mafia_coin)) return message.reply({
            content: `**:x: | ليس لديك صلاحيات لاضافة كوينز المافيا لانك غير مسؤول عن الكوينات**`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `**:x: | يجب عليك منشن الشخص الذي تريد اضافة كوين مافيا له**`
        })

        let amount = message.content.split(" ").slice(1)[1]
        if(!amount || isNaN(amount) || amount.startsWith("-")) return message.reply({
            content: `**:x: | الكمية التي تريد اضافاتها غير صحيحة**`
        })
        
        let check = data.joins.find(u => u.user === user.id)
        if(!check) return message.reply({
            content: `**:x: | لا يمكنك اضافة كوينز ل ${user} لانه غير مسجل دخوله**`
        })

        let db = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if(!db) {
            db = new userBase({ guild: message.guild.id, user: user.id })
            await db.save();
        }

        let newData = db.characters[check.character]
        if(newData.inv.length >= 25) return message.reply({
            content: `**:x: | لا يمكنك اضافة كوينز لهذا العضو لان حقيبته ممتلئة**`
        })

        let item_check = newData.inv.findIndex(item => item.item.toLowerCase() === "مافيا_كوينز")
        if(item_check != -1) {
            newData.inv[item_check].count += parseInt(amount)
        } else {
            newData.inv.push({ item: "مافيا_كوينز", count: parseInt(amount) })
        }

        db.characters[check.character] = newData
        await db.save();

        await message.reply({
            content: `**:white_check_mark: | تم إضافة كوينز مافيا للعضو ${user} بنجاح**`
        })
    }
};
