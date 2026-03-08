const Discord = require("discord.js")

module.exports = {
  name: `send-message7`,
  run: async (client, message, args) => {
    if (!message.member.permissions.has("8")) return;

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394424012192481370/1.png?ex=6876c20f&is=6875708f&hm=926cf65deb52183eeb333add916479fb116baac4fe2244c43862ebe4341ba17c&")
      .setDescription(`**<:emoji_252:1366866609414869092> - نـظـام الإنـعـاش . 

<:__:1368181750244573215> - مـسـتـشـفـى دولـة سـاوث سـايـد . 

\`\`\` South Side System . \`\`\`**`);

    let row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
        .setCustomId("en3ash_main")
        .setLabel("إنـعـاش")
        .setStyle("Secondary"),
        
        new Discord.ButtonBuilder()
        .setCustomId("en3ash_hospital")
        .setLabel("إنـعـاش مـسـتـشـفـى")
        .setStyle("Secondary"),

        new Discord.ButtonBuilder()
        .setCustomId("en3ash_magic")
        .setLabel("إنـعـاش سـاحـرة")
        .setStyle("Secondary")
    )

    message.delete();
    await message.channel.send({
      embeds: [embed],
      components: [row]
    })

  }
};
