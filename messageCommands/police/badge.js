const Discord = require('discord.js');
const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');
const { checkJob } = require('../../configs/functions');

module.exports = {
    name: `شارة`,
    run: async (client, message, args, Discord) => {

        let data = await guildBase.findOne({ guild: message.guild.id });
        if (!data) {
            data = new guildBase({ guild: message.guild.id });
            await data.save();
        }

        if (!data.police_high) return message.reply({
            content: `:x: | تعذر استخدام الامر بسبب عدم تعيين مسؤولين العساكر`
        });

        if (!message.guild.roles.cache.get(data.police_high)) return message.reply({
            content: `:x: | تعذر استخدام الامر بسبب عدم إيجاد رتبة مسؤولين العساكر داخل السيرفر`
        });

        if (!message.member.roles.cache.has(data.police_high)) return message.reply({
            content: `:x: | هذا الامر لمسؤولين العساكر فقط`
        });

        let check = data.policejoins.find(c => c.user === message.author.id);
        if (!check) return message.reply({
            content: `:x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الامر`
        });

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `:x: | منشن العسكري الذي تريد الكشف عن شاراته`
        });

        if (user.bot || user.id === message.author.id) return message.reply({
            content: `:x: | لا يمكنك الكشف عن شارات ${user}`
        });

        let check_user = data.joins.find(c => c.user === user.id);
        if (!check_user) return message.reply({
            content: `:x: | لا يمكنك الكشف عن شارات هذا العضو ${user} لانه غير مسجل دخوله في القيم`
        });

        if (!checkJob(message.guild.id, user.id, check_user.character, "police")) return message.reply({
            content: `:x: | لا يمكنك الكشف عن شارات هذا العضو ${user} لانه غير عسكري`
        });

        let userData = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!userData || !userData.characters || !userData.characters[check_user.character]) {
            return message.reply({
                content: `:x: | تعذر العثور على بيانات هذا العسكري في قاعدة البيانات.`
            });
        }

        let db = userData.characters[check_user.character];

        if (!db.id || !db.id.police_data || !db.id.police_data.code) {
            return message.reply({
                content: `:x: | هذا العضو لا يملك بيانات عسكرية.`
            });
        }

        // عرض الملاحظات إذا كانت مصفوفة
        let notesText = "None";
        if (Array.isArray(db.id.police_data.notes) && db.id.police_data.notes.length > 0) {
            notesText = db.id.police_data.notes.join(" | ");
        }

        // حساب النقاط
        let points = db.police_points || [];
        let othersPoints = points.find(c => c.name === "others")?.value || 0;
        let total = points.reduce((acc, c) => acc + (c.value || 0), 0);

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setAuthor({ name: "الـنـظـام الـعـسـكـري" })
            .setDescription(`** - الـمـعـلـومـات الـعـسكـريـة . 

 - أسـم الـعـسـكـري | \`${db.id.first} ${db.id.last}\`

 - الـكـود الـعـسـكـري | \`${db.id.police_data.code}\`

 - الـقـطـاع الـعـسـكـري | \`${db.id.police_data.sector || "None"}\`

 - الـرتـبـة الـعـسـكـريـة | \`${db.id.police_data.rank || "None"}\`

 - الـونـقـات الـعـسـكـريـة | \`${db.id.police_data.wings || "None"}\`

- الـنـقـاط الـعـسـكـريـة   | \`${total}\`

 - الـمـلاحـظـات الـعـسـكـريـة | \`${notesText}\`

\`\` Police System . \`\` **`);

        await message.reply({
            components: [],
            embeds: [embed],
            content: null
        });
    }
}
