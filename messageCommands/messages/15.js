const Discord = require("discord.js")
module.exports = {
    name: `send-message15`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#030292")
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1398743140176887909/IMG_7532.png?ex=68867890&is=68852710&hm=0c902cf1e6f59cd142cb185f195a9f64ba28c8ece0333e37d2550aa85c56df5d&")
            .setDescription(`**<:emoji_222:1377398138439995422> - لـوحـة تـحـكـم الـعـسـكـر .

<:emoji_222:1366866131754811475> - هُـنـا لـوحـة تـحـكـم الـعـسـكـر لإدارة الـنـظـام الـعـسـكـري .

\`\`\` Police System . \`\`\`**`)

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("badge_police")
                .setLabel("سـجـلـك الـعـسـكـري")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("point_police")
                .setLabel("نـقـاطـك الـعـسـكـريـة")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("mdt_police")
                .setLabel("سـجـلات الـمـواطـنـيـن")
                .setStyle("Secondary")

        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
