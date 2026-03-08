const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "send-88",
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    const embed = new EmbedBuilder()
      .setColor("#470283")
      .setDescription(`**<:emoji_252:1366866609414869092> - South Side System\n\n<:South_Side:1369372298959654924> — مـرحـبـا بـكـم فـي سـاوث سـايـد .
<:SouthHS:1369757461065498675> — لـلـتـفـعـيـل قـم بـضـغـط الـزر .**`)
      .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1369761938376102070/IMG_6104.png");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("activation_button")
        .setLabel("تـفـعـيـل")
        .setStyle(ButtonStyle.Primary)
        .setEmoji("<:emoji_252:1366866546793779352>")
    );

    await message.delete();
    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
