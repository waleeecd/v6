const Discord = require("discord.js");
const { policeCars } = require("../../configs/policeCars.json");

module.exports = {
    name: `send-message25`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#0a4b75")
            .setImage("https://i.imgur.com/vpNXWDC.png")
            .setTitle("**<:emoji_252:1366866609414869092> — South Side Police Garage**")
            .setDescription(`**<:SouthHS:1369757461065498675> — مـعـرض الـقـطـاع الأمـنـي

<:car_south:1375910763306418301> — مـخـصـص لـلـضـبـاط ويـحتوي عـلى مـركـبـات خـاصـة بـالمهـام الأمـنـيـة . إخـتـر مـركـبـتـك وتـمـتـع بـالأداء العـالـي فـي خـدمـة الـوطـن .**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("policecars_menu")
                .setMaxValues(1)
                .setPlaceholder("أخـتـر الـمـركـبـة الأمـنـيـة الـمـنـاسـبـة لـك")
                .addOptions(policeCars.map((data, i) => {
                    return {
                        emoji: "🚓",
                        label: `${data.name}`,
                        description: `الـسـعـر | ${data.price.toLocaleString("en-US")}`,
                        value: `${i}`
                    };
                }))
        );

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        });
    }
};
