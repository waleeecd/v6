const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");
const { createCanvas } = require('canvas');
const { setTimeout: wait } = require('timers/promises');

const robberyTypes = {
    grocery: {
        name: "بـقـالـة",
        minReward: 500,
        maxReward: 2000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }],
        puzzleRounds: 1,
        puzzleGrid: 3,
        puzzleTiles: 3,
        requiredXP: 0,
        minXP: 100,
        maxXP: 200
    },
    atm: {
        name: "صـراف",
        minReward: 1000,
        maxReward: 3000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }],
        puzzleRounds: 1,
        puzzleGrid: 3,
        puzzleTiles: 4,
        requiredXP: 200,
        minXP: 150,
        maxXP: 250
    },
    house: {
        name: "بـيـت",
        minReward: 2000,
        maxReward: 5000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }],
        puzzleRounds: 2,
        puzzleGrid: 4,
        puzzleTiles: 4,
        requiredXP: 400,
        minXP: 200,
        maxXP: 350
    },
    clothing_store: {
        name: "مـحـل مـلابـس",
        minReward: 1000,
        maxReward: 3000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }, { item: "مفك", count: 1 }],
        puzzleRounds: 2,
        puzzleGrid: 4,
        puzzleTiles: 5,
        requiredXP: 500,
        minXP: 250,
        maxXP: 400
    },
    weapon_store: {
        name: "مـحـل أسـلـحـة",
        minReward: 4500,
        maxReward: 5000,
        requiredItems: [{ item: "فاتح_��قفال", count: 2 }, { item: "مفك", count: 2 }],
        puzzleRounds: 2,
        puzzleGrid: 4,
        puzzleTiles: 6,
        requiredXP: 800,
        minXP: 350,
        maxXP: 500
    },
    central_bank: {
        name: "بـنـك مـركـزي",
        minReward: 10000,
        maxReward: 15000,
        requiredItems: [{ item: "دريل", count: 1 }, { item: "لابتوب_تهكير", count: 1 }, { item: "فلاش_تهكير", count: 1 }, { item: "مفك", count: 3 }],
        puzzleRounds: 4,
        puzzleGrid: 5,
        puzzleTiles: 7,
        requiredXP: 2000,
        minXP: 600,
        maxXP: 900
    },
    bleto_bank: {
        name: "بـنـك بـلـيـتـو",
        minReward: 8000,
        maxReward: 13000,
        requiredItems: [{ item: "دريل", count: 1 }, { item: "لابتوب_تهكير", count: 1 }, { item: "فلاش_تهكير", count: 1 }, { item: "مفك", count: 3 }],
        puzzleRounds: 4,
        puzzleGrid: 5,
        puzzleTiles: 6,
        requiredXP: 1500,
        minXP: 500,
        maxXP: 750
    },
    sandy_bank: {
        name: "بـنـك سـانـدي",
        minReward: 8000,
        maxReward: 13000,
        requiredItems: [{ item: "دريل", count: 1 }, { item: "لابتوب_تهكير", count: 1 }, { item: "فلاش_تهكير", count: 1 }, { item: "مفك", count: 3 }],
        puzzleRounds: 4,
        puzzleGrid: 5,
        puzzleTiles: 6,
        requiredXP: 1500,
        minXP: 500,
        maxXP: 750
    }
};

function checkRequiredItems(inventory, requiredItems) {
    const missing = [];
    for (const required of requiredItems) {
        const found = inventory.find(item => item.item.toLowerCase() === required.item.toLowerCase());
        if (!found || found.count < required.count) {
            missing.push({ item: required.item, required: required.count, current: found ? found.count : 0 });
        }
    }
    return missing;
}

function removeItems(inventory, requiredItems) {
    for (const required of requiredItems) {
        const itemIndex = inventory.findIndex(item => item.item.toLowerCase() === required.item.toLowerCase());
        if (itemIndex !== -1) {
            inventory[itemIndex].count -= required.count;
            if (inventory[itemIndex].count <= 0) {
                inventory.splice(itemIndex, 1);
            }
        }
    }
    return inventory;
}

