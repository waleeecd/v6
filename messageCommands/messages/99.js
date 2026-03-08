const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "send-99",
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return; // صلاحيات المدير فقط

    const embed = new EmbedBuilder()
      .setColor("#470283")
      .setDescription(`**<:emoji_252:1366866609414869092> - South Side System

<:emoji_250:1366866402132099124> - طـلـب اسـتـقـالـة , لـتـقـديـم إسـتـقـالـة قـم بـالـنـقـر عـلـى الـزر **`)
      .setImage("https://i.imgur.com/CiuZFiO.png");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("resign_request_button")
        .setLabel("طـلـب اسـتـقـالـة")
        .setStyle(ButtonStyle.Danger)
        .setEmoji("<:emoji_250:1366866402132099124>")
    );

    await message.delete();
    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
