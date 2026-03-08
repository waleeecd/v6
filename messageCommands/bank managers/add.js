const Discord = require("discord.js"),
    userBase = require("../../Database/userBase"),
    guildBase = require("../../Database/guildBase"),
    { checkNumber } = require("../../configs/functions");

async function addMoney(guild, user, amount, characterIndex) {
    const userData = await userBase.findOne({ guild: guild, user: user });
    if (!userData || !userData.characters[characterIndex]) return;

    await userBase.findOneAndUpdate(
        { guild: guild, user: user },
        { $inc: { [`characters.${characterIndex}.bank`]: amount } },
        { upsert: true, new: true }
    );
}

module.exports = {
    name: `اضافة-فلوس`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.bank_admin) return message.reply({
            content: `:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين البنك`
        });

        if (!message.guild.roles.cache.get(data.bank_admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة مسؤولين البنك داخل السيرفر`
        });

        if (!message.member.roles.cache.has(data.bank_admin)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن البنك`
        });

        let target = message.mentions.users.first() || message.mentions.roles.first();
        if (!target) return message.reply({
            content: `**:x: | يجب عليك منشن الشخص او الرتبة الذي تريد اضافة فلوس له**`
        });

        let character = args[1], only = ["1", "2", "3", "4"];
        if (!character || !only.includes(character)) return message.reply({
            content: `**:x: | يجب عليك تحديد الشخصية الذي تريد اضافة اموال لها 1 / 2 / 3 / 4**`
        });

        let money = args[2];
        if (!money || checkNumber(money)) return message.reply({
            content: `**:x: | يجب عليك تحديد الكمية الذي تريد اضافتها بشكل صحيح**`
        });
        money = Number(money);

     // 🔴 تحقق من المبلغ
const bypassRole = "1365464080097218662"; // الرتبة اللي تتجاوز الشرط
if (money >= 130000 && !message.member.roles.cache.has(bypassRole)) {
    // يرسل رد رفض في نفس الروم
    await message.reply({
        embeds: [
            new Discord.EmbedBuilder()
                .setColor("Red")
                .setTitle("⛔ عذراً ، المبلغ كبير جداً")
                .setDescription(`**لا يمكنك اضافة مبلغ ${money.toLocaleString()}**`)
        ]
    });

    // يرسل التنبيه في الروم المخصص فقط
    try {
        const alertChannel = await client.channels.fetch("1419628988539736176");
        if (alertChannel) {
            alertChannel.send({
                content: `**<@&${bypassRole}>\n\n<:emoji_211:1366863662563721347> - تـنـبـيـه\n\n${message.author} حـاول إضـافـة مـبـلـغ كـبـيـر جـداً\n\nالـمـبـلـغ : ${money.toLocaleString()}\n\nالـروم : ${message.channel}**`
            });
        }
    } catch (err) {
        console.error("خطأ في ارسال التنبيه:", err);
    }

    return; // يوقف الكود هنا
}

        if (target instanceof Discord.User) { // لو منشن شخص
            await addMoney(message.guild.id, target.id, money, Number(character) - 1);

            message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: | تم إضافة ( ${money.toLocaleString()} ) للشخصية بنجاح**`)]
            });
        } else if (target instanceof Discord.Role) { // لو منشن رتبة
            const members = message.guild.members.cache.filter(member => member.roles.cache.has(target.id));
            if (members.size === 0) return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`:x: | لا يوجد أعضاء تمتلك هذه الرتبة`)]
            });

            for (const member of members.values()) {
                await addMoney(message.guild.id, member.id, money, Number(character) - 1);
            }

            message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: | تم إضافة ( ${money.toLocaleString()} ) لأعضاء رتبة ${target} بنجاح**`)]
            });
        }

        // رسالة اللوق
        let log = message.guild.channels.cache.get(data.bank_log);
        if (!log) return;

        log.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_211:1366863662563721347> - تـم إضـافـة أمـوال | ${message.author} 

<:emoji_215:1366865818775851139> - ${target instanceof Discord.User ? `الـعـضـو | ${target}` : `الـرتـبـة | ${target}`}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${character}

<:emoji_43:1367128329462874153> - الـمـبـلـغ | ${money.toLocaleString()}

<:emoji_252:1366866609414869092> - South Side System .**`)]
        });
    }
};
