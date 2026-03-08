const Discord = require("discord.js");
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

const ALLOWED_CHANNEL = ""; 

module.exports = {
    name: `تلويت`,
    run: async (client, message, args) => {

        if (ALLOWED_CHANNEL && message.channel.id !== ALLOWED_CHANNEL) {
            return message.reply({ content: `**هذا الأمر يعمل فقط في <#${ALLOWED_CHANNEL}>**` }).then(msg => setTimeout(() => msg.delete().catch(()=>{}), 5000));
        }

        const target = message.mentions.users.first();

        if (!target) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - يـجـب عـلـيـك مـنـشـن الـشـخـص!**\n\n**الاسـتـخـدام:** \`تلويت @user\``)]
            });
        }

        if (target.id === message.author.id) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا يـمـكـنـك تـلـويـت نـفـسـك!**`)]
            });
        }

        if (target.bot) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا يـمـكـنـك تـلـويـت بـوت!**`)]
            });
        }

        const guildData = await guildBase.findOne({ guild: message.guild.id });
        const senderCheck = guildData?.joins?.find(u => u.user === message.author.id);

        if (!senderCheck) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**يـجـب عـلـيـك تـسـجـيـل الـدخـول بـشـخـصـيـة أولاً**`)]
            });
        }

        const targetCheck = guildData?.joins?.find(u => u.user === target.id);

        if (!targetCheck) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**${target} لـيـس مـسـجـل دخـول بـشـخـصـيـة!**`)]
            });
        }

        
        try {
            const requestEmbed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setTitle("<:emoji_252:1366866609414869092> طـلـب تـلـويـت")
                .setDescription(`**${message.author} يـريـد تـلـويـتـك!**

**هـل تـوافـق عـلـى الـتـلـويـت؟**

⚠️ **تـنـبـيـه:** إذا وافـقـت سـيـتـمـكـن مـن أخـذ أغـراض مـن حـقـيـبـتـك`)
                .setTimestamp()
                .setFooter({ text: "South Side" });

            const buttons = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`talweet_accept_${message.author.id}_${target.id}`)
                    .setLabel('قبول')
                    .setStyle(Discord.ButtonStyle.Success),
                new Discord.ButtonBuilder()
                    .setCustomId(`talweet_reject_${message.author.id}_${target.id}`)
                    .setLabel('رفض')
                    .setStyle(Discord.ButtonStyle.Danger)
            );

           
            await target.send({
                embeds: [requestEmbed],
                components: [buttons]
            });

            const replyMsg = await message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_252:1366866609414869092> تـم إرسـال طـلـب الـتـلـويـت لـ ${target}!**\n\n**⏳ بـانـتـظـار الـرد...**`)]
            });

            if (!client.activeTalweet) client.activeTalweet = new Map();
            client.activeTalweet.set(`${message.author.id}_${target.id}`, {
                senderId: message.author.id,
                targetId: target.id,
                senderCharacter: senderCheck.character,
                targetCharacter: targetCheck.character,
                channelId: message.channel.id,
                guildId: message.guild.id,
                takenItems: [],
                replyMsgId: replyMsg.id
            });

            setTimeout(async () => {
                if (client.activeTalweet.has(`${message.author.id}_${target.id}`)) {
                    const data = client.activeTalweet.get(`${message.author.id}_${target.id}`);
                    if (!data.accepted) {
                        client.activeTalweet.delete(`${message.author.id}_${target.id}`);
                        try {
                            await target.send({
                                embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**⏰ انـتـهـى وقـت طـلـب الـتـلـويـت مـن ${message.author}!**`)]
                            });
                        } catch (e) { }
                    }
                }
            }, 120000);

        } catch (e) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا يـمـكـن إرسـال رسـالـة خـاصـة لـ ${target}!**\n**تـأكـد أن الـخـاص مـفـتـوح**`)]
            });
        }
    }
};
