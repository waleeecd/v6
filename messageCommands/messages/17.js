const Discord = require("discord.js")
module.exports = {
    name: `send-message17`,
    run: async (client, message, args) => {
        // تأكد أن "8" هو إذن ADMINISTRATOR أو الإذن المطلوب لإرسال هذه الرسالة
        if (!message.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator)) return message.reply("ليس لديك الصلاحيات الكافية لاستخدام هذا الأمر.");

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286938734632/2.png?ex=6876c162&is=68756fe2&hm=0d2d0c8dd1575258a493f84c1be34d57796017721896fd6e5ea6dd1a69901ab4&")
            .setDescription(`**<:emoji_252:1366866609414869092> - South Side System . 

<:SouthHS:1369757461065498675> - مـتـجـر سـاوث سـايـد , أخـتـر الـمـنـتـج الـذي تـحـتـاجـه .

\`\`\` South Side System . \`\`\` **`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
            .setCustomId("stores_menu")
            .setPlaceholder("أخـتـر الـغـرض الـذي تـريـد شـراءه")
            .addOptions([
                { label: "أيـكـيـا", value: "ikea" },
                { label: "الـمـتـجـر", value: "store_shop" },
            ])
            .setMaxValues(1)
        )
        
        // لا تحذف الرسالة قبل إرسال المكونات، قد تسبب تعارضات
        // message.delete(); // يمكنك تفعيل هذا السطر لاحقاً بعد التأكد من عمل كل شيء

        await message.channel.send({
            embeds: [embed],
            components: [row]
        }).catch(e => console.error("Error sending store message:", e));
    }
};
