const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');
const { addPolicePoint, checkJob } = require("../../configs/functions");

module.exports = {
    name: `اضافة=نقاط`,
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
            content: `:x: | منشن العسكري الذي تريد إضافة نقاط له`
        })

        const userDb = await userBase.findOne({ guild: message.guild.id, user: member.id });
        if (!userDb) return message.reply({
            content: `:x: | لم يتم العثور على بيانات لهذا العضو ${member}`
        });

        const charIndex = userDb.characters.findIndex(c => c.id.job === 'police');
        if (charIndex === -1) return message.reply({
            content: `:x: | هذا العضو لا يمتلك وظيفة عسكري ${member}`
        });

        let amount = args[1]
        if (!amount) return message.reply({
            content: `:x: | يجب عليك إرفاق كمية النقاط الذي تريد إضافتها للعسكري`
        })
        amount = Number(amount)

        await addPolicePoint(message.guild.id, member.user.id, charIndex, "others", amount)
        
        await message.reply({
            content: `تم بنجاح إضافة **${amount}** نقاط إلي العسكري ${member}`
        })
    }
};
