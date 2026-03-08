const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , users = new Map()
    , upgradeVerification = new Map()
    , { itemName } = require("../../configs/functions")
    , emojis = require("../../configs/emojis.json");

const orders = {
    "1": [
        { name: "الالمنيوم_مصهور", count: 5 },
        { name: "حديد_مصهور", count: 8 },
        { name: "بارود_مصهور", count: 6 },
        { name: "بلاستيك_مصهور", count: 4 },
    ],
    "2": [
        { name: "الالمنيوم_مصهور", count: 10 },
        { name: "حديد_مصهور", count: 12 },
        { name: "بارود_مصهور", count: 8 },
        { name: "بلاستيك_مصهور", count: 6 },
    ],
    "3": [
        { name: "الالمنيوم_مصهور", count: 15 },
        { name: "حديد_مصهور", count: 18 },
        { name: "بارود_مصهور", count: 12 },
        { name: "بلاستيك_مصهور", count: 10 },
    ],
    "4": [
        { name: "الالمنيوم_مصهور", count: 20 },
        { name: "حديد_مصهور", count: 25 },
        { name: "بارود_مصهور", count: 18 },
        { name: "بلاستيك_مصهور", count: 15 },
    ],
    "5": [
        { name: "الالمنيوم_مصهور", count: 30 },
        { name: "حديد_مصهور", count: 35 },
        { name: "بارود_مصهور", count: 25 },
        { name: "بلاستيك_مصهور", count: 20 },
    ],
}

const tableNames = {
    "1": "طاولة_1",
    "2": "طاولة_2",
    "3": "طاولة_3",
    "4": "طاولة_4",
    "5": "طاولة_5"
};

const locationImages = [
    "https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&"
];

