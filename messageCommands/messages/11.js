const Discord = require("discord.js")
module.exports = {
    name: `send-message11`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1398743140176887909/IMG_7532.png?ex=68867890&is=68852710&hm=0c902cf1e6f59cd142cb185f195a9f64ba28c8ece0333e37d2550aa85c56df5d&")
            .setDescription(`**<:emoji_222:1366866131754811475> - هُـنـا الـعـتـاد الـعـسـكـري , لأخـذ عـتـاد عـسـكـري قـم بـالـنـقـر عـلـى الـزر  . 

\`\` South Side Police \`\`**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("storage1")
                .setStyle("Success")
                .setEmoji("<:emoji_222:1366866131754811475>")
                .setLabel("الـعـتـاد الـعـسـكـري"),

            new Discord.ButtonBuilder()
                .setCustomId("storage2")
                .setStyle("Success")
                .setEmoji("<:emoji_222:1366866131754811475>")
                .setLabel("الأسـلـحـة الـعـسـكـريـة")

        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
