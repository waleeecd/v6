const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase');

module.exports = {
    name: "مساعد-رحلة",
    run: async (client, message, args) => {
        // التأكد أن الأمر كتابي فقط
        if (message.channel.type !== 0) return;

        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.staff_role) return message.reply(`:x: | تعذر تسجيل المساعدة بسبب عدم تعيين رتبة الادارة`);

        let staffRole = message.guild.roles.cache.get(data.staff_role);
        if (!staffRole) return message.reply(`:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`);

        if (!message.member.roles.cache.has(data.staff_role)) {
            return message.reply(`:x: | ليس لديك صلاحيات لاستخدام هذا الأمر لأنك لست إداري`);
        }

        let user = await userBase.findOne({ guild: message.guild.id, user: message.author.id });
        if (!user) {
            user = new userBase({ guild: message.guild.id, user: message.author.id, points: {} });
        }

        // تأكد من وجود points و help_trip
        if (!user.points) user.points = {};
        user.points.help_trip = (user.points.help_trip || 0) + 3;
        await user.save();

        return message.reply({
            embeds: [
                new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:South_Side:1369372298959654924> - تـم إضـافـة 3 نـقـاط لـك بـسـبـب مـسـاعـدتـك فـي رحـلـة!**`)
            ]
        });
    }
};
