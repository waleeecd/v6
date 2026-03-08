const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase'),
    emojis = require("../../configs/emojis.json"),
    weapons = require("../../configs/weapons.json"),
    { itemName, invImage, checkNumber } = require("../../configs/functions");

const weaponBaseNames = [];
Object.keys(weapons).forEach(level => {
    weapons[level].forEach(w => {
        const baseName = w.name.toLowerCase().replace(/[\s.]+/g, '_');
        if (!weaponBaseNames.includes(baseName)) {
            weaponBaseNames.push(baseName);
        }
    });
});

function parseWeaponName(itemName) {
    const match = itemName.match(/^(.+)_(\d+)$/);
    if (match) {
        return { baseName: match[1], number: parseInt(match[2]) };
    }
    return null;
}

function isNumberedWeapon(itemName) {
    const parsed = parseWeaponName(itemName);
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
    return "🔫";
}

function getRemainingTime(expiry) {
    if (!expiry) return "دائم";
    const now = Date.now();
    const remaining = expiry - now;
    if (remaining <= 0) return "منتهي";

    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days} يوم ${hours} ساعة`;
    return `${hours} ساعة`;
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("give_item")) {
            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(data => data.user === interaction.user.id)
            if (!check) return interaction.reply({
                flags: [64],
                content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام الحقيبة**`
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.clamped) return interaction.reply({
                content: `**:x: - لا يمكنك استخدام الحقيبة لانك مكلبش**`,
                flags: [64]
            })

            if (data.inv.length <= 0) return interaction.reply({
                content: `**:x: - شخصيتك لا تملك اغراض لتحويلها**`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`giveModal_${check.character}`)
                .setTitle('إعـطـاء غـرض');

            const idNumber = new Discord.TextInputBuilder()
                .setCustomId('id_number')
                .setLabel("أكتب رقم هوية الشخص الذي تريد التحويل له")
                .setPlaceholder("مـثـل : 123456")
                .setRequired(true)
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(idNumber)

            modal.addComponents(row1);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("giveModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let [, characterIndex] = interaction.customId.split("_");
            characterIndex = Number(characterIndex)
            let idNumber = interaction.fields.getTextInputValue('id_number');
            if (checkNumber(idNumber)) return interaction.reply({
                content: `**:x: - يجب عليك كتابة ايدي الهوية بشكل صحيح**`,
                flags: [64]
            })
            idNumber = Number(idNumber)

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[characterIndex]

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.number": idNumber
                    }
                }
            });
            if (!result) return interaction.reply({
                content: `**:x: - لا يوجد هوية بهذا الرقم \`${idNumber}\` ، تأكد من رقم الهوية وحاول مرة آخرى**`,
                flags: [64]
            })

            if (result.user === interaction.user.id) return interaction.reply({
                content: `**:x: - لا يمكنك تحويل اغراض لنفسك**`,
                flags: [64]
            })

            let Second_Character_Index = result.characters.findIndex(cha => cha && cha.id.number === idNumber)
            let db2 = await userBase.findOne({ guild: interaction.guild.id, user: result.user })
            db2 = db2.characters[Second_Character_Index]

            if (db2.clamped || !data.joins.find(c => c.user === result.user)) return interaction.reply({
                content: `:x: - لا يمكنك تحويل اغراض لصاحب الهوية رقم \`${idNumber}\` لانه ${db2.clamped ? "مكلبش" : "غير مسجل دخوله"}`,
                flags: [64]
            })

            const weaponGroups = new Map();
            const normalItems = [];

            for (const item of db.inv) {
                if (isNumberedWeapon(item.item)) {
                    const parsed = parseWeaponName(item.item);
                    if (parsed) {
                        if (!weaponGroups.has(parsed.baseName)) {
                            weaponGroups.set(parsed.baseName, 0);
                        }
                        weaponGroups.set(parsed.baseName, weaponGroups.get(parsed.baseName) + 1);
                    }
                } else {
                    normalItems.push(item);
                }
            }

            const menuOptions = [];

            for (const [baseName, count] of weaponGroups) {
                const emojiId = emojis[baseName];
                menuOptions.push({
                    label: `${itemName(baseName)} (${count})`,
                    value: `weapon_type_${baseName}`,
                    emoji: emojiId || undefined,
                    description: `لديك ${count} من هذا السلاح`
                });
            }

            for (const item of normalItems) {
                menuOptions.push({
                    label: `${itemName(item.item)} (${item.count})`,
                    value: `normal_${item.item}`,
                    emoji: emojis[item.item] || undefined
                });
            }

            if (menuOptions.length === 0) {
                return interaction.reply({
                    content: `**:x: - لا توجد أغراض قابلة للتحويل**`,
                    flags: [64]
                });
            }

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`giveSelectType_${characterIndex}_${result.user}_${Second_Character_Index}`)
                    .setPlaceholder("أخـتـر الـغـرض أو نـوع الـسـلاح")
                    .addOptions(menuOptions.slice(0, 25))
            )

            await interaction.reply({ flags: [64], content: `**<a:south:1367506208466010112> - الـرجـاء الإنـتـظار .**` });

            const buffer = await invImage(db, client)
            if (!buffer) {
                return interaction.editReply({
                    content: `**:x: - حدث خطأ في تحميل الحقيبة**`,
                    components: [row],
                    embeds: []
                });
            }
            const attachment = new Discord.AttachmentBuilder(buffer, { name: 'inv.png' });

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "لـوحـة تـحـكـم الـحـقـيـبـة" })
                .setImage("attachment://inv.png")

            await interaction.editReply({
                files: [attachment],
                flags: [64],
                embeds: [embed],
                components: [row],
                content: null
            });
        }

        if (interaction.customId.startsWith("giveSelectType_")) {
            const [, characterIndex, userId, characterIndex2] = interaction.customId.split("_");
            const selected = interaction.values[0];

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userData = db.characters[Number(characterIndex)];

            if (selected.startsWith("weapon_type_")) {
                const weaponType = selected.replace("weapon_type_", "");

                const weaponsOfType = userData.inv.filter(item => {
                    const parsed = parseWeaponName(item.item);
                    return parsed && parsed.baseName === weaponType;
                });

                const weaponEmoji = getWeaponEmoji(weaponType);
                const emojiId = emojis[weaponType];

                const weaponOptions = weaponsOfType.map(weapon => {
                    const parsed = parseWeaponName(weapon.item);
                    const remaining = getRemainingTime(weapon.expiry);
                    return {
                        label: `${itemName(weaponType)} #${parsed.number}`,
                        value: weapon.item,
                        emoji: emojiId || undefined,
                        description: `⏰ ${remaining}`
                    };
                });

                const backButton = new Discord.ButtonBuilder()
                    .setCustomId(`giveBack_${characterIndex}_${userId}_${characterIndex2}`)
                    .setLabel("رجوع")
                    .setStyle(Discord.ButtonStyle.Secondary)
                    .setEmoji("◀️");

                const selectMenu = new Discord.StringSelectMenuBuilder()
                    .setCustomId(`giveWeaponSelect_${characterIndex}_${userId}_${characterIndex2}`)
                    .setPlaceholder("اخـتـر الـسـلاح الـذي تـريـد إعـطـاءه")
                    .addOptions(weaponOptions);

                const row1 = new Discord.ActionRowBuilder().addComponents(selectMenu);
                const row2 = new Discord.ActionRowBuilder().addComponents(backButton);

                const embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**${weaponEmoji} أسـلـحـة ${itemName(weaponType)}

━━━━━━━━━━━━━━━━━━━━

اخـتـر الـسـلاح الـذي تـريـد إعـطـاءه:

${weaponsOfType.map(w => {
                        const parsed = parseWeaponName(w.item);
                        const remaining = getRemainingTime(w.expiry);
                        return `${weaponEmoji} **#${parsed.number}** - ⏰ ${remaining}`;
                    }).join('\n')}

━━━━━━━━━━━━━━━━━━━━**`);

                await interaction.update({
                    embeds: [embed],
                    components: [row1, row2],
                    files: []
                });

            } else if (selected.startsWith("normal_")) {
                const itemNameValue = selected.replace("normal_", "");

                const modal = new Discord.ModalBuilder()
                    .setCustomId(`giveNormalModal_${characterIndex}_${userId}_${characterIndex2}_${itemNameValue}`)
                    .setTitle('تـحـويـل غـرض');

                const countInput = new Discord.TextInputBuilder()
                    .setCustomId('count')
                    .setLabel(`كـمـيـة الـغـرض ( ${itemName(itemNameValue)} )`)
                    .setStyle(Discord.TextInputStyle.Short)
                    .setRequired(true);

                modal.addComponents(new Discord.ActionRowBuilder().addComponents(countInput));
                await interaction.showModal(modal);
            }
        }

        if (interaction.customId.startsWith("giveBack_")) {
            const [, characterIndex, userId, characterIndex2] = interaction.customId.split("_");

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userData = db.characters[Number(characterIndex)];

            const weaponGroups = new Map();
            const normalItems = [];

            for (const item of userData.inv) {
                if (isNumberedWeapon(item.item)) {
                    const parsed = parseWeaponName(item.item);
                    if (parsed) {
                        if (!weaponGroups.has(parsed.baseName)) {
                            weaponGroups.set(parsed.baseName, 0);
                        }
                        weaponGroups.set(parsed.baseName, weaponGroups.get(parsed.baseName) + 1);
                    }
                } else {
                    normalItems.push(item);
                }
            }

            const menuOptions = [];

            for (const [baseName, count] of weaponGroups) {
                const emojiId = emojis[baseName];
                menuOptions.push({
                    label: `${itemName(baseName)} (${count})`,
                    value: `weapon_type_${baseName}`,
                    emoji: emojiId || undefined,
                    description: `لديك ${count} من هذا السلاح`
                });
            }

            for (const item of normalItems) {
                menuOptions.push({
                    label: `${itemName(item.item)} (${item.count})`,
                    value: `normal_${item.item}`,
                    emoji: emojis[item.item] || undefined
                });
            }

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`giveSelectType_${characterIndex}_${userId}_${characterIndex2}`)
                    .setPlaceholder("أخـتـر الـغـرض أو نـوع الـسـلاح")
                    .addOptions(menuOptions.slice(0, 25))
            );

            const buffer = await invImage(userData, client);
            if (!buffer) {
                return interaction.update({
                    content: `**:x: - حدث خطأ في تحميل الحقيبة**`,
                    components: [row],
                    embeds: [],
                    files: []
                });
            }
            const attachment = new Discord.AttachmentBuilder(buffer, { name: 'inv.png' });

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "لـوحـة تـحـكـم الـحـقـيـبـة" })
                .setImage("attachment://inv.png");

            await interaction.update({
                files: [attachment],
                embeds: [embed],
                components: [row]
            });
        }

        if (interaction.customId.startsWith("giveWeaponSelect_")) {
            const [, characterIndex, userId, characterIndex2] = interaction.customId.split("_");
            const weaponItem = interaction.values[0];

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const firstUserData = db.characters[Number(characterIndex)];

            let db2 = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            const secondUserData = db2.characters[Number(characterIndex2)];

            const weaponIndex = firstUserData.inv.findIndex(i => i.item === weaponItem);
            if (weaponIndex === -1) {
                return interaction.update({
                    content: `**:x: - السلاح غير موجود في حقيبتك**`,
                    embeds: [],
                    components: []
                });
            }

            const weapon = firstUserData.inv[weaponIndex];
            const parsed = parseWeaponName(weaponItem);
            const weaponEmoji = getWeaponEmoji(parsed.baseName);
            const remaining = getRemainingTime(weapon.expiry);

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`giveWeaponConfirm_${characterIndex}_${userId}_${characterIndex2}_${weaponItem}`)
                    .setLabel("تـأكـيـد")
                    .setStyle(Discord.ButtonStyle.Success),

                new Discord.ButtonBuilder()
                    .setCustomId(`giveWeaponCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle(Discord.ButtonStyle.Danger)
            );

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**${weaponEmoji} تـأكـيـد الإعـطـاء

━━━━━━━━━━━━━━━━━━━━

${weaponEmoji} الـسـلاح: \`${itemName(parsed.baseName)} #${parsed.number}\`
⏰ الـمـدة الـمـتـبـقـيـة: \`${remaining}\`
<:emoji_215:1366865818775851139> الـمـسـتـلـم: <@${userId}>

━━━━━━━━━━━━━━━━━━━━

هـل تـريـد تـأكـيـد الإعـطـاء؟**`);

            await interaction.update({
                embeds: [embed],
                components: [row]
            });
        }

        if (interaction.customId.startsWith("giveWeaponConfirm_")) {
            const parts = interaction.customId.split("_");
            const characterIndex = Number(parts[1]);
            const userId = parts[2];
            const characterIndex2 = Number(parts[3]);
            const weaponItem = parts.slice(4).join("_");

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const firstUserData = db.characters[characterIndex];

            let db2 = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            const secondUserData = db2.characters[characterIndex2];

            const weaponIndex = firstUserData.inv.findIndex(i => i.item === weaponItem);
            if (weaponIndex === -1) {
                return interaction.update({
                    content: `**:x: - السلاح غير موجود في حقيبتك**`,
                    embeds: [],
                    components: []
                });
            }

            const weapon = firstUserData.inv.splice(weaponIndex, 1)[0];
            const parsed = parseWeaponName(weapon.item);

            let maxNumber = 0;
            for (const item of secondUserData.inv) {
                const itemParsed = parseWeaponName(item.item);
                if (itemParsed && itemParsed.baseName === parsed.baseName) {
                    if (itemParsed.number > maxNumber) {
                        maxNumber = itemParsed.number;
                    }
                }
            }

            const newWeaponName = `${parsed.baseName}_${maxNumber + 1}`;

            secondUserData.inv.push({
                item: newWeaponName,
                count: 1,
                expiry: weapon.expiry
            });

            await Promise.all([
                userBase.updateOne(
                    { guild: interaction.guild.id, user: interaction.user.id },
                    { $set: { [`characters.${characterIndex}.inv`]: firstUserData.inv } }
                ),
                userBase.updateOne(
                    { guild: interaction.guild.id, user: userId },
                    { $set: { [`characters.${characterIndex2}.inv`]: secondUserData.inv } }
                )
            ]);

            const weaponEmoji = getWeaponEmoji(parsed.baseName);

            const newNumber = maxNumber + 1;
            const logChannel = interaction.guild.channels.cache.get("1365693834603925556");
            if (logChannel) {
                const logEmbed = new Discord.EmbedBuilder()
                    .setColor("#00ff00")
                    .setTitle("🔫 تم تحويل سلاح")
                    .addFields(
                        { name: "المحول", value: `<@${interaction.user.id}>`, inline: true },
                        { name: "المستقبل", value: `<@${userId}>`, inline: true },
                        { name: "السلاح", value: `${weaponEmoji} ${itemName(parsed.baseName)} (#${parsed.number} ➜ #${newNumber})` }
                    )
                    .setTimestamp();
                logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.update({
                content: `**✅ تـم إعـطـاء الـسـلاح ${weaponEmoji} \`${itemName(parsed.baseName)}\` لـ <@${userId}> بـنـجـاح!\n📝 الـرقـم الـجـديـد عـنـده: #${newNumber}**`,
                embeds: [],
                components: []
            });
        }

        if (interaction.customId === "giveWeaponCancel") {
            await interaction.update({
                content: `**:x: - تـم إلـغـاء عـمـلـيـة الإعـطـاء**`,
                embeds: [],
                components: []
            });
        }

        if (interaction.customId.startsWith("giveNormalModal_")) {
            const parts = interaction.customId.split("_");
            const characterIndex = Number(parts[1]);
            const userId = parts[2];
            const characterIndex2 = Number(parts[3]);
            const itemNameValue = parts.slice(4).join("_");
            const count = parseInt(interaction.fields.getTextInputValue('count'));

            if (checkNumber(count.toString())) {
                return interaction.reply({
                    content: `**:x: - الكمية غير صحيحة**`,
                    flags: [64]
                });
            }

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const firstUserData = db.characters[characterIndex];

            let db2 = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            const secondUserData = db2.characters[characterIndex2];

            const invItem = firstUserData.inv.find(i => i.item === itemNameValue);
            if (!invItem || invItem.count < count) {
                return interaction.reply({
                    content: `**:x: - لا تملك هذه الكمية من الغرض**`,
                    flags: [64]
                });
            }

            const bannedItems = ["بارود", "حديد", "بلاستيك", "الالمنيوم"];
            if (bannedItems.includes(itemNameValue)) {
                return interaction.reply({
                    content: `**:x: - لا يمكنك تحويل الموارد مثل \`${itemNameValue}\`**`,
                    flags: [64]
                });
            }

            invItem.count -= count;
            if (invItem.count <= 0) {
                firstUserData.inv = firstUserData.inv.filter(i => i.item !== itemNameValue);
            }

            const existingItem = secondUserData.inv.find(i => i.item === itemNameValue);
            if (existingItem) {
                existingItem.count += count;
            } else {
                secondUserData.inv.push({ item: itemNameValue, count });
            }

            db.characters[characterIndex] = firstUserData;
            db2.characters[characterIndex2] = secondUserData;
            await Promise.all([db.save(), db2.save()]);

            const logChannel = interaction.guild.channels.cache.get("1365693834603925556");
            if (logChannel) {
                const logEmbed = new Discord.EmbedBuilder()
                    .setColor("#00ff00")
                    .setTitle("📦 تم تحويل غرض")
                    .addFields(
                        { name: "المحول", value: `<@${interaction.user.id}>`, inline: true },
                        { name: "المستقبل", value: `<@${userId}>`, inline: true },
                        { name: "الغرض", value: `\`${count}\` × ${itemName(itemNameValue)}` }
                    )
                    .setTimestamp();
                logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({
                content: `**✅ تـم تـحـويـل \`${count}\` ${itemName(itemNameValue)} لـ <@${userId}> بـنـجـاح!**`,
                flags: [64]
            });
        }
    }
};
