const guildBase = require('../../Database/guildBase')
const Discord = require("discord.js")

module.exports = {
    name: 'voiceStateUpdate',
    run: async (oldState, newState, client) => {
        let db = await guildBase.findOne({ guild: oldState.guild.id })
        if (!db || !db.staff_channels) return;

        if (!oldState.channelId && newState.channelId && newState.channelId === db.staff_channels.voice) {
            const ch = newState.guild.channels.cache.get(db.staff_channels.voiceAds);
            if (!ch) return;

            let embed = new Discord.EmbedBuilder()
                .setColor("#660000")
                .setTitle("عضو يحتاج المساعدة!")
                .setDescription(`لقد قام العضو : <@${newState.id}>\nبالانضمام إلي الغرفة الصوتية : <#${db.staff_channels.voice}>`)
                .setFooter({ text: oldState.guild.name, iconURL: oldState.guild.iconURL() })
                .setTimestamp()

            ch.send({
                embeds: [embed]
            })
        }
    }
}