const guildBase = require('../../Database/guildBase'),
      { addPoint } = require("../../configs/functions");

module.exports = {
    name: `حضور-رحلة`,
    run: async (client, message, args, Discord) => {
        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.staff_role) return message.reply({
            content: `:x: | تعذر حضور رحلة بسبب عدم تعيين رتبة الادارة`
        });

        if (!message.guild.roles.cache.get(data.staff_role)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`
        });

        if (!message.member.roles.cache.has(data.staff_role)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك لست اداري`
        });

        addPoint(message.guild.id, message.author.id, "join_game", 1);

        await message.reply({
            embeds: [{
                color: Discord.resolveColor("#4B0082"), description: `**<:South_Side:1369372298959654924> - تـم إضـافـة نـقـطـة إداريـة لـك**`
            }]
        });
    }
}
