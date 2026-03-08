const Discord = require("discord.js");

module.exports = {
    name: "قهون",
    run: async (client, message, args) => {

        // التحقق من الرتبة المسموح لها
        const allowedRole = "1365464080097218662";

        if (!message.member.roles.cache.has(allowedRole)) {
            return message.reply("❌ | ليس لديك صلاحية استخدام هذا الأمر");
        }

        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setAuthor({
                name: message.guild.name,
                iconURL: message.guild.iconURL({ dynamic: true })
            })
            .setDescription(`**<:emoji_250:1366866402132099124> - قـوانـيـن الـهـويـات**

**<:SouthHS:1369757461065498675> - يـجـب كـتـابـة الـهـويـة كـامـلـة بـالـلـغـة الإنـقـلـيـزيـة

<:SouthHS:1369757461065498675> - يـجـب كـتـابـة أسـم واقـعـي ولـيـس مُـعـرب مـثـل \`(A7MD)\`

<:SouthHS:1369757461065498675> - تـاريـخ الـمـيـلاد يـجـب أن يـكـون بالـصـيـغـة  
\`01/22/1999\`

<:SouthHS:1369757461065498675> - مـكـان الـمـيـلاد يـجـب أن يـكـون  
\`Los Santos - Sandy - Polito\`

<:SouthHS:1369757461065498675> - الـجـنـس يـجـب أن يـكـون :
\`Male = ذكـر\`  
\`Female = أنـثـى\`

<:SouthHS:1369757461065498675> - لا يُـمـكـن الـتـعـديـل عـلـى هـويـتـك بـعـد الإنـشـاء

<:emoji_211:1366863662563721347> — فـي حـال مـخـالـفـة أحـد الـقـوانـيـن سـيـتـم رفـض هـويـتـك

**<:emoji_252:1366866609414869092> — **South Side System .**`)
            .setFooter({
                text: "South Side",
                iconURL: message.guild.iconURL({ dynamic: true })
            })
            .setTimestamp();

        await message.channel.send({
            content: "||@everyone||",
            embeds: [embed]
        });
    }
};
