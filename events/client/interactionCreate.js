const Discord = require('discord.js');

module.exports = {
    name: 'interactionCreate',
    run: async (interaction, client) => {
        if (interaction.user.bot) return;

        if (interaction.isAutocomplete()) {
            const cmd = client.slashCommands.get(interaction.commandName);
            if (cmd && typeof cmd.autocomplete === 'function') {
                try {
                    await cmd.autocomplete(interaction);
                } catch (err) {
                    console.error(err);
                }
            }
            return;
        }

        if (interaction.isCommand()) {
            const cmd = client.slashCommands.get(interaction.commandName);
            if (!cmd || !interaction.channel) return;
            cmd.run(client, interaction, Discord);
            return;
        }
    }
};
