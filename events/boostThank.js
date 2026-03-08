const Discord = require("discord.js")
const { createCanvas, loadImage } = require('canvas')

async function createBoostImage(member) {
    const width = 900;
    const height = 500;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    const mainBg = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
    mainBg.addColorStop(0, '#2d1f3d');
    mainBg.addColorStop(0.4, '#1a0f2e');
    mainBg.addColorStop(1, '#0a0512');
    ctx.fillStyle = mainBg;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 150; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const radius = Math.random() * 2.5;
        const opacity = Math.random() * 0.6;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 0, 255, ${opacity})`;
        ctx.fill();
    }

    for (let i = 0; i < 8; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 150);
        gradient.addColorStop(0, 'rgba(255, 0, 255, 0.15)');
        gradient.addColorStop(0.5, 'rgba(138, 43, 226, 0.08)');
        gradient.addColorStop(1, 'rgba(255, 0, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }

    const padding = 25;
    const borderRadius = 30;

    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 40;
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(padding, padding, width - padding * 2, height - padding * 2, borderRadius);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const innerGlow = ctx.createLinearGradient(0, 0, width, 0);
    innerGlow.addColorStop(0, 'rgba(255, 0, 255, 0.4)');
    innerGlow.addColorStop(0.5, 'rgba(138, 43, 226, 0.2)');
    innerGlow.addColorStop(1, 'rgba(255, 0, 255, 0.4)');
    ctx.strokeStyle = innerGlow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(padding + 12, padding + 12, width - padding * 2 - 24, height - padding * 2 - 24, borderRadius - 8);
    ctx.stroke();

    const boostGradient = ctx.createLinearGradient(0, 60, width, 60);
    boostGradient.addColorStop(0, '#ff00ff');
    boostGradient.addColorStop(0.3, '#ff77ff');
    boostGradient.addColorStop(0.5, '#ffffff');
    boostGradient.addColorStop(0.7, '#ff77ff');
    boostGradient.addColorStop(1, '#ff00ff');
    ctx.fillStyle = boostGradient;
    ctx.font = 'bold 50px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 30;
    ctx.fillText('SERVER BOOST', width / 2, 90);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ff77ff';
    ctx.font = 'bold 28px Arial';
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 15;
    ctx.fillText('شـكـراً عـلـى الـدعـم', width / 2, 135);
    ctx.shadowBlur = 0;

    const avatarX = width / 2;
    const avatarY = 250;
    const avatarRadius = 70;

    for (let i = 3; i >= 0; i--) {
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarRadius + 15 + (i * 8), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 0, 255, ${0.15 - (i * 0.03)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarRadius + 8, 0, Math.PI * 2);
    const ringGradient = ctx.createLinearGradient(avatarX - avatarRadius, avatarY, avatarX + avatarRadius, avatarY);
    ringGradient.addColorStop(0, '#ff00ff');
    ringGradient.addColorStop(0.5, '#ff77ff');
    ringGradient.addColorStop(1, '#ff00ff');
    ctx.strokeStyle = ringGradient;
    ctx.lineWidth = 5;
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 20;
    ctx.stroke();
    ctx.shadowBlur = 0;

    try {
        const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'png', size: 256 }));
        ctx.save();
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(avatar, avatarX - avatarRadius, avatarY - avatarRadius, avatarRadius * 2, avatarRadius * 2);
        ctx.restore();
    } catch (err) {
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#ff00ff';
        ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 15;
    ctx.fillText(member.user.username, width / 2, 355);
    ctx.shadowBlur = 0;

    const msgBoxX = 150;
    const msgBoxY = 385;
    const msgBoxWidth = width - 300;
    const msgBoxHeight = 70;

    const msgBg = ctx.createLinearGradient(msgBoxX, msgBoxY, msgBoxX, msgBoxY + msgBoxHeight);
    msgBg.addColorStop(0, 'rgba(255, 0, 255, 0.2)');
    msgBg.addColorStop(1, 'rgba(138, 43, 226, 0.1)');
    ctx.fillStyle = msgBg;
    ctx.beginPath();
    ctx.roundRect(msgBoxX, msgBoxY, msgBoxWidth, msgBoxHeight, 15);
    ctx.fill();

    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(msgBoxX, msgBoxY, msgBoxWidth, msgBoxHeight, 15);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('نـقـدر دعـمـك ونـتـمـنـى لـك تـجـربـة مـمـيـزة', width / 2, msgBoxY + 42);

    const cornerSize = 25;
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 4;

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

    ctx.fillStyle = 'rgba(255, 0, 255, 0.6)';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SOUTH SIDE', width / 2, height - 45);

    return canvas.toBuffer('image/png');
}

module.exports = {
    name: "guildMemberUpdate",
    run: async (oldMember, newMember, client) => {
        const boostChannelId = "1365466290973835274";

        const wasBoosting = oldMember.premiumSince;
        const isBoosting = newMember.premiumSince;

        if (!wasBoosting && isBoosting) {
            const boostChannel = newMember.guild.channels.cache.get(boostChannelId);

            const boostImage = await createBoostImage(newMember);
            const attachment = new Discord.AttachmentBuilder(boostImage, { name: 'boost.png' });

            const channelEmbed = new Discord.EmbedBuilder()
                .setColor("#ff00ff")
                .setImage('attachment://boost.png')
                .setTimestamp();

            if (boostChannel) {
                boostChannel.send({ content: `@everyone`, embeds: [channelEmbed], files: [attachment] });
            }

            const dmEmbed = new Discord.EmbedBuilder()
                .setColor("#ff00ff")
                .setTitle("شـكـراً عـلـى الـدعـم")
                .setDescription(`**━━━━━━━━━━━━━━━━━━━━

شـكـراً لـك عـلـى دعـمـك لـسـيـرفـر **${newMember.guild.name}**

نـقـدر دعـمـك الـكـبـيـر ونـتـمـنـى لـك تـجـربـة مـمـيـزة مـعـنـا

━━━━━━━━━━━━━━━━━━━━**`)
                .setThumbnail(newMember.guild.iconURL({ dynamic: true, size: 512 }))
                .setTimestamp();

            try {
                await newMember.send({ embeds: [dmEmbed] });
            } catch (err) {
                console.log(`Could not send DM to ${newMember.user.tag}`);
            }
        }
    }
};
