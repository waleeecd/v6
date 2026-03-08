const Discord = require("discord.js")
const userBase = require("../../Database/userBase")
const guildBase = require("../../Database/guildBase")

module.exports = {
    name: `ازالة-كوينز`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.mafia_coin) return message.reply({
            content: `:x: | تعذر خصم كوين بسبب عدم تعيين مسؤول الكوينات`
        })

        if (!message.guild.roles.cache.get(data.mafia_coin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.mafia_coin)) return message.reply({
            content: `**:x: | ليس لديك صلاحيات لاضافة كوينز المافيا لانك غير مسؤول عن الكوينات**`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `**:x: | يجب عليك منشن الشخص الذي تريد خصم كوين مافيا منه**`
        })

        let amount = message.content.split(" ").slice(1)[1]
        if(!amount || isNaN(amount) || amount.startsWith("+")) return message.reply({
            content: `**:x: | الكمية التي تريد خصمها غير صحيحة**`
        })
        
        let check = data.joins.find(u => u.user === user.id)
        if(!check) return message.reply({
            content: `**:x: | لا يمكنك خصم كوينز من ${user} لانه غير مسجل دخوله**`
        })

        let db = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if(!db) {
            db = new userBase({ guild: message.guild.id, user: user.id })
            await db.save();
        }

        let newData = db.characters[check.character]

        let item_check = newData.inv.findIndex(item => item.item.toLowerCase() === "mafia_coin")
        if(item_check === -1) return message.reply({
            content: `**:x: | هذا العضو لا يملك كوينز مافيا لخصمها**`
        })
        
        if(newData.inv[item_check].count < parseInt(amount)) return message.reply({
            content: `**:x: | هذا العضو لا يملك كوينز مافيا كافية لخصمها**`
        })

        newData.inv[item_check].count -= parseInt(amount)
        db.characters[check.character] = newData
        await db.save();

        await message.reply({
            content: `**:white_check_mark: | تم خصم كوينز مافيا من العضو ${user} بنجاح**`
        })
    }
};
