const Discord = require("discord.js")

module.exports = {
    name: `تشهير`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
       .setColor("#470283")
      .setDescription(`**أنـقـر عـلـى الـزر حـتـى يـتـم بـدء عـمـلـيـة الـتـشـهـيـر**`);

    let row = new Discord.ActionRowBuilder().addComponents(
      new Discord.ButtonBuilder()
        .setCustomId(`tshherStart_${message.author.id}`)
        .setLabel("بـدء الـتـشـهـيـر")
        .setStyle("Secondary")
        )

        await message.reply({
            embeds: [embed],
            components: [row]
        })

    }
};