async function generateMemoryPuzzle(gridSize, activeTiles) {
    const TILE_SIZE = 60;
    const GAP = 5;
    const canvasSize = gridSize * TILE_SIZE + (gridSize + 1) * GAP;
    const canvas = createCanvas(canvasSize, canvasSize);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#313338';
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    const activeCells = new Set();
    while (activeCells.size < activeTiles) {
        const row = Math.floor(Math.random() * gridSize);
        const col = Math.floor(Math.random() * gridSize);
        activeCells.add(`${row}-${col}`);
    }

    const components = [];
    const correctIds = new Set();

    for (let row = 0; row < gridSize; row++) {
        const rowComponent = new Discord.ActionRowBuilder();
        for (let col = 0; col < gridSize; col++) {
            const cellId = `${row}-${col}`;
            const isActive = activeCells.has(cellId);

            const x = col * (TILE_SIZE + GAP) + GAP;
            const y = row * (TILE_SIZE + GAP) + GAP;

            ctx.fillStyle = isActive ? '#22B14C' : '#555';
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

            const button = new Discord.ButtonBuilder()
                .setCustomId(`puzzle_${cellId}`)
                .setLabel('\u200B')
                .setStyle(Discord.ButtonStyle.Secondary);
            rowComponent.addComponents(button);

            if (isActive) {
                correctIds.add(`puzzle_${cellId}`);
            }
        }
        components.push(rowComponent);
    }

    const imageBuffer = canvas.toBuffer('image/png');
    return { imageBuffer, components, correctIds };
}

function getItemDisplayName(item) {
    const names = {
        "فاتح_اقفال": "فاتح أقفال",
        "مفك": "مفك",
        "دريل": "دريل",
        "لابتوب_تهكير": "لابتوب تهكير",
        "فلاش_تهكير": "فلاش تهكير"
    };
    return names[item] || item;
}

