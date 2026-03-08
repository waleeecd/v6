const Discord = require("discord.js")
module.exports = {
    name: `send-message134`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://i.imgur.com/CiuZFiO.png")
            .setDescription(`**<:GCRP:1352677220874850389> - Enter The World of Crmes And Start Raising Your Reputation Among Gang .**`);

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
            .setCustomId("submit_suggestion_menu")
            .addOptions([
                { label: "تقديم .", value: "م", emoji: "" }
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
