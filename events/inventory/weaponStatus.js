const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , emojis = require("../../configs/emojis.json")
    , weapons = require("../../configs/weapons.json")
    , { itemName } = require("../../configs/functions")
    , { createCanvas, loadImage } = require('canvas');

const weaponBaseNames = [];
Object.keys(weapons).forEach(level => {
    weapons[level].forEach(w => {
        const baseName = w.name.toLowerCase().replace(/[\s.]+/g, '_');
        if (!weaponBaseNames.includes(baseName)) {
            weaponBaseNames.push(baseName);
        }
    });
});

function getTimeRemaining(expiryTime) {
    const now = Date.now();
    const remaining = expiryTime - now;

    if (remaining <= 0) return { text: 'منتهي الصلاحية', percentage: 0, expired: true };

    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

    const totalMs = 7 * 24 * 60 * 60 * 1000;
    const percentage = Math.min(100, Math.max(0, (remaining / totalMs) * 100));

    let text = '';
    if (days > 0) {
        text = `${days} يوم و ${hours} ساعة`;
    } else if (hours > 0) {
        text = `${hours} ساعة و ${minutes} دقيقة`;
    } else {
        text = `${minutes} دقيقة`;
    }

    return { text, percentage, expired: false };
}

function parseWeaponName(weaponItemName) {
    const match = weaponItemName.match(/^(.+)_(\d+)$/);
    if (match) {
        return { baseName: match[1], number: parseInt(match[2]) };
    }
    return null;
}

function isWeapon(weaponItemName) {
    const parsed = parseWeaponName(weaponItemName);
    if (!parsed) return false;

    return weaponBaseNames.some(baseName =>
        parsed.baseName.toLowerCase() === baseName.toLowerCase()
    );
}

function getWeaponEmoji(baseName) {
    const emojiId = emojis[baseName] || emojis[baseName.toLowerCase()];
    if (emojiId) {
        return `<:${baseName}:${emojiId}>`;
    }
    return '🔫';
}

function getWeaponImage(baseName) {
    for (const level in weapons) {
        const weapon = weapons[level].find(w =>
            w.name.toLowerCase().replace(/[\s.]+/g, '_') === baseName.toLowerCase()
        );
        if (weapon && weapon.image) {
            return weapon.image;
        }
    }
    return null;
}

