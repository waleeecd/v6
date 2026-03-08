const Discord = require("discord.js");

const targetDate = new Date("2026-01-15T13:00:00Z"); // الساعة 4 عصراً السعودية
const channelId = "1430962087307382834"; 
const messageId = "1459991887497920562";

module.exports = {
    name: "send-515",
    run: async (client) => {
        const channel = await client.channels.fetch(channelId).catch(() => null);
        if (!channel) return console.log("لم أتمكن من إيجاد القناة.");

        let targetMessage = await channel.messages.fetch(messageId).catch(() => null);
        if (!targetMessage) return console.log("لم أتمكن من إيجاد الرسالة.");

        const updateCountdown = async () => {
            const now = new Date();
            let diff = targetDate - now;
            if (diff < 0) diff = 0;

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / (1000 * 60)) % 60);
            const seconds = Math.floor((diff / 1000) % 60);

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setTitle("**<:emoji_252:1366866609414869092> - South Side System**")
                .setDescription(
`**⏳ - مـوعـد الإفـتتــاح | يـوم الـخـمـيـس الــمقـبـل الـسـاعـة 4 عـصـراً**
**🕒 - الـعـد الـتـنـازلـي | ${days} أيام ${hours} ساعة ${minutes} دقيقة ${seconds} ثانية**`
                )
                .setImage("https://i.imgur.com/CiuZFiO.png");

            await targetMessage.edit({ content: "@everyone", embeds: [embed] }).catch(() => {});
            if (diff <= 0) clearInterval(interval);
        };

        await updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
    }
};