async function runMemoryGame(interaction, robbery, imageUrl, check, userData, currentCharacter, client) {
    const { puzzleRounds, puzzleGrid, puzzleTiles, name: robberyName, minReward, maxReward, minXP, maxXP } = robbery;

    for (let round = 1; round <= puzzleRounds; round++) {
        const { imageBuffer, components, correctIds } = await generateMemoryPuzzle(puzzleGrid, puzzleTiles);

        const memorizationEmbed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle(`الجولة ${round}/${puzzleRounds} - مرحلة الحفظ`)
            .setDescription(`**ملاحظة:** لديك 10 ثواني لحفظ أماكن المربعات الخضراء.`)
            .setImage('attachment://puzzle.png');

        await interaction.editReply({ embeds: [memorizationEmbed], files: [{ attachment: imageBuffer, name: 'puzzle.png' }], components: [] });

        await wait(10000);

        const puzzleEmbed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle(`الجولة ${round}/${puzzleRounds} - مرحلة الحل`)
            .setDescription(`**انتهى وقت الحفظ! لديك 15 ثواني لحل اللغز.**\n**اضغط على المربعات التي كانت خضراء.**`);

        const puzzleMessage = await interaction.editReply({ embeds: [puzzleEmbed], components, files: [] });

        const collector = puzzleMessage.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 15000 });
        const userSelection = new Set();

        collector.on('collect', async i => {
            if (i.user.id !== interaction.user.id) {
                await i.reply({ content: 'هذه السرقة لا تخصك!', ephemeral: true }).catch(()=>{});
                return;
            }
            await i.deferUpdate().catch(()=>{});
            userSelection.add(i.customId);

            if (userSelection.size === correctIds.size) {
                collector.stop();
            }
        });

        const puzzleResult = await new Promise(resolve => {
            collector.on('end', () => {
                if (userSelection.size !== correctIds.size) return resolve(false);
                for (const id of userSelection) {
                    if (!correctIds.has(id)) return resolve(false);
                }
                return resolve(true);
            });
        });

        if (!puzzleResult) {
            const failEmbed = new Discord.EmbedBuilder().setColor("#ff0000").setTitle(`فـشـلـت الـسـرقـة!`).setDescription(`**فـشـلـت فـي حـل لـغـز الـجـولـة ${round}!**\n\n**تـم خـسـارة الـأدوات الـمـسـتـخـدمـة!**`).setFooter({ text: `بواسطة ${interaction.user.username}` });
            await interaction.editReply({ embeds: [failEmbed], components: [] }).catch(()=>{});
            client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robberyName, reward: 0, success: false, imageUrl });
            return;
        }

        if (round < puzzleRounds) {
            const nextRoundEmbed = new Discord.EmbedBuilder().setColor("#ffff00").setTitle('نجحت في الجولة!').setDescription(`**أحسنت! استعد للجولة ${round + 1}...**`);
            await interaction.editReply({ embeds: [nextRoundEmbed], components: [] }).catch(()=>{});
            await wait(3000);
            continue;
        }

        if (round === puzzleRounds) {
            try {
                const dmPrompt = new Discord.EmbedBuilder()
                    .setColor('#470283')
                    .setTitle(`نجحت في كل الجولات!`)
                    .setDescription('**أرسل صورة تأكيد السرقة هنا في الخاص خلال 60 ثانية.**\nإذا لم تقم بإرسال صورة خلال الوقت المحدد فستعتبر السرقة فاشلة.');

                const dmMessage = await interaction.user.send({ embeds: [dmPrompt] });
                const dmChannel = dmMessage.channel;

                await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor('#00ff00').setTitle('تم حل كل الجولات!').setDescription('**الرجاء إرسال صورة التأكيد في الرسائل الخاصة الآن.**')], components: [] }).catch(()=>{});

                const dmCollector = dmChannel.createMessageCollector({ filter: m => m.author.id === interaction.user.id && (m.attachments.size > 0 || m.content.startsWith('http')), time: 60000, max: 1 });

                dmCollector.on('collect', async (imgMessage) => {
                    const confirmImageUrl = imgMessage.attachments.first()?.url || imgMessage.content;
                    const reward = Math.floor(Math.random() * (maxReward - minReward + 1)) + minReward;
                    const cashRollCount = Math.floor(reward / 100);
                    const xpGained = Math.floor(Math.random() * (maxXP - minXP + 1)) + minXP;

                    const existingCashRoll = currentCharacter.inv.find(item => item.item === 'كاش_رول');
                    if (existingCashRoll) {
                        existingCashRoll.count += cashRollCount;
                    } else {
                        currentCharacter.inv.push({ item: 'كاش_رول', count: cashRollCount });
                    }

                    currentCharacter.robberyXP = (currentCharacter.robberyXP || 0) + xpGained;
                    userData.markModified('characters');
                    await userData.save();

                    const successEmbed = new Discord.EmbedBuilder().setColor("#00ff00").setTitle(`نـجـحـت الـسـرقـة!`).setDescription(`**تـم إتـمـام سـرقـة ${robberyName} بـنـجاح!**\n\nالـمـكـافـأة: **${cashRollCount}x** <:cash_roll:1459263040699633724> كاش رول\n+**${xpGained}** XP`).setFooter({ text: `بواسطة ${interaction.user.username}` });

                    await interaction.editReply({ embeds: [successEmbed], components: [] }).catch(()=>{});
                    await imgMessage.reply({ embeds: [new Discord.EmbedBuilder().setColor('#00ff00').setDescription(`**تم استلام صورة التأكيد. تمت إضافة ${cashRollCount}x كاش رول + ${xpGained} XP إلى حقيبتك.**`)] }).catch(()=>{});

                    client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robberyName, reward: cashRollCount, xpGained: xpGained, success: true, imageUrl: confirmImageUrl });
                });

                dmCollector.on('end', async (collected) => {
                    if (collected.size === 0) {
                        const failEmbed = new Discord.EmbedBuilder().setColor('#ff0000').setTitle('فشـلـت الـسـرقـة!').setDescription('**لم يتم إرسال صورة التأكيد في الوقت المحدد، وبالتالي فشلت السرقة.**');
                        await interaction.editReply({ embeds: [failEmbed], components: [] }).catch(()=>{});
                        try { await interaction.user.send({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**انتهى الوقت ولم تصل صورة التأكيد، فشلت السرقة.**')] }); } catch(e){}
                        client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robberyName, reward: 0, success: false, imageUrl: null });
                    }
                });
            } catch (dmError) {
                await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**فشل إرسال رسالة خاصة للمستخدم. لا يمكن متابعة السرقة.**')], components: [] }).catch(()=>{});
                client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robberyName, reward: 0, success: false, imageUrl });
                return;
            }
            return;
        }
    }
}

