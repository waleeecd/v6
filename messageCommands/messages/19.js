const Discord = require("discord.js");
module.exports = {
    name: `send-message19`,
    run: async (client, message, args) => {
        if (!message.member.permissions.has("8")) return;

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394424495241953300/IMG_6184.png")
            .setAuthor({ name: "لـوحـة تـحـكـم الإدارة" })

        let row1 = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("staff_point")
                .setLabel("نـقـاطـك")
                .setStyle(Discord.ButtonStyle.Secondary),

            new Discord.ButtonBuilder()
                .setCustomId("staff_upgrade")
                .setLabel("تـرقـيـة")
                .setStyle(Discord.ButtonStyle.Secondary),

            new Discord.ButtonBuilder()
                .setCustomId("check_points")
                .setLabel("كـشـف الـنـقـاط")
                .setStyle(Discord.ButtonStyle.Secondary),

            new Discord.ButtonBuilder()
                .setCustomId("add_staff_point")
                .setLabel("إضـافـة نـقـاط")
                .setStyle(Discord.ButtonStyle.Success),

            new Discord.ButtonBuilder()
                .setCustomId("remove_staff_point")
                .setLabel("خـصـم نـقـاط")
                .setStyle(Discord.ButtonStyle.Danger)
        )

        let row2 = new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
                .setCustomId("hire_staff")
                .setLabel("تـوظـيـف إداري")
                .setStyle(Discord.ButtonStyle.Primary),

            new Discord.ButtonBuilder()
                .setCustomId("vacation_menu")
                .setLabel("إجـــازة")
                .setStyle(Discord.ButtonStyle.Success),

            new Discord.ButtonBuilder()
                .setCustomId("return_roles_direct")
                .setLabel("إرجاع الرتب")
                .setStyle(Discord.ButtonStyle.Secondary)
        )

        await message.delete();
        await message.channel.send({
            embeds: [embed],
            components: [row1, row2]
        })
    }
};
