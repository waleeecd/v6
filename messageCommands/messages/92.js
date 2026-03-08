const Discord = require("discord.js");

module.exports = {
    name: `send-92`,
    run: async (client, message) => {
        if (!message.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator)) {
            return message.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الأمر**`
            });
        }

        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("<:SouthHS:1369757461065498675> - South jobs")
            .setDescription(`**<:SouthHS:1369757461065498675> - وظـيـفـة عـامـل قـمـامـة**`)
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286938734632/2.png")
            .setTimestamp()
            .setFooter({ text: "South Side jobs System" });

        const selectMenu = new Discord.StringSelectMenuBuilder()
            .setCustomId('sahanah_select')
            .setPlaceholder('اخـتـر الـعـمـلـيـة')
            .addOptions([
                {
                    label: 'بـدء الـعـمـل',
                    description: 'بـدء الـعـمـل فـي الـوظـيـفـة',
                    value: 'sahanah_start',
                    emoji: '<:emoji_74_1334986854075858974:1459636650283110496>'
                },
                {
                    label: 'إعـادة تـعـيـيـن',
                    description: 'إعـادة تـعـيـيـن الـقـائـمـة',
                    value: 'sahanah_reset',
                    emoji: '<:emoji_338_1386210883331555358:1459915603757498481>'
                }
            ]);

        const row = new Discord.ActionRowBuilder()
            .addComponents(selectMenu);

        await message.channel.send({ embeds: [embed], components: [row] });
        await message.delete().catch(() => {});
    }
};
