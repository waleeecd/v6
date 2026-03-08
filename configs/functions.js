const Discord = require('discord.js'),
    userBase = require("../Database/userBase"),
    guildBase = require("../Database/guildBase"),
    path = require('path')
const { createCanvas, loadImage, registerFont } = require('canvas');
registerFont(__dirname + '/arfonts-arial-bold.ttf', { family: 'MyArabicFont' });
const emojis = require("../configs/emojis.json");

module.exports = {
    invImage: async (data, client, cell = 68, startX = 190, startY = 170) => {
        const canvas = createCanvas(1112, 625);
        const ctx = canvas.getContext('2d');
        if (!client.invBackground) {
            client.invBackground = await loadImage("https://i.imgur.com/BjtzaK7.png");
        }
        ctx.drawImage(client.invBackground, 0, 0, canvas.width, canvas.height);

       
        const groupedItems = [];
        const itemMap = new Map();

        for (const item of data.inv) {
            let itemName = module.exports.lowerItemName(item.item);
            let baseItemName = itemName.replace(/_\d+$/, '');

            if (itemName !== baseItemName) {
                if (itemMap.has(baseItemName)) {
                    itemMap.get(baseItemName).count += 1;
                } else {
                    itemMap.set(baseItemName, { item: baseItemName, count: 1 });
                }
            } else {
                if (itemMap.has(itemName)) {
                    itemMap.get(itemName).count += item.count;
                } else {
                    itemMap.set(itemName, { item: itemName, count: item.count });
                }
            }
        }

        const items = Array.from(itemMap.values());

        const boxDetails = [
            { x: 527, y: 180, text: `${require("./functions").convertText(data.id.first, 12)}` },
            { x: 723, y: 180, text: `${require("./functions").convertText(data.id.last, 12)}` },

            { x: 527, y: 250, text: `${data.cash.toLocaleString()}$` },
            { x: 723, y: 250, text: `${data.bank.toLocaleString()}$` },

            { x: 527, y: 315, text: `Unknown` },
            { x: 723, y: 315, text: `${require("./functions").itemName(data.id.job)}` },

            { x: 527, y: 385, text: `Unknown` },
            { x: 723, y: 385, text: `# ${data.id.number}` },
        ];

        ctx.font = 'bold 15px MyArabicFont';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        boxDetails.forEach((box, i) => {
            const { x, y, text } = box;
            const centerX = x + 100 / 2;
            const centerY = y + 50 / 2;

            ctx.fillStyle = 'white';
            ctx.fillText(text, centerX, centerY);
        });

        for (let i = 0; i < items.length; i++) {
            let row = Math.floor(i / 5);
            let col = i % 5;
            let x = startX + col * cell + 10;
            let y = startY + row * cell + 40;

            ctx.fillStyle = 'white';
            ctx.font = '10px Arial';
            ctx.fillText(items[i].count, x - 5, y + 20);

            let itemName = items[i].item;
            let emojiId = emojis[itemName];

            try {
                const itemImg = await loadImage(`https://cdn.discordapp.com/emojis/${emojiId}.png`);
                ctx.drawImage(itemImg, x, y - 30, 50, 50);
            } catch (err) {
                console.log(items[i])
                console.log(err)
                return false;
            }
        }

        return canvas.toBuffer('image/png', { compressionLevel: 1 });
    },

    identityImage: async (data, client) => {
        const backgroundPath = path.resolve(__dirname, '..', 'waleed123.jpg');
        if (!client.identityBackground) {
            client.identityBackground = await loadImage(backgroundPath);
        }

        const background = client.identityBackground;
        const canvas = createCanvas(1366, 768);
        const ctx = canvas.getContext('2d');

        ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

        const idData = data?.id || {};
        const fullName = `${idData.first || ""} ${idData.last || ""}`.trim();
        const birthDate = idData.date || "";
        const gender = idData.gender || "";
        const nationality = idData.place || "";
        const job = idData.job ? module.exports.itemName(idData.job) : "Unknown";

        const cashValue = Number(data?.cash ?? 0);
        const bankValue = Number(data?.bank ?? 0);
        const cash = Number.isFinite(cashValue) ? `$${cashValue.toLocaleString()}` : "";
        const bank = Number.isFinite(bankValue) ? `$${bankValue.toLocaleString()}` : "";

        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#333333';

        const dataX = 980;  
        const fieldHeight = 38; 

        ctx.fillText(fullName, dataX, 432);
        ctx.fillText(birthDate, dataX, 432 + fieldHeight);
        ctx.fillText(gender, dataX, 432 + fieldHeight * 2);
        ctx.fillText(nationality, dataX, 432 + fieldHeight * 3);
        ctx.fillText(module.exports.convertText(job, 15), dataX, 432 + fieldHeight * 4);
        ctx.fillText(cash, dataX, 432 + fieldHeight * 5);
        ctx.fillText(bank, dataX, 432 + fieldHeight * 6);

        
        try {
            const qrData = JSON.stringify({
                id: idData.number || '',
                name: fullName,
                job: job
            });
            const qrImg = await loadImage(`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`);
            ctx.drawImage(qrImg, 1180, 420, 150, 150);
        } catch (error) {
            console.error('Error loading QR code:', error);
        }

        return canvas.toBuffer('image/jpeg', { quality: 0.8 });
    },

    convertText: (text, size = 7) => {
        return text.length > size ? text.slice(0, size) + "..." : text;
    },

    checkNumber: (number) => {
        let check = isNaN(number) || !/^\d+$/.test(number) || parseInt(number) <= 0
        return check
    },

    itemName: (text) => {
        return text
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());
    },

    lowerItemName: (text) => {
        return text
            .toLowerCase()
            .replace(/[\s.]+/g, '_');
    },

    createMap: (number) => {
        const total = number * number
        const grid = Array(total).fill('⬛️');
        const greenIndices = [];

        while (greenIndices.length < 5) {
            const randomIndex = Math.floor(Math.random() * total);
            if (!greenIndices.includes(randomIndex)) {
                greenIndices.push(randomIndex);
                grid[randomIndex] = '🟩';
            }
        }

        const map = grid.map((color, index) => {
            return new Discord.ButtonBuilder()
                .setCustomId(`button_${index}`)
                .setLabel("ْ")
                .setDisabled(true)
                .setStyle(color === "⬛️" ? "Secondary" : "Success");
        });

        grid.fill('⬛️');
        const blackButtons = grid.map((_, index) => {
            return new Discord.ButtonBuilder()
                .setCustomId(`button_${index}`)
                .setLabel("ْ")
                .setDisabled(false)
                .setStyle("Secondary");
        });

        return { map: map, black: blackButtons, green: greenIndices }
    },

    checkCount: async (guild) => {
        try {
            let data = await guildBase.findOne({ guild: guild.id });
            if (!data) {
                data = new guildBase({ guild: guild.id });
                await data.save();
            }

            const statusIcons = {
                offline: "<a:91:1367113204391608421>",
                online: "<a:90:1367113171801870420>",
            };

            const priorities = [
                "سـرقـة بـقـالـة",
                "سـرقـة صـراف",
                "خـطـف مـواطـن",
                "مـحـل مـلابـس",
                "مـحـل أسـلـحـة",
                "خـطـف عـسـكـري",
                "الـبـنـك الـمـركـزي",
                "بـنـك فـلـيـكـا",
                "بـنـك بـولـيـتـو"
            ];

            const number = data.policejoins?.length || 0;

            // ✅ إذا ما فيه ولا جندي داخل، ما ترسل شي
            if (number === 0) return;

            let status = [];

            if (number >= 1 && number <= 2) {
                status = Array(priorities.length).fill(statusIcons.offline);
            } else if (number >= 3 && number <= 4) {
                status = priorities.map((_, i) => (
                    [0, 1, 2].includes(i) ? statusIcons.online : statusIcons.offline
                ));
            } else if (number >= 5 && number <= 7) {
                status = priorities.map((_, i) => (
                    [0, 1, 2, 3, 4].includes(i) ? statusIcons.online : statusIcons.offline
                ));
            } else if (number >= 8 && number <= 9) {
                status = priorities.map((_, i) => (
                    [0, 1, 2, 3, 4, 5].includes(i) ? statusIcons.online : statusIcons.offline
                ));
            } else if (number >= 10 && number <= 25) {
                status = Array(priorities.length).fill(statusIcons.online);
            }

            const msg = priorities.map((task, index) =>
                `${index + 1} - ${task}\n- الـحـالـة | ${status[index] || statusIcons.offline}`
            ).join("\n");

            if (!data.joinChannels?.first) return;

            let channel = guild.channels.cache.get(data.joinChannels.first);
            if (!channel) {
                try {
                    channel = await guild.channels.fetch(data.joinChannels.first);
                    if (!channel) return;
                } catch {
                    return;
                }
            }

            if (!channel.permissionsFor(guild.members.me).has(['SendMessages', 'EmbedLinks'])) return;

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1413729822861033493/IMG_8204.png?ex=68bcfdff&is=68bbac7f&hm=b73eb1672acbc1ba3655d593c27f01ecce00ee71af3fb7896d20017f41a34203")
                .setThumbnail("https://i.postimg.cc/x1JLc2jy/B95-CAEF0-6-D78-4-D0-E-95-C6-6565-B4-D59-F36.png")
                .setDescription(`**<:emoji_222:1366866131754811475> - الأولـويـة الـعـسـكـريـة\n\n${msg}**`);

            // هنا المنشن كامل الرسالة
            await channel.send({ content: "", embeds: [embed] });

        } catch (error) {
            console.error(`Error in checkCount for guild ${guild.id}:`, error);
        }
    },

    addPoint: async (guild, user, type, num) => {
        let db = await userBase.findOne({ guild: guild, user: user })
        if (!db) {
            db = new userBase({ guild: guild, user: user })
            await db.save();
        }

        db.points[type] += Number(num)
        await db.save();

        return true
    },

    checkJob: async (guild, user, character, job) => {
        let db = await userBase.findOne({ guild, user })
        db = db.characters[character]

        return db.id.job == job;
    },

    addPolicePoint: async (guild, user, character, type, num) => {
        let db = await userBase.findOne({ guild: guild, user: user })
        if (!db || !db.characters[character]) return false;

        let policePoint = db.characters[character].police_points.find(c => c.name.toLowerCase() === type.toLowerCase());

        if (!policePoint) {
            console.error(`Police point type '${type}' not found for user ${user}`);
            return false;
        }

        let points = policePoint.value + parseInt(num);

        await userBase.updateOne(
            { guild: guild, user: user, [`characters.${character}.police_points.name`]: type },
            { $set: { [`characters.${character}.police_points.$.value`]: points } }
        );

        return true
    },

    checkImageURL: async (url) => {
        try {
            const response = await fetch(url, { method: 'HEAD' });
            const contentType = response.headers.get("content-type");
            return contentType && contentType.startsWith("image/");
        } catch (error) {
            return false;
        }
    }
}


