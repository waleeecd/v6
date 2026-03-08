const Discord = require("discord.js");

module.exports = {
    name: `send-robbery`,
    run: async (client, message, args) => {

     if (!message.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator)) {
    return message.reply({
        content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الأمر**`
    });
}


        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("  <:emoji_252:1366866609414869092> نـظـام الـسـرقـات")
            .setDescription(`**مـرحـبـاً بـك فـي نـظـام الـسـرقـات الـمـتـطـور**
**__
> اخـتـر نـوع الـسـرقـة الـتـي تـريـد تـنـفـيـذهـا مـن الـقـائـمـة أدنـاه
> سـيـتـم إرسـال لـغـز لـك فـي الـخـاص لـحـلـه
> فـي حـالـة الـنـجـاح سـتـحـصـل عـلـى مـكـافـأة مـالـيـة
> تـنـبـيـه: سـيـتـم اسـتـدعـاء الـشـرطـة فـي جـمـيـع الـحـالات
__**
**South Side System**`)
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1435681022699372705/IMG_6593.jpg?ex=690cd9a5&is=690b8825&hm=d857f619b667ea538c8541aff1ff54414692f5fbada0cb995244052c6096b6d6&")
            .setTimestamp()
            .setFooter({ text: "South Side Robbery System" });


        const selectMenu = new Discord.StringSelectMenuBuilder()
            .setCustomId('robbery_select')
            .setPlaceholder(' اخـتـر نـوع الـسـرقـة')
            .addOptions([
                {
                    label: 'سـرقـة بـقـالـة',
                    description: 'سـرقـة بـقـالـة صـغـيـرة -  ',
                    value: 'grocery',
                    emoji: '<:cola_se3:1395958754821804062>'
                },
                {
                    label: 'سـرقـة صـراف',
                    description: 'سـرقـة صـراف آلـي -  ',
                    value: 'atm',
                    emoji: '<:emoji_42:1367128239922745454>'
                },
                {
                    label: 'سـرقـة بـيـت',
                    description: 'سـرقـة مـنـزل سـكـنـي -  ',
                    value: 'house',
                    emoji: '<:emoji_289:1366866888012988476>'
                },
                {
                    label: 'سـرقـة بـنـك مـركـزي',
                    description: 'سـرقـة الـبـنـك الـمـركـزي -   ',
                    value: 'central_bank',
                    emoji: '<:emoji_42:1367128239922745454>'
                },
                {  label: 'سـرقـة مـحـل أسـلـحـة',
                 description: 'سـرقـة مـحـل أسـلـحـة -  ',
                 value: 'weapon_store',
                 emoji: '<:emoji_226:1366866268610625558>'
                },
                {
                    label: 'سـرقـة بـنـك بـلـيـتـو',
                    description: 'سـرقـة بـنـك بـلـيـتـو -  ',
                    value: 'bleto_bank',
                    emoji: '<:emoji_42:1367128239922745454>'
                },
                {
                    label: 'سـرقـة بـنـك سـانـدي',
                    description: 'سـرقـة بـنـك سـانـدي -  ',
                    value: 'sandy_bank',
                    emoji: '<:emoji_42:1367128239922745454>'
                },
                {
                    label: 'سـرقـة مـحـل مـلابـس',
                    description: 'سـرقـة مـحـل مـلابـس   ',
                    value: 'clothing_store',
                    emoji: '<:emoji_217:1366865933066567871>'
                }
            ]);

        const row = new Discord.ActionRowBuilder()
            .addComponents(selectMenu);
        await message.channel.send({
            embeds: [embed],
            components: [row]
        });


        await message.delete().catch(() => {});
    }
};