async function createStatusBarImage(percentage, weaponName, timeText, weaponNumber) {
    const width = 800;
    const height = 400;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    const mainBg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
    mainBg.addColorStop(0, '#1a0a2e');
    mainBg.addColorStop(0.5, '#0d0515');
    mainBg.addColorStop(1, '#050208');
    ctx.fillStyle = mainBg;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 100; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const radius = Math.random() * 2;
        const opacity = Math.random() * 0.5;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(138, 43, 226, ${opacity})`;
        ctx.fill();
    }

    for (let i = 0; i < 5; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 100);
        gradient.addColorStop(0, 'rgba(138, 43, 226, 0.1)');
        gradient.addColorStop(1, 'rgba(138, 43, 226, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }

    const padding = 20;
    const borderRadius = 25;

    ctx.shadowColor = '#8a2be2';
    ctx.shadowBlur = 30;
    ctx.strokeStyle = '#8a2be2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(padding, padding, width - padding * 2, height - padding * 2, borderRadius);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const innerGlow = ctx.createLinearGradient(0, 0, width, 0);
    innerGlow.addColorStop(0, 'rgba(138, 43, 226, 0.3)');
    innerGlow.addColorStop(0.5, 'rgba(71, 2, 131, 0.1)');
    innerGlow.addColorStop(1, 'rgba(138, 43, 226, 0.3)');
    ctx.strokeStyle = innerGlow;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(padding + 10, padding + 10, width - padding * 2 - 20, height - padding * 2 - 20, borderRadius - 5);
    ctx.stroke();

    const titleGradient = ctx.createLinearGradient(0, 0, width, 0);
    titleGradient.addColorStop(0, '#9945FF');
    titleGradient.addColorStop(0.5, '#ffffff');
    titleGradient.addColorStop(1, '#9945FF');
    ctx.fillStyle = titleGradient;
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#8a2be2';
    ctx.shadowBlur = 15;
    ctx.fillText('WEAPON STATUS', width / 2, 60);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial';
    ctx.shadowColor = '#8a2be2';
    ctx.shadowBlur = 20;
    ctx.fillText(weaponName, width / 2, 105);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#8a2be2';
    ctx.font = 'bold 18px Arial';
    ctx.fillText(`#${weaponNumber}`, width / 2, 130);

    const circleX = 150;
    const circleY = 250;
    const circleRadius = 80;

    ctx.beginPath();
    ctx.arc(circleX, circleY, circleRadius + 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(138, 43, 226, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(circleX, circleY, circleRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 5, 20, 0.8)';
    ctx.fill();
    ctx.strokeStyle = '#470283';
    ctx.lineWidth = 3;
    ctx.stroke();

    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (percentage / 100) * Math.PI * 2;

    let progressColor;
    if (percentage >= 70) {
        progressColor = ctx.createLinearGradient(circleX - circleRadius, circleY, circleX + circleRadius, circleY);
        progressColor.addColorStop(0, '#00ff88');
        progressColor.addColorStop(1, '#00ffcc');
    } else if (percentage >= 40) {
        progressColor = ctx.createLinearGradient(circleX - circleRadius, circleY, circleX + circleRadius, circleY);
        progressColor.addColorStop(0, '#ffcc00');
        progressColor.addColorStop(1, '#ff9900');
    } else if (percentage >= 20) {
        progressColor = ctx.createLinearGradient(circleX - circleRadius, circleY, circleX + circleRadius, circleY);
        progressColor.addColorStop(0, '#ff6600');
        progressColor.addColorStop(1, '#ff3300');
    } else {
        progressColor = ctx.createLinearGradient(circleX - circleRadius, circleY, circleX + circleRadius, circleY);
        progressColor.addColorStop(0, '#ff0000');
        progressColor.addColorStop(1, '#cc0000');
    }

    ctx.beginPath();
    ctx.arc(circleX, circleY, circleRadius - 10, startAngle, endAngle);
    ctx.strokeStyle = progressColor;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.shadowColor = percentage >= 70 ? '#00ff88' : percentage >= 40 ? '#ffcc00' : percentage >= 20 ? '#ff6600' : '#ff0000';
    ctx.shadowBlur = 20;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineCap = 'butt';

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 5;
    ctx.fillText(`${Math.round(percentage)}%`, circleX, circleY);
    ctx.shadowBlur = 0;
    ctx.textBaseline = 'alphabetic';

    const infoX = 320;
    const infoY = 170;
    const infoWidth = 430;
    const infoHeight = 180;

    const infoBg = ctx.createLinearGradient(infoX, infoY, infoX, infoY + infoHeight);
    infoBg.addColorStop(0, 'rgba(20, 10, 40, 0.9)');
    infoBg.addColorStop(1, 'rgba(10, 5, 20, 0.9)');
    ctx.fillStyle = infoBg;
    ctx.beginPath();
    ctx.roundRect(infoX, infoY, infoWidth, infoHeight, 15);
    ctx.fill();

    ctx.strokeStyle = '#470283';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(infoX, infoY, infoWidth, infoHeight, 15);
    ctx.stroke();

    ctx.fillStyle = '#8a2be2';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('حـالـة الـسـلاح', infoX + infoWidth - 20, infoY + 35);
    ctx.textAlign = 'left';

    let statusText, statusColor;
    if (percentage >= 70) {
        statusText = 'ممتاز';
        statusColor = '#00ff88';
    } else if (percentage >= 40) {
        statusText = 'جيد';
        statusColor = '#ffcc00';
    } else if (percentage >= 20) {
        statusText = 'متوسط';
        statusColor = '#ff6600';
    } else {
        statusText = 'حرج';
        statusColor = '#ff0000';
    }

    ctx.fillStyle = statusColor;
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'right';
    ctx.shadowColor = statusColor;
    ctx.shadowBlur = 10;
    ctx.fillText(statusText, infoX + infoWidth - 20, infoY + 70);
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(138, 43, 226, 0.3)';
    ctx.fillRect(infoX + 20, infoY + 90, infoWidth - 40, 1);

    ctx.fillStyle = '#8a2be2';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'right';
    ctx.fillText('الـوقـت الـمـتـبـقـي', infoX + infoWidth - 20, infoY + 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'right';
    ctx.shadowColor = '#8a2be2';
    ctx.shadowBlur = 10;
    ctx.fillText(timeText, infoX + infoWidth - 20, infoY + 155);
    ctx.shadowBlur = 0;

    const cornerSize = 20;
    ctx.strokeStyle = '#8a2be2';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(padding, padding + cornerSize);
    ctx.lineTo(padding, padding);
    ctx.lineTo(padding + cornerSize, padding);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width - padding - cornerSize, padding);
    ctx.lineTo(width - padding, padding);
    ctx.lineTo(width - padding, padding + cornerSize);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padding, height - padding - cornerSize);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(padding + cornerSize, height - padding);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width - padding - cornerSize, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.lineTo(width - padding, height - padding - cornerSize);
    ctx.stroke();

    ctx.fillStyle = 'rgba(138, 43, 226, 0.5)';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SOUTH SIDE SYSTEM', width / 2, height - 35);

    return canvas.toBuffer('image/png');
}

function getStatusColor(percentage) {
    if (percentage >= 70) return "#00ff00";
    if (percentage >= 40) return "#ffff00";
    if (percentage >= 20) return "#ff8800";
    return "#ff0000";
}

function getStatusEmoji(percentage) {
    if (percentage >= 70) return "🟢";
    if (percentage >= 40) return "🟡";
    if (percentage >= 20) return "🟠";
    return "🔴";
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId === "weapon_status") {
            await interaction.deferReply({ ephemeral: true });

            try {
                let db = await guildBase.findOne({ guild: interaction.guild.id });
                if (!db) {
                    return interaction.editReply({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - الـسـيـرفـر غـيـر مـسـجـل!**`)]
                    });
                }

                let check = db.joins.find(j => j.user === interaction.user.id);
                if (!check) {
                    return interaction.editReply({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - يـجـب تـسـجـيـل دخـولـك أولاً!**`)]
                    });
                }

                let userDb = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                if (!userDb) {
                    return interaction.editReply({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - لا تـوجـد بـيـانـات لـحـسـابـك!**`)]
                    });
                }

                let characterData = userDb.characters[check.character];
                if (!characterData) {
                    return interaction.editReply({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - لـم يـتـم الـعـثـور عـلـى الـشـخـصـيـة!**`)]
                    });
                }

                const weaponsInInv = characterData.inv.filter(item => isWeapon(item.item));

                if (weaponsInInv.length === 0) {
                    return interaction.editReply({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك أي أسـلـحـة فـي حـقـيـبـتـك!**`)]
                    });
                }

                let expiredWeapons = [];
                for (const weapon of weaponsInInv) {
                    if (weapon.expiry) {
                        const timeData = getTimeRemaining(weapon.expiry);
                        if (timeData.expired) {
                            expiredWeapons.push(weapon.item);
                        }
                    }
                }

                if (expiredWeapons.length > 0) {
                    characterData.inv = characterData.inv.filter(item => !expiredWeapons.includes(item.item));
                    await userBase.updateOne(
                        { guild: interaction.guild.id, user: interaction.user.id },
                        { $set: { [`characters.${check.character}`]: characterData } }
                    );
                }

                const validWeapons = characterData.inv.filter(item => isWeapon(item.item));

                if (validWeapons.length === 0) {
                    return interaction.editReply({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - تـم حـذف جـمـيـع أسـلـحـتـك لانـتـهـاء صـلاحـيـتـهـا!**`)]
                    });
                }

                const weaponGroups = new Map();
                for (const weapon of validWeapons) {
                    const parsed = parseWeaponName(weapon.item);
                    if (parsed) {
                        if (!weaponGroups.has(parsed.baseName)) {
                            weaponGroups.set(parsed.baseName, []);
                        }
                        weaponGroups.get(parsed.baseName).push(weapon);
                    }
                }

                const typeOptions = [];
                for (const [baseName, weaponsList] of weaponGroups) {
                    const emojiId = emojis[baseName] || emojis[baseName.toLowerCase()];
                    typeOptions.push({
                        label: `${itemName(baseName)} (${weaponsList.length})`,
                        value: `weapon_type_${baseName}`,
                        description: `لديك ${weaponsList.length} من هذا السلاح`,
                        emoji: emojiId ? { id: emojiId } : undefined
                    });
                }

                let weaponsText = '';
                for (const [baseName, weaponsList] of weaponGroups) {
                    const emoji = getWeaponEmoji(baseName);
                    weaponsText += `${emoji} **${itemName(baseName)}** - \`${weaponsList.length}\`\n`;
                }

                const embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`🔫 حـالـة الأسـلـحـة`)
                    .setDescription(`**<:emoji_215:1366865818775851139> - الـشـخـصـيـة: \`${check.character + 1}\`
<:emoji_226:1366866268610625558> - عـدد الأسـلـحـة: \`${validWeapons.length}\`

${expiredWeapons.length > 0 ? `⚠️ تـم حـذف \`${expiredWeapons.length}\` سـلاح مـنـتـهـي\n\n` : ''}━━━━━━━━━━━━━━━━━━━━

