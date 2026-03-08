const Discord = require("discord.js")
    , userBase = require("../../Database/userBase")
    , guildBase = require("../../Database/guildBase");

async function resetMoney(guild, user, characterIndex) {
    const userData = await userBase.findOne({ guild: guild, user: user });
    if (!userData || !userData.characters[characterIndex]) return;

    await userBase.findOneAndUpdate(
        { guild: guild, user: user },
        { $set: { [`characters.${characterIndex}.bank`]: 0 } },
        { upsert: true, new: true }
    );
}

module.exports = {
    name: `تصفير-اموال`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.bank_admin) return message.reply({
            content: `:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين البنك`
        })

        if (!message.guild.roles.cache.get(data.bank_admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة مسؤولين البنك داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.bank_admin)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن البنك`
        })

        let target = message.mentions.users.first() || message.mentions.roles.first();
        if (!target) return message.reply({
            content: `:x: | يجب عليك منشن الشخص او الرتبة الذي تريد تصفير فلوس البنك لها`
        })

        let character = args[1], only = ["1", "2", "3", "4"]
        if (!character || !only.includes(character)) return message.reply({
            content: `:x: | يجب عليك تحديد الشخصية الذي تريد تصفير اموالها 1 / 2 / 3 / 4`
        })

        if (target instanceof Discord.User) { // لو منشن شخص
            await resetMoney(message.guild.id, target.id, Number(character) - 1);

            message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: | تم تصفير فلوس البنك من الشخصية بنجاح**`)]
            })
        } else if (target instanceof Discord.Role) { // لو منشن رتبة
            const members = message.guild.members.cache.filter(member => member.roles.cache.has(target.id));
            if (members.size === 0) return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:x: | لا يوجد أعضاء تمتلك هذه الرتبة**`)]
            })

            for (const member of members.values()) {
                await resetMoney(message.guild.id, member.id, Number(character) - 1);
            }

            message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: | تم تصفير فلوس البنك من أعضاء رتبة ${target} بنجاح**`)]
            })
        }

        // رسالة اللوق
        let log = message.guild.channels.cache.get(data.bank_log)
        if (!log) return;

        log.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1366866609414869092> - لـوق تـصـفـيـر الأمـوال | ${message.author} 

<:emoji_215:1366865818775851139> - ${target instanceof Discord.User ? `الـعـضـو | ${target}` : `الـرتـبـة | ${target}`}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${character}

<:emoji_252:1330260253966598275> - South Side System .**`)]
        })
    }
};
