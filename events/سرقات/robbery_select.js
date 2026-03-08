const Discord = require("discord.js");
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

const robberyTypes = {
    grocery: {
        name: "بـقـالـة",
        minReward: 500,
        maxReward: 2000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }]
    },
    atm: {
        name: "صـراف",
        minReward: 1000,
        maxReward: 3000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }]
    },
    house: {
        name: "بـيـت",
        minReward: 2000,
        maxReward: 5000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }]
    },
    clothing_store: {
        name: "مـحـل مـلابـس",
        minReward: 1000,
        maxReward: 3000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }, { item: "مفك", count: 1 }]
    },
    weapon_store: {
        name: "مـحـل أسـلـحـة",
        minReward: 7000,
        maxReward: 12000,
        requiredItems: [{ item: "فاتح_اقفال", count: 2 }, { item: "مفك", count: 2 }]
    },
    central_bank: {
        name: "بـنـك مـركـزي",
        minReward: 10000,
        maxReward: 15000,
        requiredItems: [{ item: "دريل", count: 1 }, { item: "لابتوب_تهكير", count: 1 }, { item: "فلاش_تهكير", count: 1 }, { item: "مفك", count: 3 }]
    },
    bleto_bank: {
        name: "بـنـك بـلـيـتـو",
        minReward: 8000,
        maxReward: 13000,
        requiredItems: [{ item: "دريل", count: 1 }, { item: "لابتوب_تهكير", count: 1 }, { item: "فلاش_تهكير", count: 1 }, { item: "مفك", count: 3 }]
    },
    sandy_bank: {
        name: "بـنـك سـانـدي",
        minReward: 8000,
        maxReward: 13000,
        requiredItems: [{ item: "دريل", count: 1 }, { item: "لابتوب_تهكير", count: 1 }, { item: "فلاش_تهكير", count: 1 }, { item: "مفك", count: 3 }]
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

function generateButtonPuzzle() {
    const sequence = [];
    const buttons = [];
    const labels = ['1', '2', '3', '4', '5', '6'];
    const shuffledLabels = labels.sort(() => 0.5 - Math.random());

    for (let i = 0; i < 4; i++) {
        sequence.push(shuffledLabels[i]);
    }

    const allButtons = labels.map(label => 
        new Discord.ButtonBuilder()
            .setCustomId(`puzzle_${label}`)
            .setLabel(label)
            .setStyle(Discord.ButtonStyle.Secondary)
    );

    return { sequence, buttons: allButtons };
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

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
	        if (!interaction.isStringSelectMenu()) return;
	        if (interaction.customId !== 'robbery_select') return;
	
	        try {
	            await interaction.deferReply({ ephemeral: true });
	        } catch (e) {
	            console.error("Defer Reply Error:", e);
	            return; // الخروج إذا فشل الرد الأولي
	        }
	
	        try {
            const robberyType = interaction.values[0];
            const robbery = robberyTypes[robberyType];

            if (!robbery) {
                return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**خـطـأ! نـوع الـسـرقـة الـمـخـتـار غـيـر صـالـح.**`)] });
            }

            let guildData = await guildBase.findOne({ guild: interaction.guild.id });
            if (!guildData) {
                guildData = new guildBase({ guild: interaction.guild.id });
                await guildData.save();
            }

            const check = guildData.joins.find(u => u.user === interaction.user.id);
            if (!check) {
                return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**يـجـب عـلـيـك تـسـجـيـل الـدخـول بـشـخـصـيـة أولاً**`)] });
            }

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!userData) {
                userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id });
                await userData.save();
            }

            const currentCharacter = userData.characters[check.character];
            const missingItems = checkRequiredItems(currentCharacter.inv, robbery.requiredItems);

            if (missingItems.length > 0) {
                let missingText = missingItems.map(item => `> ${getItemDisplayName(item.item)}: **${item.current}/${item.required}**`).join('\n');
                return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setTitle(`الـأدوات الـمـطـلـوبـة`).setDescription(`**لا تـمـتـلـك الـأدوات الـمـطـلـوبـة لـهـذه الـسـرقـة!**\n\n**الـأدوات الـنـاقـصـة:**\n${missingText}\n\n**الـأدوات الـمـطـلـوبـة:**\n${robbery.requiredItems.map(item => `> ${getItemDisplayName(item.item)}: **${item.count}**`).join('\n')}`).setFooter({ text: "South Side" })] });
            }

            currentCharacter.inv = removeItems(currentCharacter.inv, robbery.requiredItems);
            await userData.save();

            const { sequence, buttons } = generateButtonPuzzle();
            const row1 = new Discord.ActionRowBuilder().addComponents(buttons.slice(0, 3));
            const row2 = new Discord.ActionRowBuilder().addComponents(buttons.slice(3, 6));

            try {
                const dmEmbed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`سـرقـة ${robbery.name}`)
                    .setDescription(`**لـغـز الأزرار**\n\nعـلـيـك الـضـغـط عـلـى **4 أزرار** بـالـتـرتـيـب الـصـحـيـح لـفـتـح الـخـزنـة.\n> **الـتـرتـيـب هـو: ${sequence.join(', ')}**\n\nلـديـك **60 ثـانـيـة** لـلـضـغـط عـلـى الأزرار بـالـتـرتـيـب.`)
                    .setImage("https://media.discordapp.net/attachments/1169330172559114302/1169330209934225438/New_Project_3_C38B41E.png?ex=65550797&is=65429297&hm=18c53131e59599553761159383f28453805445d132a613f01b1a84e49ef95394&=&width=1440&height=410")
                    .setFooter({ text: "South Side" })
                    .setTimestamp();

                const dmMessage = await interaction.user.send({ embeds: [dmEmbed], components: [row1, row2] });

                await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**تـم سـحـب الـأدوات وإرسـال الـلـغـز فـي الـخـاص!**\n\n**الـأدوات الـمـسـحـوبـة:**\n${robbery.requiredItems.map(item => `> ${getItemDisplayName(item.item)}: **${item.count}**`).join('\n')}`)] });

                const collector = dmMessage.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 60000 });
                let userSequence = [];

                collector.on('collect', async i => {
                    await i.deferUpdate();
                    userSequence.push(i.customId.split('_')[1]);

                    if (userSequence.length === sequence.length) {
                        collector.stop();
                    }
                });

                collector.on('end', async collected => {
                    const isCorrect = userSequence.length === sequence.length && userSequence.every((val, index) => val === sequence[index]);

                    if (isCorrect) {
                        const reward = Math.floor(Math.random() * (robbery.maxReward - robbery.minReward + 1)) + robbery.minReward;
                        let rewardGranted = false;

                        const successEmbed = new Discord.EmbedBuilder().setColor("#00ff00").setTitle(`نـجـحـت الـسـرقـة!`).setDescription(`**تـم إتـمـام سـرقـة ${robbery.name} بـنـجـاح!**\n\nالـمـكـافـأة: **${reward.toLocaleString()}$**\nالـشـخـصـيـة: **${check.character + 1}**\n\n**تـم إرسـال اسـتـدعـاء لـلـشـرطـة!**`).setFooter({ text: "South Side" }).setTimestamp();
                        await dmMessage.channel.send({ embeds: [successEmbed] });

                        const confirmEmbed = new Discord.EmbedBuilder().setColor("#470283").setDescription(`**الـرجـاء إرسـال صـورة تـأكـيـد الـسـرقـة خـلال 60 ثـانـيـة**`);
                        await dmMessage.channel.send({ embeds: [confirmEmbed] });

                        const imageCollector = dmMessage.channel.createMessageCollector({ filter: m => m.author.id === interaction.user.id && (m.attachments.size > 0 || m.content.startsWith('http')), time: 60000, max: 1 });

                        imageCollector.on('collect', async (imgMessage) => {
                            let imageUrl = imgMessage.attachments.first()?.url || imgMessage.content;
                            userData.characters[check.character].cash += reward;
                            await userData.save();
                            rewardGranted = true;

                            await imgMessage.reply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**تـم اسـتـلام صـورة الـتـأكـيـد! تـم إضـافـة الـمـكـافـأة.**`)] });

                            client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robbery.name, reward: reward, success: true, imageUrl: imageUrl });
                        });

                        imageCollector.on('end', async (collected) => {
                            if (collected.size === 0 && !rewardGranted) {
                                const failEmbed = new Discord.EmbedBuilder().setColor("#ff0000").setTitle(`فـشـلـت الـسـرقـة!`).setDescription(`**انـتـهـى الـوقـت! لـم يـتـم إرسـال صـورة الـتـأكـيـد.**\n\n> لـم يـتـم إضـافـة الـمـكـافـأة.\n\n**تـم إرسـال اسـتـدعـاء لـلـشـرطـة!**\n**تـم خـسـارة الـأدوات الـمـسـتـخـدمـة!**`).setFooter({ text: "South Side" }).setTimestamp();
                                await dmMessage.channel.send({ embeds: [failEmbed] });
                                client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robbery.name, reward: 0, success: false, imageUrl: null });
                            }
                        });

                    } else {
                        const failEmbed = new Discord.EmbedBuilder().setColor("#ff0000").setTitle(`فـشـلـت الـسـرقـة!`).setDescription(`**فـشـلـت فـي حـل الـلـغـز!**\n\n> الـتـرتـيـب الـصـحـيـح كـان: \`${sequence.join(', ')}\`\n> الـتـرتـيـب الـذي أدخـلـتـه: \`${userSequence.join(', ') || "لا شيء"}\`\n\n**تـم إرسـال اسـتـدعـاء لـلـشـرطـة!**\n**تـم خـسـارة الـأدوات الـمـسـتـخـدمـة!**`).setFooter({ text: "South Side" }).setTimestamp();
                        await dmMessage.channel.send({ embeds: [failEmbed] });
                        client.emit('robbery_completed', { guild: interaction.guild, user: interaction.user, character: check.character + 1, robberyType: robbery.name, reward: 0, success: false, imageUrl: null });
                    }
                    await dmMessage.edit({ components: [] });
                });

            } catch (error) {
                console.error("DM Error:", error);
                currentCharacter.inv.push(...robbery.requiredItems);
                await userData.save();
                await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**لا يـمـكـن إرسـال رسـالـة خـاصـة لـك! تـأكـد مـن فـتـح الـرسـائـل الـخـاصـة**\n\n**تـم إرجـاع الـأدوات إلـى حـقـيـبـتـك**`)] });
            }

	        } catch (error) {
	            console.error('Robbery selection error:', error);
	            // إرسال رسالة خطأ مفصلة إلى الكونسول
	            console.error('Detailed Robbery Error:', error.stack);
	            
	            // محاولة إرسال رسالة خطأ للمستخدم
	            try {
	                await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**خـطـأ فـي الـنـظـام!**\n\n**حـدث خـطـأ أثـنـاء مـعـالـجـة الـسـرقـة. يـرجـى إبـلاغ الإدارة.**`)] });
	            } catch (e) {
	                console.error('Failed to send error reply:', e);
	            }
	        }
    }
};
