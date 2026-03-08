const Discord = require("discord.js")
module.exports = {
    name: `send-message14`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://i.imgur.com/CiuZFiO.png")
            .setDescription(`**<:emoji_252:1366866609414869092> - لـوحـة تـحـكـم الـحـقـيـبـة . 

<:SouthHS:1369757461065498675> - هُـنـا لـوحـة تـحـكـم الـحـقـيـبـة يُـمـكـنـك الـتـحـكـم فـي اغـراضـك .

\`\`\` South Side System . \`\`\`**`)

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("show_inv")
                .setLabel("كـشـف الـحـقـيـبـة")
                .setEmoji("<:emoji_284:1366866701735432285>")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("give_item")
                .setLabel("اعـطـاء غـرض")
                .setEmoji("<:emoji_282:1366866762993500240>")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("use_item")
                .setLabel("إسـتـخـدام غـرض")
                .setEmoji("<:South907:1369750926465699952>")
                .setStyle("Secondary"),

            new Discord.ButtonBuilder()
                .setCustomId("weapon_status")
                .setLabel("حـالـة الأسـلـحـة")
                .setEmoji("<:pistol:1381391766141272156>")
                .setStyle("Secondary")
        )

        message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row]
        })

    }
};
