const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName, lowerItemName } = require("../../configs/functions")
    , emojis = require("../../configs/emojis.json")
    , manufacturing = require('./manufacturing')
    , weapons = require("../../configs/weapons.json");

const tableNames = {
    "1": "طاولة_1",
    "2": "طاولة_2",
    "3": "طاولة_3",
    "4": "طاولة_4",
    "5": "طاولة_5"
};

const manufacturingRequirements = {
    "1": [
        { name: "الالمنيوم_مصهور", count: 3 },
        { name: "حديد_مصهور", count: 4 },
        { name: "بارود_مصهور", count: 3 },
        { name: "بلاستيك_مصهور", count: 3 },
    ],
    "2": [
        { name: "الالمنيوم_مصهور", count: 5 },
        { name: "حديد_مصهور", count: 4 },
        { name: "بارود_مصهور", count: 3 },
        { name: "بلاستيك_مصهور", count: 5 },
    ],
    "3": [
        { name: "الالمنيوم_مصهور", count: 5 },
        { name: "حديد_مصهور", count: 5 },
        { name: "بارود_مصهور", count: 5 },
        { name: "بلاستيك_مصهور", count: 5 },
    ],
    "4": [
        { name: "الالمنيوم_مصهور", count: 7 },
        { name: "حديد_مصه��ر", count: 8 },
        { name: "بارود_مصهور", count: 6 },
        { name: "بلاستيك_مصهور", count: 7 },
    ],
    "5": [
        { name: "الالمنيوم_مصهور", count: 14 },
        { name: "حديد_مصهور", count: 15 },
        { name: "بارود_مصهور", count: 9 },
        { name: "بلاستيك_مصهور", count: 8 },
    ],
};

