const Discord = require("discord.js")
module.exports = {
    name: `send-message12`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#030292")
            .setImage("https://i.postimg.cc/DySQsYQD/IMG-7532.png")
            .setDescription(`**<:SouthHS:1369757461065498675> - لـوحـة تـحـكـم الـبـلاغـات .  

\`\` South Side Police \`\`**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
            .setCustomId("panic_menu")
            .addOptions([
                { label: "شـوت فـايـر .", value: "shot", emoji: "<:emoji_222:1366866117951356949>" },
                { label: "مـطـارة مـركـبـة .", value: "vehicle", emoji: "<:emoji_222:1366866117951356949>" },
                { label: "سـرقـة مـحـل .", value: "vehicleTheft", emoji: "<<:emoji_222:1366866117951356949>" },
                { label: "سـرقـة بـنـك .", value: "robberyStore", emoji: "<:emoji_222:1366866117951356949>" },
                { label: "بـانـيـك .", value: "ppanic", emoji: "<:emoji_222:1366866117951356949>" }
            ])
            .setMaxValues(1)
        )
        
        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
