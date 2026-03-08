const guildBase = require("../../Database/guildBase");

module.exports = {
  name: "تكت",
  run: async (client, message, args) => {

    let db = await guildBase.findOne({ guild: message.guild.id });
    if (!db) return message.reply("⚠️ لا توجد أي بيانات حتى الآن");

    if (!db.ticketCounts) db.ticketCounts = new Map();

    let count = db.ticketCounts.get(message.author.id) || 0;

    const { EmbedBuilder } = require("discord.js");

    let embed = new EmbedBuilder()
      .setColor("#470283")
      .setAuthor({
        name: "🎟️ - نظام نقاط استلام التذاكر",
        iconURL: message.guild.iconURL({ dynamic: true })
      })
      .setThumbnail(message.guild.iconURL({ dynamic: true })) // يظهر على اليمين
      .setDescription(`**<:emoji_250:1366866402132099124> | نقاطك في استلام التذاكر : \`${count}\`**`)
      .setFooter({
        text: message.author.username,
        iconURL: message.author.displayAvatarURL({ dynamic: true })
      })
      .setTimestamp();

    message.reply({ embeds: [embed] });
  }
}