${weaponsText}
━━━━━━━━━━━━━━━━━━━━

📋 اخـتـر نـوع الـسـلاح لـعـرض الـتـفـاصـيـل**`)
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setFooter({ text: 'South Side System' })
                    .setTimestamp();

                const row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId('weapon_status_type_select')
                        .setPlaceholder('🔫 اخـتـر نـوع الـسـلاح')
                        .addOptions(typeOptions.slice(0, 25))
                );

                await interaction.editReply({ embeds: [embed], components: [row] });

            } catch (e) {
                console.error('Error in weapon status:', e);
                await interaction.editReply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - حـدث خـطـأ، حـاول مـرة أخـرى**`)]
                });
            }
        }

        if (interaction.customId === "weapon_status_type_select") {
            const selected = interaction.values[0];
            const weaponType = selected.replace("weapon_type_", "");

            try {
                let db = await guildBase.findOne({ guild: interaction.guild.id });
                let check = db.joins.find(j => j.user === interaction.user.id);
                let userDb = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                let characterData = userDb.characters[check.character];

                const weaponsOfType = characterData.inv.filter(item => {
                    const parsed = parseWeaponName(item.item);
                    return parsed && parsed.baseName === weaponType;
                });

                const weaponEmoji = getWeaponEmoji(weaponType);
                const emojiId = emojis[weaponType] || emojis[weaponType.toLowerCase()];

                const usedValues = new Set();
                const weaponOptions = weaponsOfType.map((weapon, index) => {
                    const parsed = parseWeaponName(weapon.item);
                    const timeData = weapon.expiry ? getTimeRemaining(weapon.expiry) : { text: 'دائم', percentage: 100 };
                    const statusEmoji = getStatusEmoji(timeData.percentage);

                    let value = weapon.item;
                    if (usedValues.has(value)) {
                        value = `${weapon.item}_idx${index}`;
                    }
                    usedValues.add(value);

                    return {
                        label: `${itemName(weaponType)} #${parsed.number}`,
                        value: value,
                        description: `${statusEmoji} ${timeData.text}`,
                        emoji: emojiId ? { id: emojiId } : undefined
                    };
                });

                let weaponsListText = weaponsOfType.map(w => {
                    const parsed = parseWeaponName(w.item);
                    const timeData = w.expiry ? getTimeRemaining(w.expiry) : { text: 'دائم', percentage: 100 };
                    const statusEmoji = getStatusEmoji(timeData.percentage);
                    return `${weaponEmoji} **#${parsed.number}** - ${statusEmoji} ${timeData.text}`;
                }).join('\n');

                const embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`${weaponEmoji} أسـلـحـة ${itemName(weaponType)}`)
                    .setDescription(`**━━━━━━━━━━━━━━━━━━━━

<:emoji_226:1366866268610625558> الـعـدد: \`${weaponsOfType.length}\`

━━━━━━━━━━━━━━━━━━━━

${weaponsListText}

━━━━━━━━━━━━━━━━━━━━

📋 اخـتـر الـسـلاح لـعـرض تـفـاصـيـلـه**`)
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setFooter({ text: 'South Side System' })
                    .setTimestamp();

                const selectRow = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId('weapon_status_select')
                        .setPlaceholder(`🔫 اخـتـر ${itemName(weaponType)}`)
                        .addOptions(weaponOptions)
                );

                const backRow = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId('weapon_status_back_main')
                        .setLabel('رجـوع')
                        .setStyle(Discord.ButtonStyle.Secondary)
                        .setEmoji('◀️')
                );

                await interaction.update({ embeds: [embed], components: [selectRow, backRow] });

            } catch (e) {
                console.error('Error selecting weapon type:', e);
            }
        }

        if (interaction.customId === "weapon_status_select") {
            let selectedWeapon = interaction.values[0];
            selectedWeapon = selectedWeapon.replace(/_idx\d+$/, '');

            try {
                let db = await guildBase.findOne({ guild: interaction.guild.id });
                let check = db.joins.find(j => j.user === interaction.user.id);
                let userDb = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                let characterData = userDb.characters[check.character];

                const weapon = characterData.inv.find(i => i.item === selectedWeapon);
                if (!weapon) {
                    return interaction.update({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_285:1366866941947674794> - الـسـلاح غـيـر مـوجـود!**`)],
                        components: []
                    });
                }

                const parsed = parseWeaponName(weapon.item);
                const displayName = itemName(parsed.baseName);
                const emoji = getWeaponEmoji(parsed.baseName);

                let timeData;
                if (weapon.expiry) {
                    timeData = getTimeRemaining(weapon.expiry);
                } else {
                    timeData = { text: 'دائم (بدون انتهاء)', percentage: 100 };
                }

                const statusColor = getStatusColor(timeData.percentage);
                const statusEmoji = getStatusEmoji(timeData.percentage);

                const statusBarBuffer = await createStatusBarImage(
                    timeData.percentage,
                    displayName,
                    timeData.text,
                    parsed.number
                );
                const attachment = new Discord.AttachmentBuilder(statusBarBuffer, { name: 'status.png' });

                const embed = new Discord.EmbedBuilder()
                    .setColor(statusColor)
                    .setTitle(`${emoji} ${displayName} #${parsed.number}`)
                    .setDescription(`**━━━━━━━━━━━━━━━━━━━━

${statusEmoji} حـالـة الـسـلاح: \`${Math.round(timeData.percentage)}%\`

⏰ الـوقـت الـمـتـبـقـي: \`${timeData.text}\`

━━━━━━━━━━━━━━━━━━━━

<:emoji_215:1366865818775851139> الـشـخـصـيـة: \`${check.character + 1}\`
🔢 رقـم الـسـلاح: \`#${parsed.number}\`
${emoji} نـوع الـسـلاح: \`${displayName}\`

━━━━━━━━━━━━━━━━━━━━**`)
                    .setImage('attachment://status.png')
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setFooter({ text: 'South Side • Weapon System' })
                    .setTimestamp();

                const row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`weapon_status_back_type_${parsed.baseName}`)
                        .setLabel('رجـوع')
                        .setStyle(Discord.ButtonStyle.Secondary)
                        .setEmoji('◀️')
                );

                await interaction.update({ embeds: [embed], components: [row], files: [attachment] });

            } catch (e) {
                console.error('Error showing weapon details:', e);
            }
        }

        if (interaction.customId === "weapon_status_back_main") {
            try {
                let db = await guildBase.findOne({ guild: interaction.guild.id });
                let check = db.joins.find(j => j.user === interaction.user.id);
                let userDb = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                let characterData = userDb.characters[check.character];

                const validWeapons = characterData.inv.filter(item => isWeapon(item.item));

                const weaponGroups = new Map();
                for (const weapon of validWeapons) {
                    const parsed = parseWeaponName(weapon.item);
                    if (parsed) {
                        if (!weaponGroups.has(parsed.baseName)) {
                            weaponGroups.set(parsed.baseName, []);
                        }
                        weaponGroups.get(parsed.baseName).push(weapon);
                    }
                }

                const typeOptions = [];
                for (const [baseName, weaponsList] of weaponGroups) {
                    const emojiId = emojis[baseName] || emojis[baseName.toLowerCase()];
                    typeOptions.push({
                        label: `${itemName(baseName)} (${weaponsList.length})`,
                        value: `weapon_type_${baseName}`,
                        description: `لديك ${weaponsList.length} من هذا السلاح`,
                        emoji: emojiId ? { id: emojiId } : undefined
                    });
                }

                let weaponsText = '';
                for (const [baseName, weaponsList] of weaponGroups) {
                    const emoji = getWeaponEmoji(baseName);
                    weaponsText += `${emoji} **${itemName(baseName)}** - \`${weaponsList.length}\`\n`;
                }

                const embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`🔫 حـالـة الأسـلـحـة`)
                    .setDescription(`**<:emoji_215:1366865818775851139> - الـشـخـصـيـة: \`${check.character + 1}\`
<:emoji_226:1366866268610625558> - عـدد الأسـلـحـة: \`${validWeapons.length}\`

━━━━━━━━━━━━━━━━━━━━

${weaponsText}
━━━━━━━━━━━━━━━━━━━━

📋 اخـتـر نـوع الـسـلاح لـعـرض الـتـفـاصـيـل**`)
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setFooter({ text: 'South Side System' })
                    .setTimestamp();

                const row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId('weapon_status_type_select')
                        .setPlaceholder('🔫 اخـتـر نـوع الـسـلاح')
                        .addOptions(typeOptions.slice(0, 25))
                );

                await interaction.update({ embeds: [embed], components: [row] });

            } catch (e) {
                console.error('Error going back to main:', e);
            }
        }

        if (interaction.customId.startsWith("weapon_status_back_type_")) {
            const weaponType = interaction.customId.replace("weapon_status_back_type_", "");

            try {
                let db = await guildBase.findOne({ guild: interaction.guild.id });
                let check = db.joins.find(j => j.user === interaction.user.id);
                let userDb = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                let characterData = userDb.characters[check.character];

                const weaponsOfType = characterData.inv.filter(item => {
                    const parsed = parseWeaponName(item.item);
                    return parsed && parsed.baseName === weaponType;
                });

                const weaponEmoji = getWeaponEmoji(weaponType);
                const emojiId = emojis[weaponType] || emojis[weaponType.toLowerCase()];

                const usedValues = new Set();
                const weaponOptions = weaponsOfType.map((weapon, index) => {
                    const parsed = parseWeaponName(weapon.item);
                    const timeData = weapon.expiry ? getTimeRemaining(weapon.expiry) : { text: 'دائم', percentage: 100 };
                    const statusEmoji = getStatusEmoji(timeData.percentage);

                    let value = weapon.item;
                    if (usedValues.has(value)) {
                        value = `${weapon.item}_idx${index}`;
                    }
                    usedValues.add(value);

                    return {
                        label: `${itemName(weaponType)} #${parsed.number}`,
                        value: value,
                        description: `${statusEmoji} ${timeData.text}`,
                        emoji: emojiId ? { id: emojiId } : undefined
                    };
                });

                let weaponsListText = weaponsOfType.map(w => {
                    const parsed = parseWeaponName(w.item);
                    const timeData = w.expiry ? getTimeRemaining(w.expiry) : { text: 'دائم', percentage: 100 };
                    const statusEmoji = getStatusEmoji(timeData.percentage);
                    return `${weaponEmoji} **#${parsed.number}** - ${statusEmoji} ${timeData.text}`;
                }).join('\n');

                const embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`${weaponEmoji} أسـلـحـة ${itemName(weaponType)}`)
                    .setDescription(`**━━━━━━━━━━━━━━━━━━━━

<:emoji_226:1366866268610625558> الـعـدد: \`${weaponsOfType.length}\`

━━━━━━━━━━━━━━━━━━━━

${weaponsListText}

━━━━━━━━━━━━━━━━━━━━

📋 اخـتـر الـسـلاح لـعـرض تـفـاصـيـلـه**`)
                    .setThumbnail(interaction.user.displayAvatarURL())
                    .setFooter({ text: 'South Side System' })
                    .setTimestamp();

                const selectRow = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId('weapon_status_select')
                        .setPlaceholder(`🔫 اخـتـر ${itemName(weaponType)}`)
                        .addOptions(weaponOptions)
                );

                const backRow = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId('weapon_status_back_main')
                        .setLabel('رجـوع')
                        .setStyle(Discord.ButtonStyle.Secondary)
                        .setEmoji('◀️')
                );

                await interaction.update({ embeds: [embed], components: [selectRow, backRow] });

            } catch (e) {
                console.error('Error going back to type:', e);
            }
        }
    }
};
