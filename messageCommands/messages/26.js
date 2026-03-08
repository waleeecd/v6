const Discord = require("discord.js");
const { builds } = require("../../configs/militaryBuilds.json"); // <-- هنا ملف المقرات العسكرية

module.exports = {
    name: `send-message26`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#14213d")
            .setImage("https://i.imgur.com/RduIDV9.png")
            .setTitle("**🪖 - إدارة المقرات العسكرية**")
            .setDescription(`**__اختر المقر العسكري المناسب لك، وتفقد قدراته من حيث التخزين والمواقف، تأكد من جاهزيتك قبل الشراء__**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("military_builds_menu")
                .setMaxValues(1)
                .setPlaceholder("📍 اختر مقرك العسكري")
                .addOptions(
                    builds.map((data, i) => {
                        return {
                            emoji: "🏢",
                            label: `${data.name}`,
                            description: `السعر | ${data.price.toLocaleString("en-US")}`,
                            value: `${i}`
                        };
                    })
                )
        );

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        });
    }
};
