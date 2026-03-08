const Discord = require('discord.js')
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("carBuyCancel")) {
            interaction.update({
                components: [],
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـشـراء**`)]
            })
        }
    }
};
