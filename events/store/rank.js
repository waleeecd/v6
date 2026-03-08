const Discord = require("discord.js");

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId === "secret_menu") {
            if (interaction.values[0] === "secret_msg") {
                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`** <:BLACKLIST:1368182315146023073> - نـقـاط الـتـرقـيـات الـخـاصـة فـي الـعـسـاكـر .
                    
<:BLACKLIST:1368182315146023073> — جـنـدي : 300 نـقـطـة

<:BLACKLIST:1368182315146023073> — جـنـدي اول : 550 نـقـطـة  

<:BLACKLIST:1368182315146023073> — عـريـف : 770 نـقـطـة

<:BLACKLIST:1368182315146023073> — وكـيـل رقـيـب : 1000 نـقـطـة 

<:BLACKLIST:1368182315146023073> — رقـيـب : 1450 نـقـطـة

<:BLACKLIST:1368182315146023073> — رقـيـب اول : 1900 نـقـطـة

<:BLACKLIST:1368182315146023073> — رئـيـس رقـبـاء : 2500 نـقـطـة

<:BLACKLIST:1368182315146023073> — مـلازم : 3200 نـقـطـة + إثـبـات جـدارة

<:BLACKLIST:1368182315146023073> — مـلازم اول : 4000 نـقـطـة + إثـبـات جـدارة

<:BLACKLIST:1368182315146023073> — نـقـيـب : 5000 نـقـطـة + إثـبـات جـدارة

<:BLACKLIST:1368182315146023073> — رائـد : 6500 نـقـطـة + إثـبـات جـدارة**`)
                    .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1398743140176887909/IMG_7532.png?ex=68867890&is=68852710&hm=0c902cf1e6f59cd142cb185f195a9f64ba28c8ece0333e37d2550aa85c56df5d&"); // حط هنا رابط الصورة اللي تريدها

                await interaction.reply({ embeds: [embed], ephemeral: true });
            }

            if (interaction.values[0] === "restart") {
                await interaction.reply({ content: "**✅ - تـم عـمـل ريـسـتـارت لـلـقـائـمـة **", ephemeral: true });
            }
        }
    }
};
