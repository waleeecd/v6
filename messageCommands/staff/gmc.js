const guildBase = require('../../Database/guildBase')
, { addPoint } = require("../../configs/functions");

module.exports = {
    name: `gmc`,
    run: async (client, message, args, Discord) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.staff_role) return message.reply({
            content: `:x: | خطأ بسبب عدم تعيين رتبة الادارة`
        })

        if (!message.guild.roles.cache.get(data.staff_role)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.staff_role)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك لست اداري`
        })

        addPoint(message.guild.id, message.author.id, "gmc", 8)

        await message.reply({
            embeds: [
                {
                    color: 0x660000,
                    description: `**<:GCRP:1352677146618888253> - تم اضافة 8 نقاط ادارية لك**`
                }
            ]
        })
    }
};
