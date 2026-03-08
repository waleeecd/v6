const Discord = require('discord.js');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("police_upgrade")) {
            return interaction.reply({
                content: `**اول شي زوط ثاني شي الزر صيانه**`,
                flags: [64] // الرد خاص
            });
        }
    }
}
