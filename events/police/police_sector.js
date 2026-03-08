const Discord = require('discord.js');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("police_sector")) {
            return interaction.reply({
                content: `**الزر صيانه ياقلبي انت**`,
                flags: [64] // الرد خاص
            });
        }
    }
}
