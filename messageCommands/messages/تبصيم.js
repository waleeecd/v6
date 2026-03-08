const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');
const Discord = require("discord.js");

module.exports = {
    name: "تبصيم", // اسم الأمر الكتابي
    aliases: ["بصمة", "بصم"], // أسماء بديلة لو تحب
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.game) {
            return message.reply(`:x: | الاقيام مقفلة في الوقت الحالي`);
        }

        const targetUser = message.mentions.users.first() || message.author;

        let check = data.joins.find(c => c.user === targetUser.id);
        if (!check) {
            if (targetUser.id === message.author.id) {
                return message.reply(`:x: | انت غير مسجل دخول في القيم`);
            } else {
                return message.reply(`:x: | الشخص الذي منشنته غير مسجل دخول في القيم`);
            }
        }

        let db = await userBase.findOne({ guild: message.guild.id, user: targetUser.id });
        if (!db || !db.characters || !db.characters[check.character]) {
            return message.reply(`:x: | لا يمكن العثور على بيانات الشخصية.`);
        }
        let characterDb = db.characters[check.character];

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setAuthor({ name: targetUser.username, iconURL: targetUser.displayAvatarURL() })
            .setDescription(`**<:emoji_215:1366865818775851139> - الأسـم الأول | ${characterDb.id.first}\n            
<:emoji_215:1366865818775851139> - الأسـم الأخـيـر | ${characterDb.id.last}\n
<:emoji_215:1366865818775851139> -  تـاريـخ الـمـيـلاد | ${characterDb.id.date}\n
<:emoji_215:1366865818775851139> - مـكـان الـمـيـلاد | ${characterDb.id.place}\n
<:emoji_215:1366865818775851139> - الـجـنـس | ${characterDb.id.gender}\n
<:emoji_215:1366865818775851139> - رقـم هـويـتـك | ${characterDb.id.number}**`)
            .setThumbnail(message.guild.iconURL())
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    }
};