module.exports = {
    users,
    upgradeVerification,
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("manufacturing_menu")) {
            let value = interaction.values[0]
            if (value === "upgrade") {
                let db = await guildBase.findOne({ guild: interaction.guild.id })
                if (!db) {
                    db = new guildBase({ guild: interaction.guild.id })
                    await db.save();
                }

                let check = db.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `**:x: | يـجـب تـسـجـيـل دخـولـك حـتـى تـتـمـكـن مـن اسـتـخـدام الـتـطـويـر**`,
                    flags: [64]
                })

                let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                if (!userData) {
                    userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                    await userData.save();
                }

                let characterData = userData.characters[check.character]
                if (characterData.clamped) return interaction.reply({
                    flags: [64],
                    content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك الـتـطـويـر**`
                })

                const currentLevel = characterData.upgradeLevel || 0;

                if (currentLevel >= 5) {
                    return interaction.reply({
                        content: `**<:emoji_285:1366866941947674794> - وصـلـت لـلـحـد الأقـصـى مـن الـتـطـويـرات (Level 5)**`,
                        flags: [64]
                    })
                }

                const options = [];

                for (let level = 1; level <= currentLevel + 1 && level <= 5; level++) {
                    const isCompleted = level <= currentLevel;
                    const tableEmoji = emojis[`طاولة_${level}`] || "1369757461065498675";

                    options.push({
                        label: `طـاولـة Level ${level}`,
                        value: `${level}`,
                        emoji: tableEmoji,
                        description: isCompleted ? `✅ مـكـتـمـل - يـمـكـن الإعـادة` : `🔓 مـتـاح لـلـتـطـويـر`
                    })
                }

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId(`levels_menu`)
                        .setMaxValues(1)
                        .setPlaceholder("اخـتـر الـطـاولـة الـتـي تـريـد تـطـويـرهـا")
                        .addOptions(options)
                )

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&")
                    .setDescription(`**<:emoji_225:1366866254396129441> - طـاولـات الـتـطـويـر

<:emoji_338_1386210883331555358:1461359119335424145> - مـسـتـواك الـحـالـي : Level ${currentLevel}

<:emoji_220:1366866029304873010> - اخـتـر الـطـاولـة الـتـالـيـة لـلـتـطـويـر**`)

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    embeds: [embed],
                    flags: [64],
                    components: [row]
                })
            }
        }

        if (interaction.customId.startsWith("levels_menu")) {
            let value = interaction.values[0]

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                flags: [64]
            })

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            let characterData = userData.characters[check.character]

            if (characterData.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك الـتـطـويـر**`
            })

            const currentLevel = characterData.upgradeLevel || 0;
            const selectedLevel = parseInt(value);

            if (selectedLevel > currentLevel + 1) {
                return interaction.update({
                    content: `**<:emoji_285:1366866941947674794> - يـجـب إكـمـال Level ${currentLevel + 1} أولاً !**`,
                    embeds: [],
                    components: [],
                    flags: [64]
                })
            }

            const isRepeat = selectedLevel <= currentLevel;
            const tableEmoji = emojis[`طاولة_${value}`] || "";

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`upgradeConfirm_${value}`)
                    .setLabel("تـأكـيـد")
                    .setStyle("Success"),
                new Discord.ButtonBuilder()
                    .setCustomId(`upgradeCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            )

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_225:1366866254396129441> - تـطـويـر طـاولـة Level ${value}${isRepeat ? " (إعـادة)" : ""}

<:emoji_338_1386210883331555358:1461359119335424145> - الـمـتـطـلـبـات :
${orders[value].map(item => `<:${item.name.includes("الالمنيوم") ? "se3_11" : item.name.includes("حديد") ? "se3_12" : item.name.includes("بلاستيك") ? "se3_14" : "se91"}:${emojis[item.name]}> ${itemName(item.name)}: **${item.count}**`).join("\n")}

هـل أنـت مـتـأكـد مـن إتـمـام الـعـمـلـيـة؟**`)

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })
        }

        if (interaction.customId.startsWith("upgradeConfirm_")) {
            let [, value] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.update({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            if (users.has(interaction.user.id)) return interaction.update({
                content: `**:x: | لـديـك عـمـلـيـة تـطـويـر بـالـفـعـل**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            let characterData = userData.characters[check.character]

            function checkInv(items, inv) {
                return items.every(item => {
                    const itemInInv = inv.find(invItem => invItem.item.toLowerCase() === item.name.toLowerCase());
                    return itemInInv && itemInInv.count >= item.count;
                });
            }

            if (!checkInv(orders[value], characterData.inv)) {
                return interaction.update({
                    content: `**<:emoji_285:1366866941947674794> - لا تـمـتـلـك الـمـواد الـمـطـلـوبـة !**`,
                    embeds: [],
                    components: [],
                    flags: [64]
                })
            }

            const randomImage = locationImages[Math.floor(Math.random() * locationImages.length)];

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(randomImage)
                .setDescription(`**<:emoji_225:1366866254396129441> - مـوقـع الـتـطـويـر

<:emoji_217:1366865933066567871> - تـوجـه إلـى الـمـوقـع الـمـوضـح فـي الـصـورة

<:emoji_224:1366866183781089282> - بـعـد الـوصـول اضـغـط عـلـى الـزر أدنـاه**`)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`upgradeArrived_${value}`)
                    .setLabel("تـم الـوصـول لـلـمـوقـع")
                    .setStyle("Primary")
            )

            upgradeVerification.set(interaction.user.id, {
                locationImage: randomImage,
                level: value,
                timestamp: Date.now()
            })

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })
        }

        if (interaction.customId.startsWith("upgradeArrived_")) {
            let [, value] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.update({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            const verificationData = upgradeVerification.get(interaction.user.id);
            if (!verificationData) return interaction.update({
                content: `**:x: | انـتـهـت الـجـلـسـة، أعـد الـمـحـاولـة**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            try {
                const dmEmbed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage(verificationData.locationImage)
                    .setDescription(`**<:emoji_211:1366863662563721347> - تـحـقـق مـن الـمـوقـع

<:emoji_220:1366865981632155649> - لـديـك دقـيـقـتـيـن لإرسـال صـورة تـثـبـت وجـودك فـي الـمـوقـع

<:emoji_224:1366866183781089282> - أرسـل الـصـورة هـنـا فـي الـخـاص**`)

                await interaction.user.send({ embeds: [dmEmbed] });

                await interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_211:1366863662563721347> - تـم إرسـال رسـالـة خـاصـة إلـيـك

<:emoji_224:1366866183781089282> - لـديـك دقـيـقـتـيـن لإرسـال صـورة تـثـبـت وجـودك

<:emoji_220:1366866029304873010> - تـحـقـق مـن رسـائـلـك الـخـاصـة**`)],
                    flags: [64],
                    components: []
                })

                upgradeVerification.set(interaction.user.id, {
                    ...verificationData,
                    guildId: interaction.guild.id,
                    channelId: interaction.channel.id,
                    waitingForImage: true,
                    client: client
                })

                setTimeout(async () => {
                    const userData = upgradeVerification.get(interaction.user.id);
                    if (userData && userData.waitingForImage) {
                        upgradeVerification.delete(interaction.user.id);
                        try {
                            await interaction.user.send({
                                embeds: [new Discord.EmbedBuilder()
                                    .setColor("#470283")
                                    .setDescription(`**<:emoji_285:1366866941947674794> - انـتـهـى الـوقـت لـم تـرسـل الـصـورة فـي الـوقـت الـمـحـدد**`)]
                            })
                        } catch (e) { }
                    }
                }, 120000)

            } catch (error) {
                await interaction.update({
                    content: `**<:emoji_285:1366866941947674794> - لا يـمـكـن إرسـال رسـالـة خـاصـة إلـيـك ، تـأكـد مـن تـفـعـيـل الـرسـائـل الـخـاصـة**`,
                    embeds: [],
                    components: [],
                    flags: [64]
                })
                upgradeVerification.delete(interaction.user.id);
            }
        }

        if (interaction.customId === "upgradeCancel") {
            upgradeVerification.delete(interaction.user.id);
            users.delete(interaction.user.id);

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـتـطـويـر**`)],
                flags: [64],
                components: []
            })
        }
    }
};
