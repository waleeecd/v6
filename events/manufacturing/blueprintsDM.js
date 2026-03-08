const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName } = require("../../configs/functions")
    , emojis = require("../../configs/emojis.json")
    , blueprints = require('./blueprints')
    , weapons = require("../../configs/weapons.json");

const tableNames = {
    "1": "طاولة_1",
    "2": "طاولة_2",
    "3": "طاولة_3",
    "4": "طاولة_4",
    "5": "طاولة_5"
};

const blueprintRequirements = {
    "1": [
        { name: "الالمنيوم_مصهور", count: 10 },
        { name: "حديد_مصهور", count: 10 },
        { name: "بارود_مصهور", count: 10 },
        { name: "بلاستيك_مصهور", count: 10 },
    ],
    "2": [
        { name: "الالمنيوم_مصهور", count: 10 },
        { name: "حديد_مصهور", count: 10 },
        { name: "بارود_مصهور", count: 10 },
        { name: "بلاستيك_مصهور", count: 10 },
    ],
    "3": [
        { name: "الالمنيوم_مصهور", count: 10 },
        { name: "حديد_مصهور", count: 10 },
        { name: "بارود_مصهور", count: 10 },
        { name: "بلاستيك_مصهور", count: 10 },
    ],
    "4": [
        { name: "الالمنيوم_مصهور", count: 10 },
        { name: "حديد_مصهور", count: 10 },
        { name: "بارود_مصهور", count: 10 },
        { name: "بلاستيك_مصهور", count: 10 },
    ],
    "5": [
        { name: "الالمنيوم_مصهور", count: 10 },
        { name: "حديد_مصهور", count: 10 },
        { name: "بارود_مصهور", count: 10 },
        { name: "بلاستيك_مصهور", count: 10 },
    ],
};

module.exports = {
    name: `messageCreate`,
    run: async (message, client) => {
        if (message.author.bot) return;
        if (message.channel.type !== Discord.ChannelType.DM) return;

        const userData = blueprints.blueprintVerification.get(message.author.id);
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
        blueprints.blueprintVerification.set(message.author.id, userData);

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
                            .setDescription(`**<:emoji_252:1366866609414869092> - لـوق تـحـقـق الـمـخـطـطـات

<:emoji_215:1366865818775851139> - الـشـخـص | <@${message.author.id}>
<:m_${weaponName}:${emojis[`m_${weaponName}`]}> - الـمـخـطـط | ${weaponName}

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
            console.error('Error sending blueprint log:', e);
        }

        try {
            const db = await guildBase.findOne({ guild: guildId });
            const check = db?.joins.find(c => c.user === message.author.id);

            if (!check) {
                blueprints.blueprintVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - يـجـب تـسـجـيـل دخـولـك أولاً**`)]
                })
            }

            let userDb = await userBase.findOne({ guild: guildId, user: message.author.id });
            let characterData = userDb.characters[check.character];

            const tableName = tableNames[level];
            const requirements = blueprintRequirements[level];

            const tableInInv = characterData.inv.find(i => i.item === tableName);
            if (!tableInInv || tableInInv.count < 1) {
                blueprints.blueprintVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك ${tableName}!**`)]
                })
            }

            function checkInv(items, inv) {
                return items.every(item => {
                    const itemInInv = inv.find(invItem => invItem.item.toLowerCase() === item.name.toLowerCase());
                    return itemInInv && itemInInv.count >= item.count;
                });
            }

            if (!checkInv(requirements, characterData.inv)) {
                blueprints.blueprintVerification.delete(message.author.id);
                return message.reply({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك الـمـوارد الـمـطـلـوبـة!**`)]
                })
            }

            requirements.forEach(item => {
                let invItem = characterData.inv.find(i => i.item.toLowerCase() === item.name.toLowerCase());
                if (invItem) {
                    invItem.count -= item.count;
                }
            });

            characterData.inv = characterData.inv.filter(i => i.count > 0);

            blueprints.blueprintUsers.set(message.author.id, true);

            await userBase.updateOne({ guild: guildId, user: message.author.id },
                {
                    $set: {
                        [`characters.${check.character}`]: characterData
                    }
                }
            );

            await message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394426904806822008/copy_4A530BF2-6B21-4C72-B93E-450BB68CED87.gif?ex=6876c4c1&is=68757341&hm=c344bd9dff657ff899cad04f608ae2028debee696e407d4bbb9c2fb38f870db0&")
                    .setDescription(`**<:emoji_226:1366866313791672490> - جـاري صـنـع الـمـخـطـط...

${weapon?.emoji || ""} - الـمـخـطـط: ${weaponName}
<:emoji_220:1366866029304873010> - الـوقـت الـمـتـبـقـي: 4 دقـائـق**`)]
            })

            const userId = message.author.id;
            const characterIndex = check.character;
            const weaponLowerName = weaponName.toLowerCase().replace(/["\s.]+/g, '_');
            const blueprintItemName = `m_${weaponLowerName}`;

            setTimeout(async () => {
                try {
                    let finalUserDb = await userBase.findOne({ guild: guildId, user: userId })
                    let finalCharacterData = finalUserDb.characters[characterIndex]

                    const existingBlueprint = finalCharacterData.inv.find(i => i.item === blueprintItemName);
                    if (existingBlueprint) {
                        existingBlueprint.count += 1;
                    } else {
                        finalCharacterData.inv.push({ item: blueprintItemName, count: 1 });
                    }

                    await userBase.updateOne({ guild: guildId, user: userId },
                        {
                            $set: {
                                [`characters.${characterIndex}`]: finalCharacterData
                            }
                        }
                    );

                    blueprints.blueprintVerification.delete(userId);
                    blueprints.blueprintUsers.delete(userId);

                    try {
                        await message.channel.send({
                            content: `<@${userId}>`,
                            embeds: [new Discord.EmbedBuilder()
                                .setColor("#470283")
                                .setDescription(`**<:South907:1369750926465699952> - تـم صـنـع الـمـخـطـط بـنـجـاح!

${weapon?.emoji || ""} - الـسـلاح: ${weaponName}
<:${blueprintItemName}:${emojis[blueprintItemName]}> - حـصـلـت عـلـى: مـخـطـط ${weaponName}**`)]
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
                                            .setDescription(`**<:emoji_252:1366866609414869092> - لـوق الـمـخـطـطـات

<:emoji_215:1366865818775851139> - الـشـخـص | <@${userId}>

<:${blueprintItemName}:${emojis[blueprintItemName]}> - الـمـخـطـط | ${blueprintItemName}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${characterIndex + 1}

\`\` South Side System . \`\`**`)]
                                    })
                                }
                            }
                        }
                    } catch (e) { console.error('Error sending blueprint log:', e) }

                } catch (e) {
                    console.error('Blueprint timeout error:', e);
                    blueprints.blueprintUsers.delete(userId);
                    blueprints.blueprintVerification.delete(userId);
                }
            }, 240000)

        } catch (e) {
            console.error('Error processing blueprint:', e);
            blueprints.blueprintVerification.delete(message.author.id);
            return message.reply({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - حـدث خـطـأ، حـاول مـرة أخـرى**`)]
            })
        }
    }
};