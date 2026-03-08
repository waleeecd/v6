const Discord = require("discord.js")

module.exports = {
  name: `send-message2`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setAuthor({ name: "لـوحـة تـحـكـم الأقـيـام" })
      .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394422160147087482/IMG_6439.png?ex=6876c056&is=68756ed6&hm=ec0d946ddbf895a393a371f62a999ae9ddbb45837241844cd479845434bafb03&")
      .setDescription(`**- <:emoji_252:1366866609414869092> — أخـتـر حـالـة الـقـيـم**`);

    let row = new Discord.ActionRowBuilder().addComponents(
      new Discord.ButtonBuilder()
      .setCustomId("game_start")
      .setLabel("بـدأ قـيـم")
      .setStyle("Success"),

      new Discord.ButtonBuilder()
      .setCustomId("game_end")
      .setLabel("إعـصـار")
      .setStyle("Danger"),

      new Discord.ButtonBuilder()
      .setCustomId("game_renew")
      .setLabel("تـجـديـد")
      .setStyle("Secondary"),

      new Discord.ButtonBuilder()
      .setCustomId("game_alert")
      .setLabel("تـنـبـيـه")
      .setStyle("Secondary")
    )
    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row]
    })
  }
};
