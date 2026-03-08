const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , users = new Map()
    , smeltingUsers = new Map()
    , imageVerification = new Map()
    , { itemName, lowerItemName } = require("../../configs/functions")
    , emojis = require("../../configs/emojis.json");

const smeltedNames = {
    "الالمنيوم": "الالمنيوم_مصهور",
    "حديد": "حديد_مصهور",
    "بارود": "بارود_مصهور",
    "بلاستيك": "بلاستيك_مصهور"
};

const locationImages = [
    "https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&"
];

module.exports = {
    users,
    smeltingUsers,
    imageVerification,
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "manufacturing_menu") {
            let value = interaction.values[0]
            if (value === "smelting") {
                let db = await guildBase.findOne({ guild: interaction.guild.id })
                if (!db) {
                    db = new guildBase({ guild: interaction.guild.id })
                    await db.save();
                }

                let check = db.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `**:x: | يـجـب تـسـجـيـل دخـولـك حـتـى تـتـمـكـن مـن اسـتـخـدام الـصـهـر**`,
                    flags: [64]
                })

                let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                if (!userData) {
                    userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                    await userData.save();
                }

                userData = userData.characters[check.character]
                if (userData.clamped) return interaction.reply({
                    flags: [64],
                    content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك الـصـهـر**`
                })

                const resources = ["الالمنيوم", "حديد", "بارود", "بلاستيك"];
                let hasEnoughResources = false;
                let resourcesInfo = [];

                for (const resource of resources) {
                    const invItem = userData.inv.find(i => i.item === resource);
                    if (invItem && invItem.count >= 100) {
                        hasEnoughResources = true;
                        resourcesInfo.push(`<:${resource === "الالمنيوم" ? "se200" : resource === "حديد" ? "se203" : resource === "بارود" ? "se201" : "se202"}:${emojis[resource]}> ${itemName(resource)}: **${invItem.count}**`);
                    }
                }

                if (!hasEnoughResources) {
                    interaction.message.edit({ components: interaction.message.components })
                    return interaction.reply({
                        content: `**<:emoji_285:1366866941947674794> - لا تـمـتـلـك مـوارد كـافـيـة لـلـصـهـر (يـجـب أن تـمـتـلـك 100 عـلـى الأقـل مـن أي مـورد)**`,
                        flags: [64]
                    })
                }

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:se3_12:1461856162126495785> - طـاولـة الـصـهـر

<:emoji_252:1366866609414869092> - الـمـوارد الـمـتـاحـة لـلـصـهـر:
${resourcesInfo.join("\n")}

<:emoji_285:1366866941947674794> - تـنـبـيـه: كـل 100 حـبـة = 1 حـبـة مـصـهـورة
<:emoji_220:1366866029304873010> - وقـت الـصـهـر: دقـيـقـة ونـصـف لـكـل 100 حـبـة

هـل أنـت مـتـأكـد مـن إتـمـام عـمـلـيـة الـصـهـر؟**`)

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`smeltingConfirm`)
                        .setLabel("تـأكـيـد")
                        .setStyle("Success"),

                    new Discord.ButtonBuilder()
                        .setCustomId(`smeltingCancel`)
                        .setLabel("إلـغـاء")
                        .setStyle("Danger")
                )

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    embeds: [embed],
                    flags: [64],
                    components: [row]
                })
            }
        }

        if (interaction.customId === "smeltingConfirm") {
            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.update({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            if (smeltingUsers.has(interaction.user.id)) return interaction.update({
                content: `**:x: | لـديـك عـمـلـيـة صـهـر بـالـفـعـل**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            const randomImage = locationImages[Math.floor(Math.random() * locationImages.length)];

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(randomImage)
                .setDescription(`**<:se3_12:1461856162126495785> - مـوقـع الـصـهـر

<:emoji_226:1366866268610625558> - تـوجـه إلـى الـمـوقـع الـمـوضـح فـي الـصـورة
<:emoji_220:1366866029304873010> - بـعـد الـوصـول اضـغـط عـلـى الـزر أدنـاه**`)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`smeltingArrived`)
                    .setLabel("تـم الـوصـول لـلـمـوقـع")
                    .setStyle("Primary")
            )

            imageVerification.set(interaction.user.id, {
                locationImage: randomImage,
                timestamp: Date.now()
            })

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })
        }

        if (interaction.customId === "smeltingArrived") {
            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.update({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            const verificationData = imageVerification.get(interaction.user.id);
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
                    .setDescription(`**<:se3_12:1461856162126495785> - تـحـقـق مـن الـمـوقـع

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

                imageVerification.set(interaction.user.id, {
                    ...verificationData,
                    guildId: interaction.guild.id,
                    channelId: interaction.channel.id,
                    dmChannelId: dmMessage.channel.id,
                    waitingForImage: true,
                    client: client
                })

                setTimeout(async () => {
                    const userData = imageVerification.get(interaction.user.id);
                    if (userData && userData.waitingForImage) {
                        imageVerification.delete(interaction.user.id);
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
                imageVerification.delete(interaction.user.id);
            }
        }

        if (interaction.customId === "smeltingCancel") {
            imageVerification.delete(interaction.user.id);
            smeltingUsers.delete(interaction.user.id);

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـصـهـر بـنـجـاح**`)],
                flags: [64],
                components: []
            })
        }

        if (interaction.customId === "smeltingMaterials_menu") {
            const selectedMaterials = interaction.values;

            if (selectedMaterials.length < 1 || selectedMaterials.length > 2) {
                return interaction.reply({
                    content: `**:x: | يـجـب اخـتـيـار مـادة واحـدة أو مـادتـيـن فـقـط**`,
                    flags: [64]
                })
            }

            const userData = imageVerification.get(interaction.user.id) || {};
            userData.selectedMaterials = selectedMaterials;
            imageVerification.set(interaction.user.id, userData);

            const modal = new Discord.ModalBuilder()
                .setCustomId(`smeltingAmount_modal`)
                .setTitle("كـمـيـة الـصـهـر")

            const inputs = selectedMaterials.map((material, index) => {
                return new Discord.TextInputBuilder()
                    .setCustomId(`amount_${material}`)
                    .setLabel(`كمية ${itemName(material)} (مئات فقط: 100, 200...)`)
                    .setStyle(Discord.TextInputStyle.Short)
                    .setPlaceholder("مثال: 100 أو 200 أو 300...")
                    .setRequired(true)
                    .setMinLength(3)
                    .setMaxLength(4)
            });

            inputs.forEach(input => {
                modal.addComponents(new Discord.ActionRowBuilder().addComponents(input));
            });

            await interaction.showModal(modal);
        }

        if (interaction.customId === "smeltingAmount_modal") {
            const userData = imageVerification.get(interaction.user.id);
            if (!userData || !userData.selectedMaterials || !userData.guildId) {
                return interaction.reply({
                    content: `**:x: | انـتـهـت الـجـلـسـة، أعـد الـمـحـاولـة**`,
                    flags: [64]
                })
            }

            const guildId = userData.guildId;
            let db = await guildBase.findOne({ guild: guildId })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تـسـجـيـل دخـولـك أولاً**`,
                flags: [64]
            })

            if (smeltingUsers.has(interaction.user.id)) return interaction.reply({
                content: `**:x: | لـديـك عـمـلـيـة صـهـر جـاريـة بـالـفـعـل**`,
                flags: [64]
            })

            let userDb = await userBase.findOne({ guild: guildId, user: interaction.user.id })
            let characterData = userDb.characters[check.character]

            const smeltingData = [];
            let totalTime = 0;

            for (const material of userData.selectedMaterials) {
                const amountStr = interaction.fields.getTextInputValue(`amount_${material}`);
                const amount = parseInt(amountStr);

                if (isNaN(amount) || amount < 100 || amount % 100 !== 0) {
                    return interaction.reply({
                        content: `**<:emoji_285:1366866941947674794> - الـكـمـيـة يـجـب أن تـكـون مـن الـمـئـات فـقـط (100, 200, 300, 400...)**`,
                        flags: [64]
                    })
                }

                const invItem = characterData.inv.find(i => i.item === material);
                if (!invItem || invItem.count < amount) {
                    return interaction.reply({
                        content: `**<:emoji_285:1366866941947674794> - لا تـمـتـلـك ${amount} مـن ${itemName(material)}**`,
                        flags: [64]
                    })
                }

                smeltingData.push({ material, amount });
                totalTime += (amount / 100) * 90000;
            }

            if (userData.selectedMaterials.length === 2) {
                totalTime = 180000;
            }

            smeltingUsers.set(interaction.user.id, true);

            for (const data of smeltingData) {
                const invItem = characterData.inv.find(i => i.item === data.material);
                invItem.count -= data.amount;
            }

            characterData.inv = characterData.inv.filter(i => i.count > 0);

            await userBase.updateOne({ guild: guildId, user: interaction.user.id },
                {
                    $set: {
                        [`characters.${check.character}`]: characterData
                    }
                }
            );

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_226:1366866313791672490> - جـاري الـصـهـر...

${smeltingData.map(d => `<:${d.material === "الالمنيوم" ? "se200" : d.material === "حديد" ? "se203" : d.material === "بارود" ? "se201" : "se202"}:${emojis[d.material]}> ${itemName(d.material)}: ${d.amount} حـبـة`).join("\n")}

<:emoji_220:1366866029304873010> - الـوقـت الـمـتـوقـع: ${Math.ceil(totalTime / 60000)} دقـيـقـة**`)
                .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394426904806822008/copy_4A530BF2-6B21-4C72-B93E-450BB68CED87.gif?ex=6876c4c1&is=68757341&hm=c344bd9dff657ff899cad04f608ae2028debee696e407d4bbb9c2fb38f870db0&")

            await interaction.reply({
                embeds: [embed]
            })

            const userId = interaction.user.id;
            const characterIndex = check.character;
            const savedClient = userData.client;

            setTimeout(async () => {
                try {
                    let finalUserDb = await userBase.findOne({ guild: guildId, user: userId })
                    let finalCharacterData = finalUserDb.characters[characterIndex]

                    for (const data of smeltingData) {
                        const smeltedName = smeltedNames[data.material];
                        const smeltedAmount = data.amount / 100;

                        const existingSmelted = finalCharacterData.inv.find(i => i.item === smeltedName);
                        if (existingSmelted) {
                            existingSmelted.count += smeltedAmount;
                        } else {
                            finalCharacterData.inv.push({ item: smeltedName, count: smeltedAmount });
                        }
                    }

                    await userBase.updateOne({ guild: guildId, user: userId },
                        {
                            $set: {
                                [`characters.${characterIndex}`]: finalCharacterData
                            }
                        }
                    );

                    smeltingUsers.delete(userId);
                    imageVerification.delete(userId);

                    try {
                        await interaction.editReply({
                            embeds: [new Discord.EmbedBuilder()
                                .setColor("#470283")
                                .setDescription(`**<:South907:1369750926465699952> - تـم الـصـهـر بـنـجـاح!

${smeltingData.map(d => `<:${smeltedNames[d.material].includes("الالمنيوم") ? "se3_11" : smeltedNames[d.material].includes("حديد") ? "se3_12" : smeltedNames[d.material].includes("بلاستيك") ? "se3_14" : "se91"}:${emojis[smeltedNames[d.material]]}> ${itemName(smeltedNames[d.material])}: +${d.amount / 100}`).join("\n")}**`)],
                            components: []
                        })
                    } catch (e) { console.error('Error editing reply:', e) }

                    const freshDb = await guildBase.findOne({ guild: guildId });
                    if (!freshDb || !freshDb.make_log) return;

                    if (savedClient) {
                        const guild = savedClient.guilds.cache.get(guildId);
                        if (!guild) return;
                        let log = guild.channels.cache.get(freshDb.make_log)
                        if (!log) return;

                        log.send({
                            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1366866609414869092> - لـوق الـصـهـر

<:emoji_215:1366865818775851139> - الـشـخـص | <@${userId}>

<:se3_12:1461856162126495785> - الـمـواد الـمـصـهـورة:
${smeltingData.map(d => `${itemName(d.material)}: ${d.amount} ← ${d.amount / 100} مـصـهـور`).join("\n")}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${characterIndex + 1}

\`\` South Side System . \`\`**`)]
                        })
                    }
                } catch (e) { console.error('Smelting timeout error:', e) }
            }, totalTime)
        }
    }
};