module.exports = {
    name: 'interactionCreate',
    run: async (interaction, client) => {
        if (interaction.user.bot) return;

        if (interaction.isStringSelectMenu() && interaction.customId === 'robbery_select') {
            console.log('[ROBBERY] robbery_select triggered');
            try {
                await interaction.deferReply({ ephemeral: true });

                const robberyType = interaction.values[0];
                const robbery = robberyTypes[robberyType];

                if (!robbery) {
                    return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**خـطـأ! نـوع الـسـرقـة الـمـخـتـار غـيـر صـالـح.**`)] });
                }

                const guildData = await guildBase.findOne({ guild: interaction.guild.id }) || new guildBase({ guild: interaction.guild.id });
                const check = guildData.joins.find(u => u.user === interaction.user.id);
                if (!check) {
                    return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**يـجـب عـلـيـك تـسـجـيـل الـدخـول بـشـخـصـيـة أولاً**`)] });
                }

                const userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) || new userBase({ guild: interaction.guild.id, user: interaction.user.id });
                const currentCharacter = userData.characters[check.character];

                const playerXP = currentCharacter.robberyXP || 0;
                if (robbery.requiredXP > 0 && playerXP < robbery.requiredXP) {
                    return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setTitle(`مـقـفـلـة!`).setDescription(`**هـذه الـسـرقـة تـتـطـلـب ${robbery.requiredXP} XP لـفـتـحـهـا!**\n\n> **XP الـحـالـي:** ${playerXP}\n> **XP الـمـطـلـوب:** ${robbery.requiredXP}\n\n**اسـرق الـبـقـالـة لـزيـادة XP!**`).setFooter({ text: "South Side" })] });
                }

                const missingItems = checkRequiredItems(currentCharacter.inv, robbery.requiredItems);

                if (missingItems.length > 0) {
                    let missingText = missingItems.map(item => `> ${getItemDisplayName(item.item)}: **${item.required}/${item.current}**`).join('\n');
                    return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setTitle(`الـأدوات الـمـطـلـوبـة`).setDescription(`**لا تـمـتـلـك الـأدوات الـمـطـلـوبـة لـهـذه الـسـرقـة!**\n\n**الـأدوات الـنـاقـصـة:**\n${missingText}`).setFooter({ text: "South Side" })] });
                }

                const reqText = robbery.requiredItems.map(r => `> ${getItemDisplayName(r.item)}: **${r.count}**`).join('\n');
                const confirmEmbed = new Discord.EmbedBuilder()
                    .setColor('#470283')
                    .setTitle(`متطلبات سرقة ${robbery.name}`)
                    .setDescription(`**الأدوات المطلوبة:**\n${reqText}\n\n**اضغط تأكيد لسحب الأدوات والبدء** أو إلغاء لإلغاء العملية.`)
                    .setFooter({ text: 'South Side' });

                const buttons = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder().setCustomId(`robbery_confirm_${robberyType}`).setLabel('تأكيد').setStyle(Discord.ButtonStyle.Success),
                    new Discord.ButtonBuilder().setCustomId(`robbery_cancel_${robberyType}`).setLabel('إلغاء').setStyle(Discord.ButtonStyle.Danger)
                );

                await interaction.editReply({ embeds: [confirmEmbed], components: [buttons] });

                const btnCollector = interaction.channel.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 60000 });

                btnCollector.on('collect', async i => {
                    if (i.user.id !== interaction.user.id) {
                        await i.reply({ content: 'هذه الزرّات ليست لك!', ephemeral: true });
                        return;
                    }

                    await i.deferUpdate();

                    if (i.customId === `robbery_cancel_${robberyType}`) {
                        await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setTitle('تم إلغاء السرقة').setDescription('**ألغيت طلب السرقة.**')], components: [] });
                        btnCollector.stop();
                        return;
                    }

                    if (i.customId === `robbery_confirm_${robberyType}`) {
                        const freshUserData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) || new userBase({ guild: interaction.guild.id, user: interaction.user.id });
                        const freshCharacter = freshUserData.characters[check.character];
                        const stillMissing = checkRequiredItems(freshCharacter.inv, robbery.requiredItems);
                        if (stillMissing.length > 0) {
                            let missingText2 = stillMissing.map(item => `> ${getItemDisplayName(item.item)}: **${item.required}/${item.current}**`).join('\n');
                            await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setTitle('لا تملك الأدوات').setDescription(`**الرجاء توفير الأدوات التالية:**\n${missingText2}`)], components: [] });
                            btnCollector.stop();
                            return;
                        }

                        freshCharacter.inv = removeItems(freshCharacter.inv, robbery.requiredItems);
                        freshUserData.markModified('characters');
                        await freshUserData.save();

                        await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**تـم سحب الأدوات. جـارِ بدء اللغز...**`)], components: [] });
                        await runMemoryGame(interaction, robbery, null, check, freshUserData, freshCharacter, client);

                        btnCollector.stop();
                    }
                });

            } catch (error) {
                console.error('Robbery selection error:', error);
                try {
                    if (!interaction.replied && !interaction.deferred) {
                        await interaction.reply({ content: '**حدث خطأ ما!**', ephemeral: true });
                    } else {
                        await interaction.editReply({ content: '**حدث خطأ ما!**', embeds: [], components: [] });
                    }
                } catch (e) {
                    console.error('Failed to send final error reply:', e);
                }
            }
        }
    }
};