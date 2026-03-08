const Discord = require('discord.js');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("police_wing")) {
            return interaction.reply({
                content: `**لزر صيانه وش تبي**`,
                flags: [64] // الرد خاص
            });
        }
    }
}


