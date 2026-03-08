 const Discord = require("discord.js")
const { cars } = require("../../configs/cars.json")

module.exports = {
    name: `send-message10`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
             .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286393339954/4.png?ex=6876c162&is=68756fe2&hm=eb3403d7e203c1f0ebd1c194b758250306ccc9d0fc09d9ba4038a42c0b8cad4c&")
            .setTitle("**<:emoji_252:1366866609414869092> — South Side System**")
            .setDescription(`**<:SouthHS:1369757461065498675> — مـعـرض سـاوث سـايـد الـدولـي

<:car_south:1375910763306418301> — يـتـمـيـز بـسـيـارات فـارهـة و بـأرخـص الأسـعـار و أفـضـل جـودة أشـتـر مـركـبـتـك الـمـفـضـلـة بـأرخـص الأسـعـار .**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("cars_menu")
                .setMaxValues(1)
                .setPlaceholder("أخـتـر الـمـركـبـة الـمـنـاسـبـة لـك")
                .addOptions(cars.map((data, i) => { return { emoji: "🚗", label: `${data.name}`, description: `الـسـعـر | ${data.price.toLocaleString("en-US")}`, value: `${i}` } }))
        )
        
        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
