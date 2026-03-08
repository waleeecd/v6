const Discord = require("discord.js")
const { builds } = require("../../configs/builds.json")

module.exports = {
    name: `send-message9`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286053732465/456467567.png?ex=6876c162&is=68756fe2&hm=39cb9456a17da20b03235b95f448e3ab075bcf2b05e21fcccf0d746ec081f9ff&")
            .setTitle("**<:SouthHS:1369757461065498675> - عـقـار سـاوث سـايـد .**")
            .setDescription(`**__يـتـمـيـز عـقـار سـاوث سـايـد بـأفـضـل الـبـيـوت و الـسـعـر الـرخـيـص , قـم بـشـراء الـبـيـت الـمـنـاسـب لـك__**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("builds_menu")
                .setMaxValues(1)
                .setPlaceholder("أنـقـر لـرؤيـة الـمـنـازل")
                .addOptions(builds.map((data, i) => { return { emoji: "🏠", label: `${data.name}`, description: `الـسـعـر | ${data.price.toLocaleString("en-US")}`, value: `${i}` } }))
        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};

