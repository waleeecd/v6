const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "send-100",
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return; 

    const embed = new EmbedBuilder()
      .setColor("#470283")
      .setDescription(`**<:emoji_252:1366866609414869092> - South Side System

<:emoji_250:1366866402132099124> - نظام البضاعة , اختر العملية المطلوبة من الأزرار بالأسفل **`)
      .setImage("https://i.imgur.com/CiuZFiO.png");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("search_goods")
        .setLabel("بحث عن بضاعة")
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId("deliver_goods")
        .setLabel("توصيل بضاعه")
        .setStyle(ButtonStyle.Secondary)
    );

    await message.delete();
    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
