const Discord = require("discord.js")

module.exports = {
  name: `send-message4`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394426054491504650/6.png?ex=6876c3f6&is=68757276&hm=56ab48c9064301e97d990619aaae252a2b7faaeee7ae75003df8e882a048c803&")
      .setDescription(`**<:emoji_42:1367128239922745454> - بـنـك سـاوث سـايـد الـدولـي .**`);

    let row = new Discord.ActionRowBuilder().addComponents(
      new Discord.ButtonBuilder()
        .setCustomId("bank_show")
        .setLabel("الـرصـيـد")
        .setEmoji("💰")
        .setStyle("Primary"),

      new Discord.ButtonBuilder()
        .setCustomId("bank_transfer")
        .setLabel("تـحـويـل")
        .setEmoji("🏦")
        .setStyle("Success"),

      new Discord.ButtonBuilder()
        .setCustomId("bank_deposit")
        .setLabel("إيـداع")
        .setEmoji("💵")
        .setStyle("Success"),

      new Discord.ButtonBuilder()
        .setCustomId("bank_withdraw")
        .setLabel("سـحـب")
        .setEmoji("💳")
        .setStyle("Success")
    )

    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row]
    })

  }
};
