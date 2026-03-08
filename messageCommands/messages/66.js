const Discord = require("discord.js");

module.exports = {
    name: `send-message66`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1398743140176887909/IMG_7532.png?ex=68867890&is=68852710&hm=0c902cf1e6f59cd142cb185f195a9f64ba28c8ece0333e37d2550aa85c56df5d&")
            .setDescription(`**<:BLACKLIST:1368182315146023073> - نـقـاط الـرتـب الـعـسـكـريـة .**`);

        // المنيو (فيها نقاط الترقيات + ريستارت)
        let menuRow = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("secret_menu")
                .setPlaceholder("قـم بـالـنـقـر لـرؤيـة الـخـيـارات")
                .addOptions([
                    {
                        label: "نـقـاط الـتـرقـيـات .",
                        value: "secret_msg",
                        emoji: "<:BLACKLIST:1368182315146023073>"
                    },
                    {
                        label: "ريـسـت .",
                        value: "restart",
                        emoji: "🔄"
                    }
                ])
                .setMaxValues(1)
                .setMinValues(1)
        );

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [menuRow]
        });
    }
};
