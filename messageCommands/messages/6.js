const Discord = require("discord.js")

module.exports = {
  name: `send-message6`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394419557073948855/IMG_6440.png?ex=6876bde9&is=68756c69&hm=63d33a4d9d7f7e8d943c53c58484d3f50f1e9d57e8a7da413235932670f3ef4f&")
      .setDescription(`**<:emoji_252:1366866609414869092> - قـم بـأخـتـيـار حـالـة الـسـيـرفـر**`);


    let row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
        .setCustomId("status_يـوجـد قـيـم")
        .setLabel("يـوجـد قـيـم")
        .setEmoji("<:Online:1357220342438953023>")
        .setStyle("Secondary"),
        
        new Discord.ButtonBuilder()
        .setCustomId("status_لا يـوجـد قـيـم")
        .setLabel("لا يـوجـد قـيـم")
        .setEmoji("<:t5:1357220446273147102>")
        .setStyle("Secondary"),

        new Discord.ButtonBuilder()
        .setCustomId("status_الـقـيـم مـمـتـلـئ")
        .setLabel("الـقـيـم مـمـتـلـئ")
        .setEmoji("<:Restart:1357220549889101905>")
        .setStyle("Secondary")
    )

    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row]
    })

  }
};
