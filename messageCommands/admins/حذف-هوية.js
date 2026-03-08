const Discord = require("discord.js")
const userBase = require("../../Database/userBase")
const guildBase = require("../../Database/guildBase")

module.exports = {
    name: `حذف-هوية`,
    run: async (client, message, args) => {

        // رتبة مسموح لها دايم
        const extraAllowedRole = "1365464119314088047";

        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.idd || !data.idd.admin) return message.reply({
            content: `**:x: | تعذر حذف الهوية بسبب عدم تعيين مسؤولين الهويات**`
        })

        if (!message.guild.roles.cache.get(data.idd.admin)) return message.reply({
            content: `**:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر**`
        })

        // التحقق من الصلاحيات (رتبة السلاش أو الرتبة الثابتة)
        if (
            !message.member.roles.cache.has(data.idd.admin) &&
            !message.member.roles.cache.has(extraAllowedRole)
        ) {
            return message.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الأمر**`
            })
        }

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `**:x: | يجب عليك منشن الشخص الذي تريد حذف هويته**`
        })

        let character = args[1],
            only = ["1", "2", "3", "4"]

        if (!character || !only.includes(character)) return message.reply({
            content: `**:x: | يجب عليك تحديد الشخصية الذي تريد حذف هويتها 1 / 2 / 3 / 4**`
        })

        await userBase.updateOne(
            { guild: message.guild.id, user: user.id },
            {
                $set: { [`characters.${Number(character) - 1}.id`]: {} }
            }
        );

        await message.reply({
            content: `**:white_check_mark: | تم حذف هوية الشخصية بنجاح**`
        })
    }
};

