const { EmbedBuilder } = require('discord.js');
const userBase = require('../Database/userBase');
const guildBase = require('../Database/guildBase');

const suspensionLogChannelId = '1365464948356157512'; // Replace with your actual log channel ID
const embedColor = '#470283'; // Red for suspension

async function checkViolations(client) {
    try {
        const users = await userBase.find({});
        if (!users) return;

        for (const user of users) {
            if (!user.characters || user.characters.length === 0) continue;

            for (let i = 0; i < user.characters.length; i++) {
                const character = user.characters[i];

                if (character.violations && character.violations.length > 0 && !character.servicesSuspended) {
                    // Found unpaid violations and services are not suspended yet
                    user.characters[i].servicesSuspended = true;
                    
                    const guild = client.guilds.cache.get(user.guild);
                    if (!guild) continue;

                    const member = await guild.members.fetch(user.user).catch(() => null);
                    if (!member) continue; // User is not in the server

                    // Send DM to user
                    const dmEmbed = new EmbedBuilder()
                        .setColor(embedColor)
                        .setTitle('إيقاف خدمات')
                        .setDescription(
‎                            `**تم إيقاف خدماتك مؤقتًا على شخصية رقم ${i + 1}**\n\n` +
‎                            `**السبب:** وجود مخالفات غير مدفوعة.\n` +
‎                            `**الإجراء:** تم منعك من استخدام الخدمات البنكية (سحب، إيداع، تحويل).\n\n` +
‎                            `**ملاحظة:** يرجى تسديد المخالفات المستحقة عليك لرفع الإيقاف.`
                        )
                        .setTimestamp();

                    await member.send({ embeds: [dmEmbed] }).catch(err => console.log(`Failed to send DM to ${member.user.tag}: ${err}`));

                    // Send log message
                    const logChannel = guild.channels.cache.get(suspensionLogChannelId);
                    if (logChannel) {
                        const logEmbed = new EmbedBuilder()
                            .setColor(embedColor)
                            .setTitle('لوق إيقاف خدمات')
                            .addFields(
                                { name: 'العضو', value: `${member}` },
                                { name: 'رقم الشخصية', value: `${i + 1}` },
                                { name: 'السبب', value: 'وجود مخالفات غير مدفوعة' }
                            )
                            .setTimestamp();
                        await logChannel.send({ embeds: [logEmbed] });
                    }
                }
            }
            await user.save();
        }
    } catch (error) {
        console.error('Error in checkViolations task:', error);
    }
}

module.exports = (client) => {
    console.log('Violation check task started. Will run every 5 minutes.');
    setInterval(() => {
        checkViolations(client);
    }, 300000); // 300000 ms = 5 minutes
};
