const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "ready",
    run: async (client) => {

        const channelId = "1442950392299393159"; // روم الإعلانات
        const roleId = "1365464280270372946";   // الرتبة التي سيتم منشنها

        // 🆕 رابط الصورة
        const imageURL = "https://cdn.discordapp.com/attachments/1365464948356157512/1442953418586062910/IMG_9182.png?ex=6927f757&is=6926a5d7&hm=b082da8d6b0b7fc0a0caeeed1a02dc27726dce3feab4d909537a0acd86d3d15a";

        const messageText = `**<:emoji_252:1366866546793779352> - إعـلانـات الـتـفـعـيـل**

**<:SouthHS:1369757461065498675> - الـتـفـعـيـل مـتـاح <:South907:1369750926465699952> 

<:SouthHS:1369757461065498675> - لـلـتـفـعـيـل أذهـب لـروم <#1369607534662647880> 

<:SouthHS:1369757461065498675> - مـن ثـم أنـقـر عـلـى الـزر وقـم بـكـتـابـة أيـديـك وسـيـتـم تـفـعـيـلـك

نـتـمـنـى لـكـم أوقـات سـعـيـدة فـي سـاوث سـايـد <:South_Side:1369372298959654924> **`;

        // 🖼️ الإيمبد مع الصورة
        const adEmbed = new EmbedBuilder()
            .setDescription(messageText)
            .setImage(imageURL)
            .setColor("#470283");

        // تشغيل كل ساعة
        setInterval(async () => {
            try {
                const channel = client.channels.cache.get(channelId);
                if (!channel) return console.log("Channel Not Found");

                await channel.send({
                    content: `|| <@&${roleId}> ||`, // المنشن خارج الإيمبد
                    embeds: [adEmbed]
                });

                console.log("Activation message sent.");

            } catch (err) {
                console.error("Error sending scheduled activation message:", err);
            }
        }, 60 * 60 * 1000); // كل ساعة (3600000 ms)

        console.log("✓ نظام الإعلانات التلقائي للتفعيل يعمل الآن.");
    }
};
