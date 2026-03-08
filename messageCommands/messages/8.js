const Discord = require("discord.js")

module.exports = {
  name: `send-message8`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setImage("https://i.imgur.com/CiuZFiO.png")
      .setDescription(`**<:p_se:1371432462248316968> - هـاتـف سـاوث سـايـد .**`);

    let row = new Discord.ActionRowBuilder().addComponents(
      new Discord.StringSelectMenuBuilder()
        .setCustomId("phone_menu")
        .setMaxValues(1)
        .setPlaceholder("تـطـبـيـقـات الـهـاتـف")
        .addOptions([
          { label: "لـوحـة تـحـكـم الـمـنـازل", value: "real_estate", description: "لـلـتـحـكـم فـي الـمـنـازل", emoji: "🏠" },
          { label: "تـويـتـر", value: "twitter", description: "لـوحـة تـحـكـم تـويـتـر", emoji: "<:emoji_280:1366866871281778761>" },
          { label: "لـوحـة تـحـكـم الـمـقـرات", value: "headquarters", description: "لـلـتـحـكـم فـي الـمـقـرات", emoji: "<:emoji_227:1375910433097126092>" },
          { label: "اعـلان", value: "announcement", description: "نـشـر إعـلان", emoji: "<:emoji_251:1366866688901120021>" },
        ])
    )

    let row2 = new Discord.ActionRowBuilder().addComponents(
      new Discord.ButtonBuilder()
        .setCustomId("contacts")
        .setLabel("جـهـات الاتـصـال")
        .setEmoji("<:emoji_281:1366866799659843717>")
        .setStyle("Secondary")
    )

    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row, row2]
    })

  }
};
