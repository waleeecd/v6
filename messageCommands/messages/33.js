const Discord = require("discord.js");

module.exports = {
    name: `send-message33`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator))
            return message.reply("ليس لديك الصلاحيات الكافية لاستخدام هذا الأمر.");

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286938734632/2.png?ex=6876c162&is=68756fe2&hm=0d2d0c8dd1575258a493f84c1be34d57796017721896fd6e5ea6dd1a69901ab4&")
            .setDescription(`**<:emoji_252:1366866609414869092> - South Side System . 

<:SouthHS:1369757461065498675> - مـطـعـم الـسـاوث ، إخـتـر وجـبـتـك الـمـفـضـلـة مـن الـقـائـمـة أدنـاه .

\`\`\` South Side System . \`\`\` **`);

        const menuRow = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("stores_menu")
                .setPlaceholder("أخـتـر الوجـبـة الـتـي تـريـد شـراءهـا")
                .addOptions([
                    {
                        label: "مـطـعـم الـسـاوث",
                        value: "burger_shot"
                    },
                    {
                        label: "🔄 ريـسـت",
                        value: "reset_burger"
                    }
                ])
        );

        await message.channel.send({
            embeds: [embed],
            components: [menuRow]
        }).catch(e => console.error("Error sending burger menu:", e));
    }
};
