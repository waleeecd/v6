const fs = require('fs');
const path = require('path');

function generateTranscript(channel, messages, ticketInfo) {
    const messagesHtml = messages.map(msg => {
        const time = new Date(msg.createdTimestamp).toLocaleString('ar-SA', {
            timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit'
        });
        const avatar = msg.author.displayAvatarURL({ extension: 'png', size: 128 });
        const roleColor = msg.member?.displayHexColor || '#ffffff';
        const isBot = msg.author.bot;

        const attachmentsHtml = msg.attachments.size > 0
            ? msg.attachments.map(a => {
                if (a.contentType?.startsWith('image/')) {
                    return `<div class="attachment"><img src="${a.url}" alt="image" loading="lazy"></div>`;
                }
                return `<div class="attachment file"><a href="${a.url}" target="_blank">📎 ${a.name}</a></div>`;
            }).join('')
            : '';

        const embedsHtml = msg.embeds.length > 0
            ? msg.embeds.map(e => {
                const color = e.hexColor || '#470283';
                return `<div class="msg-embed" style="border-left-color: ${color}">
                    ${e.author ? `<div class="embed-author">${e.author.name}</div>` : ''}
                    ${e.title ? `<div class="embed-title">${e.title}</div>` : ''}
                    ${e.description ? `<div class="embed-desc">${e.description}</div>` : ''}
                    ${e.fields.length > 0 ? `<div class="embed-fields">${e.fields.map(f =>
                        `<div class="embed-field ${f.inline ? 'inline' : ''}"><div class="field-name">${f.name}</div><div class="field-value">${f.value}</div></div>`
                    ).join('')}</div>` : ''}
                </div>`;
            }).join('')
            : '';

        return `<div class="message">
            <img class="avatar" src="${avatar}" alt="">
            <div class="content">
                <div class="header">
                    <span class="username" style="color: ${roleColor}">${msg.author.displayName || msg.author.username}</span>
                    ${isBot ? '<span class="bot-tag">BOT</span>' : ''}
                    <span class="timestamp">${time}</span>
                </div>
                <div class="text">${formatContent(msg.content)}</div>
                ${embedsHtml}
                ${attachmentsHtml}
            </div>
        </div>`;
    }).join('\n');

    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${channel.name} | Transcript</title>
<style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
        background: #1a1025; font-family: 'Tajawal', sans-serif; color: #dcddde;
        min-height: 100vh;
    }
    .hero {
        background: linear-gradient(135deg, #470283 0%, #2d0554 50%, #1a1025 100%);
        padding: 40px 20px; text-align: center; position: relative; overflow: hidden;
        border-bottom: 2px solid #6b2fa0;
    }
    .hero::before {
        content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0;
        background: radial-gradient(circle at 30% 50%, rgba(107,47,160,0.3) 0%, transparent 60%);
    }
    .hero h1 { font-size: 28px; color: #fff; margin-bottom: 8px; position: relative; }
    .hero .subtitle { color: #b48adb; font-size: 14px; position: relative; }
    .info-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 12px; max-width: 900px; margin: 20px auto; padding: 0 20px; position: relative;
    }
    .info-card {
        background: rgba(47, 5, 84, 0.5); border: 1px solid #6b2fa055; border-radius: 12px;
        padding: 16px; text-align: center; backdrop-filter: blur(10px);
        transition: transform 0.2s, border-color 0.2s;
    }
    .info-card:hover { transform: translateY(-2px); border-color: #9b59b6; }
    .info-card .label { color: #9b8ab5; font-size: 12px; margin-bottom: 6px; }
    .info-card .value { color: #e8d5f5; font-size: 15px; font-weight: 700; }
    .messages-container {
        max-width: 900px; margin: 20px auto; padding: 0 20px 40px;
    }
    .msg-count {
        text-align: center; color: #7a6895; font-size: 13px; margin-bottom: 16px;
        padding: 10px; background: rgba(47,5,84,0.3); border-radius: 8px;
    }
    .message {
        display: flex; gap: 14px; padding: 12px 16px; border-radius: 8px;
        transition: background 0.15s; direction: ltr; text-align: left;
    }
    .message:hover { background: rgba(47, 5, 84, 0.3); }
    .avatar { width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0; object-fit: cover; }
    .content { flex: 1; min-width: 0; }
    .header { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap; }
    .username { font-weight: 700; font-size: 15px; }
    .bot-tag {
        background: #5865f2; color: #fff; font-size: 10px; padding: 1px 6px;
        border-radius: 3px; font-weight: 700;
    }
    .timestamp { color: #72767d; font-size: 12px; }
    .text { color: #dcddde; font-size: 14px; line-height: 1.6; word-wrap: break-word; white-space: pre-wrap; }
    .text .mention { color: #c9a0f0; background: rgba(201,160,240,0.1); padding: 0 3px; border-radius: 3px; }
    .text .emoji { width: 22px; height: 22px; vertical-align: middle; }
    .attachment { margin-top: 8px; }
    .attachment img { max-width: 400px; max-height: 300px; border-radius: 8px; cursor: pointer; }
    .attachment.file a { color: #9b8ab5; text-decoration: none; padding: 8px 14px; background: rgba(47,5,84,0.4); border-radius: 6px; display: inline-block; }
    .attachment.file a:hover { background: rgba(47,5,84,0.7); }
    .msg-embed {
        margin-top: 8px; background: rgba(47,5,84,0.35); border-radius: 4px;
        padding: 12px; border-left: 4px solid #470283; max-width: 520px;
    }
    .embed-author { font-size: 13px; color: #b48adb; margin-bottom: 4px; }
    .embed-title { font-size: 15px; font-weight: 700; color: #e8d5f5; margin-bottom: 4px; }
    .embed-desc { font-size: 14px; color: #dcddde; line-height: 1.5; }
    .embed-fields { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
    .embed-field { min-width: 100%; }
    .embed-field.inline { min-width: 0; flex: 1; }
    .field-name { font-size: 13px; font-weight: 700; color: #b48adb; }
    .field-value { font-size: 14px; color: #dcddde; }
    .footer-bar {
        text-align: center; padding: 20px; color: #4a3a5e; font-size: 12px;
        border-top: 1px solid #2d0554;
    }
    @media (max-width: 600px) {
        .hero h1 { font-size: 20px; }
        .info-grid { grid-template-columns: 1fr 1fr; }
        .attachment img { max-width: 100%; }
    }
</style>
</head>
<body>
<div class="hero">
    <h1>📋 ${channel.name}</h1>
    <div class="subtitle">Ticket Transcript — South Side System</div>
</div>
<div class="info-grid">
    <div class="info-card">
        <div class="label">العضو</div>
        <div class="value">${ticketInfo.user}</div>
    </div>
    <div class="info-card">
        <div class="label">الإداري المستلم</div>
        <div class="value">${ticketInfo.claimedOwner}</div>
    </div>
    <div class="info-card">
        <div class="label">أُغلقت بواسطة</div>
        <div class="value">${ticketInfo.closedBy}</div>
    </div>
    <div class="info-card">
        <div class="label">تاريخ الإغلاق</div>
        <div class="value">${new Date().toLocaleString('ar-SA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</div>
    </div>
</div>
<div class="messages-container">
    <div class="msg-count">إجمالي الرسائل: ${messages.length}</div>
    ${messagesHtml}
</div>
<div class="footer-bar">South Side System — Transcript</div>
</body>
</html>`;

    const id = `${channel.name}-${Date.now()}`;
    const transcriptsDir = path.join(__dirname, '..', 'transcripts');
    if (!fs.existsSync(transcriptsDir)) fs.mkdirSync(transcriptsDir, { recursive: true });
    const filePath = path.join(transcriptsDir, `${id}.html`);
    fs.writeFileSync(filePath, html, 'utf-8');
    return id;
}

function formatContent(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/<@!?(\d+)>/g, '<span class="mention">@user</span>')
        .replace(/<@&(\d+)>/g, '<span class="mention">@role</span>')
        .replace(/<#(\d+)>/g, '<span class="mention">#channel</span>')
        .replace(/<a?:(\w+):(\d+)>/g, '<img class="emoji" src="https://cdn.discordapp.com/emojis/$2.webp" alt="$1">')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/~~(.+?)~~/g, '<del>$1</del>')
        .replace(/`(.+?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
}

module.exports = { generateTranscript };
