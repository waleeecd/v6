const userBase = require('../../Database/userBase'),
    guildBase = require('../../Database/guildBase'),
    { logs } = require("../../configs/info.json"),
    items = require("../../configs/emojis.json"),
    { invImage } = require("../../configs/functions")

module.exports = {
    name: `تفتيش-حقيبة`,
    run: async (client, message, args, Discord) => {
        let db = await guildBase.findOne({ guild: message.guild.id })
        if (!db) {
            db = new guildBase({ guild: message.guild.id })
            await db.save()
        }

        if (!db.inv_admin) return message.reply({ content: `:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين الحقيبة` });

        if (!message.guild.roles.cache.get(db.inv_admin)) return message.reply({ content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر` });

        // ✅ السماح باستخدام الأمر إذا كان عنده رتبة inv_admin أو الرتبة 1365464139920703539
        if (
            !message.member.roles.cache.has(db.inv_admin) &&
            !message.member.roles.cache.has("1365464139920703539")
        ) {
            return message.reply({ content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر` });
        }

        let user = message.mentions.users.first();
        if (!user) return message.reply({ content: `**:x: | يجب عليك منشن الشخص الذي تريد الكشف عن اغراضه**` });

        let character = args[1], only = ["1", "2", "3", "4"];
        if (!character || !only.includes(character)) return message.reply({ content: `**:x: | يجب عليك تحديد الشخصية الذي تريد كشف اغراضها 1 / 2 / 3 / 4**` });

        if (user.bot) return message.reply({ content: `:x: | البوتات لا تمتلك حقائب` });

        // ✅ منع تفتيش الأشخاص المميزين
        const protectedUsers = ["1260498471119486986"];
        if (protectedUsers.includes(user.id)) {
            return message.reply({ content: `**:x: | عذراً، لا يمكنك تفتيش هذا الشخص لأنه عمك.**` });
        }

        let userData = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!userData) {
            userData = new userBase({ guild: message.guild.id, user: user.id });
            await userData.save();
        }

        const charData = userData.characters[Number(character) - 1];
        if (!charData) return message.reply({ content: `**:x: | هذا العضو لا يمتلك هذه الشخصية**` });

        const waitMsg = await message.reply({ content: `**<a:828680255295586304:1368181832683622460> - الـرجـاء الإنـتـظـار .**` });

        const buffer = await invImage(charData, client);
        if (!buffer) return message.reply({ content: `**:x: - حدث خطأ اثناء تحميل الحقيبة لوجود مشكلة في احد الاغراض**` });

        const attachment = new Discord.AttachmentBuilder(buffer, { name: 'inv.png' });

        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("attachment://inv.png")
            .setDescription(`**<:emoji_215:1366865818775851139> - الـعـضـو | ${user}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${character}

🏠 - الـمـنـازل |
${charData.builds.length <= 0 ? "لا يوجد" : charData.builds.map(build => `${build.name}`).join("\n")}

🚗 - الـسـيـارات |
${charData.cars.length <= 0 ? "لا يوجد" : charData.cars.map(car => `${car.name}`).join("\n")}

🏠 - الـمـقـرات |
${charData.headquarters.length <= 0 ? "لا يوجد" : charData.headquarters.map(h => `${h.location}`).join("\n")}**`);

        setTimeout(() => {
            waitMsg.edit({
                embeds: [embed],
                files: [attachment],
                content: null
            }).catch(() => 0);
        }, 5000);
    }
};
