const Discord = require("discord.js")
module.exports = {
    name: `send-message20`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://i.imgur.com/CiuZFiO.png")
            .setTitle("<:emoji_252:1366866609414869092> - لـوحـة تـحـكـم وزارة الـصـحـة .")
            .setDescription(`**وزارة الـصـحـة**`)

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("paramedic_job")
                .setLabel("تـوظيـف مـسـعـف")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("paramedic_upgrade")
                .setLabel("تـرقـيـة مـسـعـف")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("paramedic_wing")
                .setLabel("Wing")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("paramedic_kick")
                .setLabel("طـرد مـسـعـف")
                .setStyle("Danger")
        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
