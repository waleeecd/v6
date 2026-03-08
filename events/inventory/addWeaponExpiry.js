const Discord = require('discord.js')
    , userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { logs } = require("../../configs/info.json")
    , emojis = require("../../configs/emojis.json");


function getWeaponEmoji(itemName) {
    const lowerName = itemName.toLowerCase().replace(/[\s.]+/g, '_');
 
    const baseName = lowerName.replace(/_\d+$/, '');
    const emojiId = emojis[baseName];
    if (emojiId) {
        return `<:${baseName}:${emojiId}>`;
    }
    return "🔫";
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;
        if (!interaction.customId.startsWith('addWeaponExpiry|')) return;


        const parts = interaction.customId.split('|');
        const userId = parts[1];
        const characterNum = parts[2];
        const weaponName = parts[3];
        const amount = parseInt(parts[4]);
        const expiryDays = parseInt(interaction.values[0]);

        try {
          
            let userData = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            if (!userData) {
                return interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـوجـد بـيـانـات لـهـذا الـعـضـو!**`)],
                    components: []
                });
            }

            let characterData = userData.characters[Number(characterNum) - 1];
            if (!characterData) {
                return interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - الـشـخـصـيـة غـيـر مـوجـودة!**`)],
                    components: []
                });
            }

         
            let maxWeaponNum = 0;
            const weaponRegex = new RegExp(`^${weaponName}_(\\d+)$`);
            characterData.inv.forEach(item => {
                const match = item.item.match(weaponRegex);
                if (match) {
                    const num = parseInt(match[1]);
                    if (num > maxWeaponNum) maxWeaponNum = num;
                }
            });

           
            const addedWeapons = [];
            for (let i = 0; i < amount; i++) {
                maxWeaponNum++;
                const newWeaponName = `${weaponName}_${maxWeaponNum}`;

                const weaponItem = {
                    item: newWeaponName,
                    count: 1
                };

                if (expiryDays > 0) {
                    const expiryDate = new Date();
                    expiryDate.setDate(expiryDate.getDate() + expiryDays);
                    weaponItem.expiry = expiryDate.getTime();
                }

                characterData.inv.push(weaponItem);
                addedWeapons.push(newWeaponName);
            }

          
            await userBase.updateOne(
                { guild: interaction.guild.id, user: userId },
                { $set: { [`characters.${Number(characterNum) - 1}.inv`]: characterData.inv } }
            );

           
            let expiryText = expiryDays === 0 ? 'دائم' : `${expiryDays} يوم`;

            const weaponEmoji = getWeaponEmoji(weaponName);

            const embed = new Discord.EmbedBuilder()
                .setColor("#00ff00")
                .setDescription(`**✅ تـم إضـافـة الـسـلاح بـنـجـاح!

<:emoji_215:1366865818775851139> - الـعـضـو: <@${userId}>
<:emoji_226:1366866268610625558> - الـشـخـصـيـة: \`${characterNum}\`

${weaponEmoji} الأسـلـحـة الـمـضـافـة:
${addedWeapons.map(w => `${weaponEmoji} \`${w}\``).join('\n')}

⏰ الـمـدة: \`${expiryText}\`

━━━━━━━━━━━━━━━━━━━━**`);

            await interaction.update({ embeds: [embed], components: [] });

           
            const logChannel = interaction.guild.channels.cache.get(logs["inv"]);
            if (logChannel) {
                logChannel.send({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_211:1366863662563721347> - تـم إضـافـة سـلاح مـن قـبـل | ${interaction.user}

<:emoji_215:1366865818775851139> - الـعـضـو | <@${userId}>

${weaponEmoji} الأسـلـحـة | ${addedWeapons.join(', ')}

⏰ الـمـدة | ${expiryText}

South Side System .**`)]
                });
            }

        } catch (e) {
            console.error('Error adding weapon:', e);
            await interaction.update({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - حـدث خـطـأ، حـاول مـرة أخـرى**`)],
                components: []
            });
        }
    }
};
