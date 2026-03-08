const Discord = require("discord.js")

module.exports = {
    name: `send-message18`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423287593042091/45646.png?ex=6876c162&is=68756fe2&hm=5f9f667d14e0040ffb850fc15385dbd115f61afb80aa65cd44004d1555e05238&")
            .setDescription(`**<:emoji_252:1366866609414869092> - مـتـجـر الأسـلـحـة . 

<:SouthHS:1369757461065498675> - أخـتـر الـخـيـار الـمـنـاسـب لـك , لـشـراء سـلاح .

\`\`\` South Side System . \`\`\` **`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
            .setCustomId("weaponStore_mafia")
            .setLabel("مـتـجـر الـمـافـيـا")
            .setStyle("Secondary"),

            new Discord.ButtonBuilder()
            .setCustomId("weaponStore_money")
            .setLabel("مـتـجـر الأسـلـحـة")
            .setStyle("Secondary")
        )
        
        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
