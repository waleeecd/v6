const Discord = require("discord.js");

module.exports = {
    name: `send-671`,
    run: async (client, message) => {
        if (!message.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator)) {
            return message.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الأمر**`
            });
        }

        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("<:emoji_252:1366866609414869092> نـظـام غـسـيـل الأمـوال")
            .setDescription(`**مـرحـبـاً بـك فـي نـظـام غـسـيـل الأمـوال**
**__
> اخـتـر الـعـمـلـيـة الـتـي تـريـد تـنـفـيـذهـا مـن الـقـائـمـة أدنـاه
> يـجـب أن يـكـون لـديـك غسالة  لـلـمـشـاركـة
> أي مـحـاولـة لـلـتـحـايـل عـلـى الـنـظـام سـتـؤدي إلـى حـظـرك
__**
**South Side System**`)
            .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286938734632/2.png")
            .setTimestamp()
            .setFooter({ text: "South Side Money System" });

        const selectMenu = new Discord.StringSelectMenuBuilder()
            .setCustomId('wash_select')
            .setPlaceholder('اخـتـر الـعـمـلـيـة')
            .addOptions([
                {
                    label: 'غـسـيـل أمـوال',
                    description: 'بـدء عـمـلـيـة غـسـيـل الأمـوال',
                    value: 'wash_start',
                    emoji: '<:emoji_74_1334986854075858974:1459636650283110496>'
                },
                {
                    label: 'إعـادة تـعـيـيـن',
                    description: 'إعـادة تـعـيـيـن  قائمه',
                    value: 'wash_reset',
                    emoji: '<:emoji_338_1386210883331555358:1459915603757498481>'
                }
            ]);

        const row = new Discord.ActionRowBuilder()
            .addComponents(selectMenu);

        await message.channel.send({ embeds: [embed], components: [row] });
        await message.delete().catch(() => {});
    }
};
