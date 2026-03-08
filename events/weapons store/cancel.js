const Discord = require('discord.js')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("weaponCancel")) {
            await interaction.update({
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`> **<:emoji_285:1366866941947674794> - تـمـت إلـغـأء عـمـلـيـة شـراء الـسـلاح بـنـجـاح**`)],
                components: [],
                content: null
            });
        }
    }
}
