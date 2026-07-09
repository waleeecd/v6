const express = require('express');
const path = require('path');
const session = require('express-session');
const app = express();

// Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'south-side-secret-key-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));
app.use(express.json());

// Dashboard Routes
const authRoutes = require('./dashboard/routes/auth');
const apiRoutes = require('./dashboard/routes/api');
const { requireLogin, requireAdmin, requireOwner } = require('./dashboard/middleware/auth');

app.use('/auth', authRoutes);
app.use('/api', apiRoutes);

// Main Website (decl-main)
app.use('/', express.static(path.join(__dirname, 'decl-main131')));
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'decl-main131', 'index.html'));
});

// هاتف العضو — يدخل ويطلع هويته على طول
app.get('/phone', requireLogin, (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard', 'pages', 'phone.html'));
});
// رابط مخصص لكل شخصية (1 - 4)
app.get('/phone/:char([1-4])', requireLogin, (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard', 'pages', 'phone.html'));
});

// Dashboard Pages
app.get('/admin', requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard', 'pages', 'admin.html'));
});
app.get('/admin/owner', requireOwner, (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard', 'pages', 'owner.html'));
});
app.get('/admin/lookup', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard', 'pages', 'lookup.html'));
});
app.get('/player/lookup', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard', 'pages', 'player-lookup.html'));
});

// Transcript
app.get('/transcript/:id', (req, res) => {
    const filePath = path.join(__dirname, 'transcripts', `${req.params.id}.html`);
    res.sendFile(filePath, (err) => {
        if (err) res.status(404).send('Transcript not found.');
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Web server running on port ${PORT}`));
console.clear();

require("events").setMaxListeners(10000);

const Database = require('mongoose')
Database.set('strictQuery', true)

const Discord = require("discord.js");
const client = new Discord.Client({
    intents: 131071,
    partials: [
        Discord.Partials.GuildScheduledEvent,
        Discord.Partials.Reaction,
        Discord.Partials.Message,
        Discord.Partials.User,
        Discord.Partials.Channel,
        Discord.Partials.GuildMember
    ]
})

// ⚠️ غيّر التوكن هنا ولا تستخدم القديم
client.login("YOUR_BOT_TOKEN_HERE")

Database.connect("mongodb+srv://ibrahimwaleed265_db_user:waleed@cluster0.stpaq6i.mongodb.net/")
    .then(() => console.log('Database Connected'))
    .catch((err) => console.log(err))

client.messageCommands = new Discord.Collection()
client.slashCommands = new Discord.Collection()

const { loadImage } = require('canvas');
(async () => {
    client.characterImage = await loadImage('https://cdn.discordapp.com/attachments/1365464948356157512/1405356865751093339/IMG_6124.png');
    client.en3ashHospital = await loadImage('https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg');
    client.invBackground = await loadImage("https://i.imgur.com/BjtzaK7.png");
    client.storeBackground = await loadImage("https://cdn.discordapp.com/attachments/1362088471681831044/1362089414960087040/PicsArt_04-16-05.36.38.jpg");
})();

// ======================
// لا يوجد نظام تذاكر هنا بعد الآن
// ======================

let handler = ["events", "slash", "message"]
handler.forEach(file => {
    require(`./handlers/${file}`)(client);
})

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

