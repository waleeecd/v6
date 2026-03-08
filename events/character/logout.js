const guildBase = require('../../Database/guildBase')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId === "character") {
            if (interaction.values[0] === "leave_game") {
                let data = await guildBase.findOne({ guild: interaction.guild.id })
                if (!data) {
                    data = new guildBase({ guild: interaction.guild.id })
                    await data.save();
                }

                if (!data.game) return interaction.reply({
                    content: `**:x: | الأقـيـام مـغـلـقـة فـي الـوقـت الـحـالـي**`,
                    flags: [64]
                })

                let index = data.joins.findIndex(c => c.user === interaction.user.id)
                if (index === -1) return interaction.reply({
                    content: `**:x: | أنـت غـيـر مـسـجـل دخـول فـي الـقـيـم**`,
                    flags: [64]
                })

                data.joins.splice(index, 1)
                await data.save();
                
                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    content: `**:white_check_mark: | تـم تـسـجـيـل خـروجـك مـن الـقـيـم بـنـجـاح**`,
                    flags: [64]
                })

                const channel = interaction.guild.channels.cache.get(data.status.channel) // روم حالة السيرفر
                if (!channel) return;;

                const fetchedMessage = await channel.messages.fetch(data.status.message); // رسالة حالة السيرفر
                if (!fetchedMessage) return;

                fetchedMessage.embeds[0].data.description = fetchedMessage.embeds[0].data.description.replace(/Game Joins \| \d+/i, `Game Joins | ${data.joins.length}`);
                await fetchedMessage.edit({ embeds: fetchedMessage.embeds })
            }
        }
    }
}
