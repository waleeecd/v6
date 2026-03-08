const { checkCount } = require("../../configs/functions");

let intervals = {};

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
    },

    startInterval: (guild, intervalMs = 900000 ) => {
        if (!guild || !guild.id) return;

        if (intervals[guild.id]) clearInterval(intervals[guild.id]);

        intervals[guild.id] = setInterval(async () => {
            try {
                await checkCount(guild);
            } catch (err) {
                console.error(`Priority check failed for ${guild.id}:`, err.message);
            }
        }, intervalMs);
    },

    endInterval: (guild) => {
        if (guild && guild.id && intervals[guild.id]) {
            clearInterval(intervals[guild.id]);
            delete intervals[guild.id];
        }
    },

    startTestInterval: (client, guildId, channelId) => {
        setInterval(() => {
            const guild = client.guilds.cache.get(guildId);
            if (!guild) return;

            const channel = guild.channels.cache.get(channelId);
            if (!channel) return;

            channel.send(": ").catch(() => {});
        }, 900000);
    }
};
