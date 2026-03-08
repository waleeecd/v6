const Discord = require("discord.js")

module.exports = {
    name: `send-message5`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&")
            .setDescription(`**<:emoji_226:1366866268610625558> - قـبـل بـدايـة رحـلـة الـتـصـنـيـع الـخـاصـة بـك أخـتـر الـقـسـم الـمـنـاسـب لـك و أقـرا الـقـوانـيـن https://discord.com/channels/872243913279299584/1365465906150510694**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("manufacturing_menu")
                .setMaxValues(1)
                .setPlaceholder("أخـتـر الـخـيـار الـمـنـاسـب لـك")
                .addOptions([
                    { label: "الـتـصـنـيـع", value: "manufacturing", emoji: "1366866268610625558", description: `لـبـدء الـتـصـنـيـع` },
                    { label: "الـتـجـمـيـع", value: "collecting", emoji: "1366866313791672490", description: `لـبـدء الـتـجـمـيـع` },
                    { label: "الـتـطـويـر", value: "upgrade", emoji: "1366866254396129441", description: `لـبـدء الـتـطـويـر` },
                    { label: "الـصـهـر", value: "smelting", emoji: "1461856162126495785", description: `لـبـدء صـهـر الـمـوارد` },
                    { label: "الـمـخـطـطـات", value: "blueprints", emoji: "1462549147746963674", description: `لـصـنـع مـخـطـطـات الأسـلـحـة` },
                ])
        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
