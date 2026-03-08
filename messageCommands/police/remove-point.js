const guildBase = require('../../Database/guildBase');
const { addPolicePoint, checkJob } = require("../../configs/functions");

module.exports = {
    name: `ازالة=نقاط`,
    run: async (client, message, args, Discord) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.police_high) return message.reply({
            content: `:x: | تعذر استخدام الامر بسبب عدم تعيين مسؤولين العساكر`
        })

        if (!message.guild.roles.cache.get(data.police_high)) return message.reply({
            content: `:x: | تعذر استخدام الامر بسبب عدم إيجاد رتبة مسؤولين العساكر داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.police_high)) return message.reply({
            content: `:x: | لا يمكنك استخدام هذا الامر لانك غير مسؤول`
        })

        let member = message.mentions.members.first()
        if (!member) return message.reply({
            content: `:x: | منشن العسكري الذي تريد خصم نقاط منه`
        })

        // تحقق فقط من أنه عسكري
        if(!checkJob(message.guild.id, member.id, null, "police")) return message.reply({
            content: `:x: | هذا العضو لا يمتلك وظيفة عسكري ${member}`
        })

        let amount = args[1]
        if (!amount) return message.reply({
            content: `:x: | يجب عليك إرفاق كمية النقاط الذي تريد خصمها من العسكري`
        })
        amount = Number(amount)

        // خصم النقاط بدون شرط تسجيل الدخول
        await addPolicePoint(message.guild.id, member.user.id, null, "others", -amount)

        await message.reply({
            content: `تم بنجاح إزالة **${amount}** نقاط من العسكري ${member}`
        })
    }
};
