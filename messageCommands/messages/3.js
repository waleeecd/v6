const Discord = require("discord.js")

module.exports = {
  name: `send-message3`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1397395828221673482/IMG_6319.png?ex=688191c7&is=68804047&hm=e24983be209f7f09f817582b5bb6331a7a799476306aae9a4c2d3da988eaced7&")
      .setDescription(`**<:emoji_252:1366866609414869092> - South Side System\n\n
<:SouthHS:1369757461065498675> -  قـم بـاخـتـيـار الـتـذكـرة الـمـنـاسـبـة لـك .**`);

    let row = new Discord.ActionRowBuilder().addComponents(
      new Discord.StringSelectMenuBuilder()
        .setCustomId("ticket_select")
        .setMaxValues(1)
        .setPlaceholder("أخـتـر نـوع الـتـذكـرة")
        .addOptions([
          { 
            label: "support Ticket .", 
            value: "support", 
            emoji: "<:emoji_215:1366865795644129321>",
            description: "للأستفسارات أو المشاكل"
          },
          { 
            label: "Complaint Ticket .", 
            value: "complaint", 
            emoji: "<:emoji_224:1366866183781089282>",
            description: "رفع شكوة على مخرب"
          },
          { 
            label: "High Management Ticket .", 
            value: "high_management", 
            emoji: "<:emoji_250:1366866402132099124>",
            description: "رفع شكوة على إداري"
          },
          { 
            label: "Add item .", 
            value: "add_items", 
            emoji: "<:emoji_282:1366866762993500240>",
            description: "الامور المتعلقه بالاموال و الحقيبة"
          },
        ])
    )

    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row]
    })
  }
};
