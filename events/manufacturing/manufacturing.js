const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , users = new Map()
    , manufacturingUsers = new Map()
    , manufacturingVerification = new Map()
    , weapon_levels = require("../../configs/weapons.json")
    , { itemName, lowerItemName } = require("../../configs/functions")
    , emojis = require("../../configs/emojis.json");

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
        { name: "حديد_مصهور", count: 8 },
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

const locationImages = [
    "https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&"
];

module.exports = {
    users,
    manufacturingUsers,
    manufacturingVerification,
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isButton()) return;

        if (interaction.customId === "manufacturing_menu") {
            let value = interaction.values[0]
            if (value === "manufacturing") {
                let db = await guildBase.findOne({ guild: interaction.guild.id })
                if (!db) {
                    db = new guildBase({ guild: interaction.guild.id })
                    await db.save();
                }

                let check = db.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `**:x: | يـجـب تـسـجـيـل دخـولـك حـتـى تـتـمـكـن مـن الـتـصـنـيـع**`,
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
                    content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك الـتـصـنـيـع**`
                })

                if (characterData.inv.length >= 25) return interaction.reply({
                    flags: [64],
                    content: `**<:emoji_285:1366866941947674794> - حـقـيـبـتـك مـمـتـلـئـة لا يـمـكـنـك الـتـصـنـيـع**`
                })

                const availableWeapons = [];
                for (let level = 1; level <= 5; level++) {
                    const levelWeapons = weapon_levels[level.toString()];
                    if (levelWeapons) {
                        for (const weapon of levelWeapons) {
                            const emojiMatch = weapon.emoji?.match(/:(\d+)>/);
                            const emojiId = emojiMatch ? emojiMatch[1] : null;

                            const option = {
                                label: weapon.name,
                                value: `manufacture_${level}_${weapon.name}`,
                                description: `Level ${level} - يـتـطـلـب طـاولـة ومـخـطـط`
                            };

                            if (emojiId) {
                                option.emoji = emojiId;
                            }

                            availableWeapons.push(option);
                        }
                    }
                }

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_226:1366866268610625558> - طـاولـة الـتـصـنـيـع

<:emoji_226:1366866268610625558> - اخـتـر الـسـلاح الـذي تـريـد تـصـنـيـعـه
<:emoji_285:1366866941947674794> - الـمـتـطـلـبـات: مـخـطـط + طـاولـة + مـوارد
<:emoji_252:1366866609414869092> - الـطـاولـة تـنـكـسـر بـعـد 3 اسـتـخـدامـات

<:emoji_220:1366866029304873010> - وقـت الـتـصـنـيـع: 7 دقـائـق**`)

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId(`manufacture_weapon_menu`)
                        .setMaxValues(1)
                        .setPlaceholder("اخـتـر الـسـلاح")
                        .addOptions(availableWeapons.slice(0, 25))
                )

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    embeds: [embed],
                    flags: [64],
                    components: [row]
                })
            }
        }

        if (interaction.customId === "manufacture_weapon_menu") {
            const selected = interaction.values[0];
            const parts = selected.split("_");
            const level = parts[1];
            const weaponName = parts.slice(2).join("_");

            const levelWeapons = weapon_levels[level];
            const weapon = levelWeapons?.find(w => w.name === weaponName);

            if (!weapon) {
                return interaction.update({
                    content: `**:x: | حـدث خـطـأ، أعـد الـمـحـاولـة**`,
                    embeds: [],
                    components: [],
                    flags: [64]
                })
            }

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let check = db.joins.find(c => c.user === interaction.user.id)

            let userDb = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            let characterData = userDb.characters[check.character]

            const tableName = tableNames[level];
            const weaponLowerName = weaponName.toLowerCase().replace(/[\s.]+/g, '_');
            const blueprintName = `m_${weaponLowerName}`;

            const blueprintInInv = characterData.inv.find(i => i.item === blueprintName);
            if (!blueprintInInv || blueprintInInv.count < 1) {
                return interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك مـخـطـط ${weaponName}!

<:emoji_226:1366866268610625558> - يـجـب أن تـمـتـلـك مـخـطـط الـسـلاح أولاً**`)],
                    components: [],
                    flags: [64]
                })
            }

            const tableInInv = characterData.inv.find(i => i.item === tableName);
            if (!tableInInv || tableInInv.count < 1) {
                return interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك ${tableName}!

<:emoji_226:1366866268610625558> - يـجـب أن تـمـتـلـك طـاولـة Level ${level} لـتـصـنـيـع هـذا الـسـلاح**`)],
                    components: [],
                    flags: [64]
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
                let missingItems = requirements.map(item => {
                    const invItem = characterData.inv.find(i => i.item.toLowerCase() === item.name.toLowerCase());
                    const has = invItem ? invItem.count : 0;
                    return `<:${item.name}:${emojis[item.name] || ""}> ${item.name.replace("_", " ")}: ${has}/${item.count}`;
                }).join("\n");

                return interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_285:1366866941947674794> - لا تـمـتـلـك الـمـوارد الـكـافـيـة!

<:emoji_226:1366866268610625558> - الـمـتـطـلـبـات:
${missingItems}**`)],
                    components: [],
                    flags: [64]
                })
            }

            let requirementsText = requirements.map(item => {
                return `<:${item.name}:${emojis[item.name] || ""}> ${item.name.replace("_", " ")}: ${item.count}`;
            }).join("\n");

            const tableUses = tableInInv.uses || 0;

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(weapon.image)
                .setDescription(`**<:emoji_226:1366866268610625558> - تـأكـيـد تـصـنـيـع الـسـلاح

