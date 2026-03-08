const Discord = require("discord.js")

module.exports = {
  name: `send-message`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setAuthor({ name: "South Side System" })
      .setImage("https://i.imgur.com/CiuZFiO.png")
      .setDescription(`**<:SouthHS:1369757461065498675> - Character control panel**`);

    let row = new Discord.ActionRowBuilder().addComponents(
      new Discord.StringSelectMenuBuilder()
        .setCustomId("character")
        .setMaxValues(1)
        .setPlaceholder("Choose an action you want to make")
        .addOptions([
          { label: "Create Character", value: "character_create", description: "إنـشـاء شـخـصـيـة", emoji: "<:SouthHS:1369757461065498675>" },
          { label: "Character Login", value: "character_login", description: "لـتـسـجـيـل الدخـول فـي الـرحـلـة", emoji: "<:SouthHS:1369757461065498675>" },
          { label: "Character Logout", value: "leave_game", description: "لـتـسـجـيـل الـخـروج مـن الـقـيـم", emoji: "<:SouthHS:1369757461065498675>" },
          { label: "Show identity", value: "show_identity", description: "لـعـرض الـهـويـة الـمـسـجـل بـهـا", emoji: "<:SouthHS:1369757461065498675>" }
        ])
    )

    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row]
    })

  }
};
