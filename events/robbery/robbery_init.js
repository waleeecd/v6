const Discord = require("discord.js");
const robberyBase = require("../../Database/robberyBase");

const ROBBERY_CONFIG = {
    POLICE_CALL_CHANNEL: "1365464948356157512",
    LOG_CHANNEL: "1365464948356157512",
    POLICE_ROLE: "1430979464736669759"
};

module.exports = {
    name: `ready`,
    run: async (client) => {
        client.on('robbery_completed', async (data) => {
            try {
                const { guild, user, character, robberyType, reward, success, imageUrl } = data;

                const robberyRecord = new robberyBase({
                    guild: guild.id,
                    user: user.id,
                    character: character,
                    robberyType: robberyType,
                    reward: reward,
                    success: success,
                    imageUrl: imageUrl || "لا توجد صورة",
                    timestamp: new Date()
                });
                await robberyRecord.save();

                    const policeChannel = guild.channels.cache.get(ROBBERY_CONFIG.POLICE_CALL_CHANNEL);
                    if (policeChannel) {
                        const policeEmbed = new Discord.EmbedBuilder()
                            .setColor("#ff0000")
                            .setTitle("اسـتـدعـاء شـرطـة عـاجـل")
                            .setDescription(`**تـم الإبـلاغ عـن سـرقـة!**

- الـمـوقـع: **سـرقـة ${robberyType}**
- الـمـشـتـبـه بـه: ${user}
- الـشـخـصـيـة: **${character}**
- الـحـالـة: **${success ? 'نـجـحـت الـسـرقـة' : 'فـشـلـت الـسـرقـة'}**

**الـرجـاء الـتـوجـه لـلـمـوقـع فـوراً!**`)
                            .setTimestamp()
                            .setFooter({ text: "South Side" });

                        await policeChannel.send({
                            content: `<@&${ROBBERY_CONFIG.POLICE_ROLE}>`,
                            embeds: [policeEmbed]
                        });
                    }

                const logChannel = guild.channels.cache.get(ROBBERY_CONFIG.LOG_CHANNEL);
                if (logChannel) {
                    const logEmbed = new Discord.EmbedBuilder()
                        .setColor(success ? "#00ff00" : "#ff0000")
                        .setTitle("لـوق الـسـرقـات")
                        .setDescription(`**تـم تـسـجـيـل عـمـلـيـة سـرقـة جـديـدة**

- الـعـضـو: ${user}
- الـشـخـصـيـة: **${character}**
- نـوع الـسـرقـة: **${robberyType}**
- الـمـكـافـأة: **${reward}x** كاش رول
- الـحـالـة: **${success ? 'نـاجـحـة' : 'فـاشـلـة'}**
- صـورة الـتـأكـيـد: ${imageUrl ? 'مـرفـقـة' : ' فشلت سرقة عدم رفع صوره'}

\`\`South Side\`\``)
                        .setTimestamp()
                        .setFooter({ text: "South Side" });

                    if (imageUrl && imageUrl !== "لا توجد صورة") {
                        logEmbed.setImage(imageUrl);
                    }

                    await logChannel.send({ embeds: [logEmbed] });
                }

            } catch (error) {
                console.error('Error in robbery_completed event:', error);
            }
        });
    }
};
