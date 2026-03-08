const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "send-54",
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    const embed = new EmbedBuilder()
      .setColor("#470283")
      .setDescription(`**<:emoji_252:1366866609414869092> - South Side System

<:emoji_250:1366866402132099124> - تـقـديـم الإدارة , لـلـتـقـديـم عـلـى الإدارة قـم بـالـنـقـر عـلـى الـزر **`)
      .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1444357663528845426/IMG_9208.png?ex=692c6a65&is=692b18e5&hm=7576e8819c5fa6f5a068a94913cdf9d61333c5d823c9e051e2e3cf7bfef22911");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("apply_admin_button")
        .setLabel("تـقـديـم إدارة")
        .setStyle(ButtonStyle.Primary)
        .setEmoji("<:emoji_252:1366866546793779352>")
    );

    await message.delete();
    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
