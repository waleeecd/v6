const guildBase = require('../../Database/guildBase')
const Discord = require("discord.js")

module.exports = {
  name: 'messageCreate',
  run: async (message, client) => {
    if(message.author.bot || !message.guild) return;

    let db = await guildBase.findOne({ guild: message.guild.id })
    if(!db || !db.staff_channels) return;

    if(message.channel.id === db.staff_channels.text) {
        let ch = await message.guild.channels.cache.get(db.staff_channels.textAds)
        if(!ch) return;

        let embed = new Discord.EmbedBuilder()
        .setColor("#660000")
        .setTitle("عضو يحتاج المساعدة!")
        .setDescription(`لقد قام العضو : ${message.author}\nبالتحدث في الغرفة : ${message.channel}`)
        .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() })
        .setTimestamp()

        ch.send({
            embeds: [embed]
        })
    }
  }
}