module.exports = {
    name: `messageCreate`,
    run: async (message, client) => {
        if (message.author.bot) return;
        if (message.channel.type !== Discord.ChannelType.DM) return;

        const userData = manufacturing.manufacturingVerification.get(message.author.id);
        if (!userData || !userData.waitingForImage) return;

        const attachment = message.attachments.first();
        if (!attachment || !attachment.contentType?.startsWith('image/')) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - يـجـب إرسـال صـورة فـقـط**`)]
            })
        }

        userData.userImage = attachment.url;
        userData.waitingForImage = false;
        manufacturing.manufacturingVerification.set(message.author.id, userData);

        const level = userData.level;
        const weaponName = userData.weaponName;
        const guildId = userData.guildId;

        const levelWeapons = weapons[level];
        const weapon = levelWeapons?.find(w => w.name === weaponName);

        try {
            const guild = client.guilds.cache.get(guildId);
            if (guild) {
                const db = await guildBase.findOne({ guild: guildId });
                if (db && db.make_log) {
                    const logChannel = guild.channels.cache.get(db.make_log);
                    if (logChannel) {
                        const logEmbed = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_252:1366866609414869092> - لـوق تـحـقـق الـتـصـنـيـع

<:emoji_215:1366865818775851139> - الـشـخـص | <@${message.author.id}>
${weapon?.emoji || ""} - الـسـلاح | ${weaponName}

<:emoji_226:1366866268610625558> - صـورة الـمـوقـع الـمـطـلـوب:**`)
                            .setImage(userData.locationImage)

                        const logEmbed2 = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`**<:emoji_226:1366866313791672490> - صـورة الـمـسـتـخـدم:**`)
                            .setImage(userData.userImage)

                        logChannel.send({ embeds: [logEmbed, logEmbed2] })
                    }
                }
            }
        } catch (e) {
            console.error('Error sending manufacturing log:', e);
        }

        try {
            const db = await guildBase.findOne({ guild: guildId });
            const check = db?.joins.find(c => c.user === message.author.id);

            if (!check) {
                manufacturing.manufacturingVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - يـجـب تـسـجـيـل دخـولـك أولاً**`)]
                })
            }

            let userDb = await userBase.findOne({ guild: guildId, user: message.author.id });
            let characterData = userDb.characters[check.character];

            const tableName = tableNames[level];
            const weaponLowerName = weaponName.toLowerCase().replace(/[\s.]+/g, '_');
            const blueprintName = `m_${weaponLowerName}`;

            const blueprintInInv = characterData.inv.find(i => i.item === blueprintName);
            if (!blueprintInInv || blueprintInInv.count < 1) {
                manufacturing.manufacturingVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك مـخـطـط ${weaponName}!**`)]
                })
            }

            const tableInInv = characterData.inv.find(i => i.item === tableName);
            if (!tableInInv || tableInInv.count < 1) {
                manufacturing.manufacturingVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك ${tableName}!**`)]
                })
            }

            const requirements = manufacturingRequirements[level];

            function checkInv(items, inv) {
                return items.every(item => {
                    const itemInInv = inv.find(invItem => invItem.item.toLowerCase() === item.name.toLowerCase());
                    return itemInInv && itemInInv.count >= item.count;
                });
            }

            if (!checkInv(requirements, characterData.inv)) {
                manufacturing.manufacturingVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك الـمـوارد الـمـطـلـوبـة!**`)]
                })
            }

            blueprintInInv.count -= 1;

            requirements.forEach(item => {
                let invItem = characterData.inv.find(i => i.item.toLowerCase() === item.name.toLowerCase());
                if (invItem) {
                    invItem.count -= item.count;
                }
            });

            if (!tableInInv.uses) {
                tableInInv.uses = 0;
            }
            tableInInv.uses += 1;

            let tableBroken = false;
            if (tableInInv.uses >= 3) {
                tableInInv.count -= 1;
                tableInInv.uses = 0;
                tableBroken = true;
            }

            characterData.inv = characterData.inv.filter(i => i.count > 0);

            manufacturing.manufacturingUsers.set(message.author.id, true);

            await userBase.updateOne({ guild: guildId, user: message.author.id },
                {
                    $set: {
                        [`characters.${check.character}`]: characterData
                    }
                }
            );

            let tableMessage = tableBroken ?
                `\n<:emoji_285:1366866941947674794> - الـطـاولـة انـكـسـرت!` :
                `\n<:طاولة_${level}:${emojis[tableName] || ""}> - اسـتـخـدامـات الـطـاولـة: ${tableInInv.uses}/3`;

            await message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394426904806822008/copy_4A530BF2-6B21-4C72-B93E-450BB68CED87.gif?ex=6876c4c1&is=68757341&hm=c344bd9dff657ff899cad04f608ae2028debee696e407d4bbb9c2fb38f870db0&")
                    .setDescription(`**<:emoji_226:1366866313791672490> - جـاري تـصـنـيـع الـسـلاح...

${weapon?.emoji || ""} - الـسـلاح: ${weaponName}
<:emoji_220:1366866029304873010> - الـوقـت الـمـتـبـقـي: 7 دقـائـق${tableMessage}**`)]
            })

            const userId = message.author.id;
            const characterIndex = check.character;
            const weaponItemName = lowerItemName(weapon.name);

            setTimeout(async () => {
                try {
                    let finalUserDb = await userBase.findOne({ guild: guildId, user: userId })
                    let finalCharacterData = finalUserDb.characters[characterIndex]

                    const expiryDate = new Date();
                    expiryDate.setDate(expiryDate.getDate() + 7);

                    let maxWeaponNum = 0;
                    const weaponRegex = new RegExp(`^${weaponItemName}_(\\d+)$`);
                    finalCharacterData.inv.forEach(item => {
                        const match = item.item.match(weaponRegex);
                        if (match) {
                            const num = parseInt(match[1]);
                            if (num > maxWeaponNum) maxWeaponNum = num;
                        }
                    });

                    const newWeaponName = `${weaponItemName}_${maxWeaponNum + 1}`;
                    finalCharacterData.inv.push({
                        item: newWeaponName,
                        count: 1,
                        expiry: expiryDate.getTime()
                    });

                    await userBase.updateOne({ guild: guildId, user: userId },
                        {
                            $set: {
                                [`characters.${characterIndex}`]: finalCharacterData
                            }
                        }
                    );

                    manufacturing.manufacturingVerification.delete(userId);
                    manufacturing.manufacturingUsers.delete(userId);

                    try {
                        await message.channel.send({
                            content: `<@${userId}>`,
                            embeds: [new Discord.EmbedBuilder()
                                .setColor("#470283")
                                .setDescription(`**<:South907:1369750926465699952> - تـم تـصـنـيـع الـسـلاح بـنـجـاح!

${weapon?.emoji || ""} - الـسـلاح: ${weaponName}
<:emoji_220:1366866029304873010> - الـسـلاح صـالـح لـمـدة 7 أيـام**`)]
                        })
                    } catch (e) { console.error('Error sending success message:', e) }

                    try {
                        const guild = client.guilds.cache.get(guildId);
                        if (guild) {
                            const freshDb = await guildBase.findOne({ guild: guildId });
                            if (freshDb && freshDb.make_log) {
                                const logChannel = guild.channels.cache.get(freshDb.make_log);
                                if (logChannel) {
                                    logChannel.send({
                                        embeds: [new Discord.EmbedBuilder()
                                            .setColor("#470283")
                                            .setDescription(`**<:emoji_252:1366866609414869092> - لـوق الـتـصـنـيـع

<:emoji_215:1366865818775851139> - الـشـخـص | <@${userId}>

${weapon?.emoji || ""} - الـسـلاح | ${weaponName}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${characterIndex + 1}

\`\` South Side System . \`\`**`)]
                                    })
                                }
                            }
                        }
                    } catch (e) { console.error('Error sending manufacturing log:', e) }

                } catch (e) {
                    console.error('Manufacturing timeout error:', e);
                    manufacturing.manufacturingUsers.delete(userId);
                    manufacturing.manufacturingVerification.delete(userId);
                }
            }, 420000)

        } catch (e) {
            console.error('Error processing manufacturing:', e);
            manufacturing.manufacturingVerification.delete(message.author.id);
            return message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - حـدث خـطـأ، حـاول مـرة أخـرى**`)]
            })
        }
    }
};
