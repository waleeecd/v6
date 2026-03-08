const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "send-907",
  run: async (client, message, args) => {

    if (!message.member.permissions.has("8")) return;

    const embed = new EmbedBuilder()
      .setColor("#470283")
      .setDescription(`**<:emoji_252:1366866609414869092> - South Side System

<:emoji_250:1366866402132099124> - لـفـتـح تـذكـرة خـاصـة بـالأونـرز قـم بـالـنـقـر عـلـى الـزر **`)
      .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1452030173686796510/IMG_9485.png?ex=694853fa&is=6947027a&hm=3d14b835178b4bfd10b48ca3b9a5117894266e398e9d40d0ffd11c5d1db12d23&");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("owners_ticket_button")
        .setLabel("تـكـت اونـر")
        .setStyle(ButtonStyle.Danger)
        .setEmoji("<:emoji_214:1366865738094215198>")
    );

    await message.delete();
    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
