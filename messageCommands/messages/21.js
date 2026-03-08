const Discord = require("discord.js")
const { headquarters } = require("../../configs/headquarters.json")

module.exports = {
    name: `send-message21`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("<:emoji_252:1366866609414869092> - South Side System.")
            .setImage("https://i.imgur.com/CiuZFiO.png")
            .setDescription(`**__مـقـرات صـنـع الـحـشـيـش , أخـتـر الـمـقـر الـذي تـريـد شـراءه__**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("headquarters_menu")
                .setMaxValues(1)
                .setPlaceholder("أنـقـر لـرؤيـة الـمـقـرات")
                .addOptions(headquarters.map((data, i) => { return { emoji: "<:SouthHS:1369757461065498675>", label: `${data.location}`, description: `الـسـعـر | ${data.price.toLocaleString("en-US")}`, value: `${i}` } }))
        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
