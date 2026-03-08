const { EmbedBuilder } = require("discord.js");
const guildBase = require("../../Database/guildBase");

module.exports = {
    name: `نداء`,
    run: async (client, message, args, Discord) => {
        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.staff_role) return message.reply({
            content: `:x: | حدث خطأ بسبب عدم تعيين رتبة الادارة`
        });

        if (!message.guild.roles.cache.get(data.staff_role)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`
        });

        if (!message.member.roles.cache.has(data.staff_role)) return message.reply({
            content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك لست اداري**`
        });

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `**:x: | يجب عليك ذكر الشخص الذي تريد إستدعاءه**`
        });

        if (user.bot || user.id === message.author.id) return message.reply({
            content: `**:x: | لا يمكنك إستدعاء ${user}**`
        });

        // 🚫 منع نداء أشخاص محددين
        const blockedUsers = ["1260498471119486986", "173864449403256832","763485324726501408"];
        if (blockedUsers.includes(user.id)) {
            return message.reply({
                content: `**🚫 لا يمكنك نداء هذا الشخص، يرجى احترام الخصوصية.**`
            });
        }

        const embed = new EmbedBuilder()
            .setColor("#470283")
            .setDescription(`**<:emoji_224:1366866183781089282> - عـزيـزي الـعـضـو | ${user}

<:emoji_252:1366866546793779352> - تـم نـدائـك مـن قـبـل الإداري | ${message.author}

الـرجـاء الـتـعـاون و الإسـتـجـابـة | ${message.channel}

مـتـمـنـيـن لـك الـتـوفـيـق - <a:LK:1368310057300656259>**`);

        user.send({ embeds: [embed] }).then(() => {
            return message.react("✅");
        }).catch(() => {
            return message.react("❌");
        });
    }
};
