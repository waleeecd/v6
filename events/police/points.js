const Discord = require('discord.js'),
    guildBase = require("../../Database/guildBase"),
    userBase = require("../../Database/userBase");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("point_police")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id });
                await data.save();
            }

            let check = data.policejoins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: ":x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الزر",
                flags: [64]
            });

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            let char = db.characters[check.character];

            if (char.id.job != "police") return interaction.reply({
                content: ":x: - شخصيتك الحالية ليست وظيفة عسكرية",
                flags: [64]
            });

            const type = interaction.customId.replace("point_police_", "");

            const total = (char.police_points || []).reduce((t, point) => t + point.value, 0);

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setThumbnail("https://i.postimg.cc/x1JLc2jy/B95-CAEF0-6-D78-4-D0-E-95-C6-6565-B4-D59-F36.png")
                .setAuthor({ name: "Police System" })
                .setTimestamp()
                .setFooter({ text: interaction.user.username, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1398743140176887909/IMG_7532.png")
                .setDescription(`**<:emoji_222:1366866131754811475> - الـنـقـاط الـعـسـكـريـة | ${interaction.user}\n\n<:emoji_222:1366866131754811475> - مـخـالـفـة مـواطـن | ${char.police_points.find(c => c.name === "citizen_violation")?.value || 0}\n\n<:emoji_222:1366866131754811475> - مـصـادرة سـلاح | ${char.police_points.find(c => c.name === "weapon_confiscation")?.value || 0}\n\n<:emoji_222:1366866131754811475> - الـقـبـض عـلـى مـجـرم | ${char.police_points.find(c => c.name === "arrest_criminal")?.value || 0}\n\n<:emoji_222:1366866131754811475> - حـالـة سـرقـة | ${char.police_points.find(c => c.name === "theft_case")?.value || 0}\n\n<:emoji_222:1366866131754811475> - إسـتـلام الـعـمـلـيـات | ${char.police_points.find(c => c.name === "taking_operations")?.value || 0}\n\n<:emoji_222:1366866131754811475> - اخرى | ${char.police_points.find(c => c.name === "others")?.value || 0}\n\n<:emoji_222:1366866131754811475> -  الـمـجـمـوع | ${total}**`);

            await interaction.reply({
                components: [],
                embeds: [embed],
                content: null,
                flags: [64]
            });
        }
    }
};