${weapon.emoji} - الـسـلاح: ${weapon.name}
<:m_${weaponName}:${emojis[`m_${weaponName}`] || ""}> - الـمـخـطـط: ${blueprintName} ✓
<:طاولة_${level}:${emojis[tableName] || ""}> - الـطـاولـة: ${tableName} (${tableUses}/3 اسـتـخـدامـات)

<:emoji_226:1366866268610625558> - الـمـوارد الـمـطـلـوبـة:
${requirementsText}

<:emoji_285:1366866941947674794> - سـيـتـم خـصـم: مـخـطـط + مـوارد + اسـتـخـدام طـاولـة
<:emoji_220:1366866029304873010> - وقـت الـتـصـنـيـع: 7 دقـائـق

هـل أنـت مـتـأكـد؟**`)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`manufactureConfirm_${level}_${weaponName}`)
                    .setLabel("تـأكـيـد")
                    .setStyle("Success"),

                new Discord.ButtonBuilder()
                    .setCustomId(`manufactureCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            )

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })
        }

        if (interaction.customId.startsWith("manufactureConfirm_")) {
            const parts = interaction.customId.split("_");
            const level = parts[1];
            const weaponName = parts.slice(2).join("_");

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let check = db.joins.find(c => c.user === interaction.user.id)

            if (!check) return interaction.update({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            if (manufacturingUsers.has(interaction.user.id)) return interaction.update({
                content: `**:x: | لـديـك عـمـلـيـة تـصـنـيـع جـاريـة**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            const randomImage = locationImages[Math.floor(Math.random() * locationImages.length)];

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(randomImage)
                .setDescription(`**<:emoji_226:1366866268610625558> - مـوقـع الـتـصـنـيـع

<:emoji_226:1366866268610625558> - تـوجـه إلـى الـمـوقـع الـمـوضـح فـي الـصـورة
<:emoji_220:1366866029304873010> - بـعـد الـوصـول اضـغـط عـلـى الـزر أدنـاه**`)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`manufactureArrived_${level}_${weaponName}`)
                    .setLabel("تـم الـوصـول لـلـمـوقـع")
                    .setStyle("Primary")
            )

            manufacturingVerification.set(interaction.user.id, {
                locationImage: randomImage,
                timestamp: Date.now(),
                level: level,
                weaponName: weaponName
            })

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })
        }

        if (interaction.customId.startsWith("manufactureArrived_")) {
            const parts = interaction.customId.split("_");
            const level = parts[1];
            const weaponName = parts.slice(2).join("_");

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let check = db.joins.find(c => c.user === interaction.user.id)

            if (!check) return interaction.update({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            const verificationData = manufacturingVerification.get(interaction.user.id);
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
                    .setDescription(`**<:emoji_226:1366866268610625558> - تـحـقـق مـن الـمـوقـع

<:emoji_285:1366866941947674794> - لـديـك دقـيـقـتـيـن لإرسـال صـورة تـثـبـت وجـودك فـي الـمـوقـع
<:emoji_220:1366866029304873010> - أرسـل الـصـورة هـنـا فـي الـخـاص**`)

                const dmMessage = await interaction.user.send({ embeds: [dmEmbed] });

                await interaction.update({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_226:1366866313791672490> - تـم إرسـال رسـالـة خـاصـة إلـيـك

<:emoji_285:1366866941947674794> - لـديـك دقـيـقـتـيـن لإرسـال صـورة تـثـبـت وجـودك
<:emoji_220:1366866029304873010> - تـحـقـق مـن رسـائـلـك الـخـاصـة**`)],
                    flags: [64],
                    components: []
                })

                manufacturingVerification.set(interaction.user.id, {
                    ...verificationData,
                    guildId: interaction.guild.id,
                    channelId: interaction.channel.id,
                    dmChannelId: dmMessage.channel.id,
                    waitingForImage: true,
                    client: client
                })

                setTimeout(async () => {
                    const userData = manufacturingVerification.get(interaction.user.id);
                    if (userData && userData.waitingForImage) {
                        manufacturingVerification.delete(interaction.user.id);
                        try {
                            await interaction.user.send({
                                embeds: [new Discord.EmbedBuilder()
                                    .setColor("#470283")
                                    .setDescription(`**<:emoji_285:1366866941947674794> - انـتـهـى الـوقـت! لـم تـرسـل الـصـورة فـي الـوقـت الـمـحـدد**`)]
                            })
                        } catch (e) { }
                    }
                }, 120000)
            } catch (error) {
                await interaction.update({
                    content: `**<:emoji_285:1366866941947674794> - لا يـمـكـن إرسـال رسـالـة خـاصـة إلـيـك، تـأكـد مـن تـفـعـيـل الـرسـائـل الـخـاصـة**`,
                    embeds: [],
                    components: [],
                    flags: [64]
                })
                manufacturingVerification.delete(interaction.user.id);
            }
        }

        if (interaction.customId === "manufactureCancel") {
            manufacturingVerification.delete(interaction.user.id);
            manufacturingUsers.delete(interaction.user.id);

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـتـصـنـيـع**`)],
                flags: [64],
                components: []
            })
        }
    }
};