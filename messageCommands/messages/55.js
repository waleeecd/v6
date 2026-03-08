const Discord = require("discord.js");

module.exports = {
    name: `send-message55`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1410924158682136627/IMG_8206.png?ex=68b2c905&is=68b17785&hm=152da095047378ec623dc9a2f36d23b5cbe4a57700e5a8f26075d98b6dbedaf9")
            .setDescription(`**<:emoji_248:1366866328526520341> - طـلـب جـمـس اسـود (رقـابـي) .**`);

        // المنيو (فيها طلب جمس + ريست)
        let menuRow = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("fuel_menu")
                .setPlaceholder("قـم بـالـنـقـر لـطـلـب جـمـس")
                .addOptions([
                    {
                        label: "طـلـب جـمـس .",
                        value: "fuel_gmc",
                        emoji: "<:emoji_248:1366866328526520341> "
                    },
                    {
                        label: "ريـسـت .",
                        value: "fuel_reset",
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
