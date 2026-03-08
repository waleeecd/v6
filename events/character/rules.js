const Discord = require('discord.js')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId === "character") {
            if (interaction.values[0] === "character_rules") {
                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1370085909403271409/IMG_6126.png?ex=681e376f&is=681ce5ef&hm=8715b892791abb2e22979c9b4261c7d3cea0be3067cd16fbeec8835c045d5b57&")
                    .setDescription(`**__<:emoji_214:1366865738094215198> - قـوانـيـن الـهـويـة 

1 - يـجـب الـتـقـديـم يـكـون كـامـل بالـلـغـة الـعـربـيـة بـأسـتـثـنـاء تـاريـخ الـمـيـلاد

2 - يُـمـنـع كـتـابـة ( أبـو - ولـد - بـنـت )

3 - تـاريـخ الـمـيـلاد يـكـون مـثـل ( 2005 / 2 /3 )

4 - يـجـب تـاريـخ الـمـيـلاد 
( بوليتو - ساندي - لوس )

5 - يـجـب كـتـابـة جـنـسـك ( ذكر - أنثى )

6 - يُـمـنـع كـتـابـة أكـثـر مـن أسـم فـقـط أثـنـيـن و يـمـكـنـك وضـع ( بن ) 

7 - جـمـيـع الـوظـايـف فـي الـسـيـرفـر يُـعـتـبـر كـركـتـر بـأسـتـثـنـاء الـوظـائـف الـعـامـة

8 - لا يُـمـكـن تـعـديـل عـلـى هـويـتـك بـعـد الإنـشـاء

<:emoji_211:1366863662563721347> - فـي حـال مـخـالـفـة أحـد الـقـوانـيـن سـيـتـم رفـض هـويـتـك

<:emoji_252:1366866609414869092> - South Side System__**`)


                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    embeds: [embed],
                    flags: [64]
                })
            }
        }
    }
};
