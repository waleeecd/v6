const Discord = require("discord.js")
module.exports = {
    name: `send-message16`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

       let embed = new Discord.EmbedBuilder()
            .setColor("#030292")
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1398743140176887909/IMG_7532.png?ex=68867890&is=68852710&hm=0c902cf1e6f59cd142cb185f195a9f64ba28c8ece0333e37d2550aa85c56df5d&")
            .setDescription(`**<:emoji_222:1377398138439995422> - لـوحـة تـحـكـم الـشـرطـة . 

<:emoji_222:1366866131754811475> - هُـنـا لـوحـة تـحـكـم الـشـرطـة لإدارة الـنـظـام الـعـسـكـري .

\`\`\` Police System . \`\`\`**`)

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("police_job")
                .setLabel("تـوظـيـف عـسـكـري")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("police_upgrade")
                .setLabel("تـرقـيـة")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("police_wing")
                .setLabel("ونـق")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("police_note")
                .setLabel("مـلاحـظـات")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("police_sector")
                .setLabel("قـطـاع")
                .setStyle("Secondary")
        )

        let row2 = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("police_kick")
                .setLabel("طـرد")
                .setStyle("Danger")
        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row, row2]
        })

    }
};
