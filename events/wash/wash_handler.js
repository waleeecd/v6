const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

const LOG_CHANNEL = '1365464948356157512';

const washLocations = [
    'https://i.imgur.com/CiuZFiO.png',
    'https://i.imgur.com/CiuZFiO.png',
    'https://i.imgur.com/CiuZFiO.png',
    'https://i.imgur.com/CiuZFiO.png',
    'https://i.imgur.com/CiuZFiO.png',
];

const WASHER_BREAK_LIMIT = 60;
const WASH_TIME_PER_ROLL = 30000;
const REWARD_MIN = 100;
const REWARD_MAX = 180;

module.exports = {
    name: 'interactionCreate',
    run: async (interaction, client) => {
        if (interaction.user.bot) return;

        if (!client.activeWash) client.activeWash = new Map();

        if (interaction.isStringSelectMenu() && interaction.customId === 'wash_select') {
            try {
                const selected = interaction.values[0];

                if (selected === 'wash_reset') {
                    return interaction.reply({
                        embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**🔄 تـم إعـادة تـعـيـيـن الـقـائـمـة، يـمـكـنـك الاخـتـيـار مـرة أخـرى**`)],
                        flags: Discord.MessageFlags.Ephemeral
                    });
                }

                if (selected === 'wash_start') {
                    await interaction.deferReply({ ephemeral: true });

                    if (client.activeWash.has(interaction.user.id)) {
                        return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لـديـك عـمـلـيـة غـسـيـل قـيـد الـتـنـفـيـذ حـالـيـاً!**`)] });
                    }

                    const guildData = await guildBase.findOne({ guild: interaction.guild.id });
                    const check = guildData?.joins?.find(u => u.user === interaction.user.id);

                    if (!check) {
                        return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**يـجـب عـلـيـك تـسـجـيـل الـدخـول بـشـخـصـيـة أولاً**`)] });
                    }

                    const userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                    const currentCharacter = userData?.characters?.[check.character];

                    if (!currentCharacter) {
                        return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لـم يـتـم الـعـثـور عـلـى الـشـخـصـيـة!**`)] });
                    }

                    if (currentCharacter.cuffed === true) {
                        return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا يـمـكـنـك غـسـيـل الأمـوال وأنـت مـكـلـبـش!**`)] });
                    }

                    const washerItem = currentCharacter.inv.find(item => item.item.toLowerCase() === 'غسالة');
                    const cashRollItem = currentCharacter.inv.find(item => item.item.toLowerCase() === 'كاش_رول');
                    const cashRollCount = cashRollItem?.count || 0;

                    if (!washerItem || washerItem.count <= 0) {
                        return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا تـمـتـلـك <:gsalh_se3:1459262038609232024> غـسـالـة!**`)] });
                    }

                    if (cashRollCount <= 0) {
                        return await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا تـمـتـلـك <:cash_se3:1459263040699633724> كـاش رول!**`)] });
                    }

                    const washerUsage = currentCharacter.washerUsage || 0;
                    const remainingUntilBreak = WASHER_BREAK_LIMIT - washerUsage;

                    const confirmEmbed = new Discord.EmbedBuilder()
                        .setColor('#470283')
                        .setTitle(`<:emoji_252:1366866609414869092> تـأكـيـد غـسـيـل الأمـوال`)
                        .setDescription(`**<:gsalh_se3:1459262038609232024> الـغـسـالـة: مـتـوفـرة**
**<:cash_se3:1459263040699633724> كـاش رول: ${cashRollCount}**

**🔧 اسـتـخـدام الـغـسـالـة: ${washerUsage}/${WASHER_BREAK_LIMIT}**
**⚠️ بـاقـي ${remainingUntilBreak} قـبـل مـا تـنـكـسـر**`)
                        .setFooter({ text: 'South Side' });

                    const buttons = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder().setCustomId('wash_confirm').setLabel('تأكيد').setStyle(Discord.ButtonStyle.Success),
                        new Discord.ButtonBuilder().setCustomId('wash_cancel').setLabel('إلغاء').setStyle(Discord.ButtonStyle.Danger)
                    );

                    await interaction.editReply({ embeds: [confirmEmbed], components: [buttons] });

                    const btnCollector = interaction.channel.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 60000 });

                    btnCollector.on('collect', async i => {
                        if (i.user.id !== interaction.user.id) {
                            await i.reply({ content: '**:x: - هـذا الـتـفـاعـل لـيـس لـك!**', ephemeral: true });
                            return;
                        }

                        if (i.customId === 'wash_cancel') {
                            await i.update({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**:x: - تـم إلـغـاء الـعـمـلـيـة**')], components: [] });
                            btnCollector.stop();
                            return;
                        }

                        if (i.customId === 'wash_confirm') {
                            btnCollector.stop();

                            const randomLocation = washLocations[Math.floor(Math.random() * washLocations.length)];

                            const locationEmbed = new Discord.EmbedBuilder()
                                .setColor("#470283")
                                .setTitle("<:emoji_252:1366866609414869092> مـهـمـة غـسـيـل الأمـوال")
                                .setDescription(`**📌 الـرجـاء الـتـوجـه إلـى الـمـوقـع الـمـحـدد**
**⏰ لـديـك 15 دقـيـقـة قـبـل إلـغـاء الـمـهـمـة**
**📸 سـيـتـم طـلـب صـورة إثـبـات الـوصـول**`)
                                .setImage(randomLocation)
                                .setTimestamp()
                                .setFooter({ text: "South Side" });

                            const arrivedRow = new Discord.ActionRowBuilder().addComponents(
                                new Discord.ButtonBuilder().setCustomId("wash_arrived").setLabel("تم الوصول").setStyle(Discord.ButtonStyle.Success)
                            );

                            await i.update({ embeds: [locationEmbed], components: [arrivedRow] });

                            const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL);
                            if (logChannel) {
                                const logEmbed = new Discord.EmbedBuilder()
                                    .setColor("#f39c12")
                                    .setTitle("لـوق غـسـيـل الأمـوال")
                                    .setDescription(`**تـم بـدء عـمـلـيـة غـسـيـل جـديـدة**

- الـعـضـو: ${interaction.user}
- الآيـدي: **${interaction.user.id}**
- كـاش رول: **${cashRollCount}**
- الـغـسـالـة: **${washerUsage}/${WASHER_BREAK_LIMIT}**
- الـحـالـة: **بـدأت الـمـهـمـة**

\`\`South Side\`\``)
                                    .setImage(randomLocation)
                                    .setTimestamp()
                                    .setFooter({ text: "South Side" });

                                logChannel.send({ embeds: [logEmbed] });
                            }

                            const timeout = setTimeout(async () => {
                                client.activeWash.delete(interaction.user.id);
                                try { await interaction.user.send({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**⏰ انـتـهـى الـوقـت! تـم إلـغـاء عـمـلـيـة الـغـسـيـل.**')] }); } catch (e) { }
                            }, 15 * 60 * 1000);

                            client.activeWash.set(interaction.user.id, { timeout, guildId: interaction.guild.id, locationImage: randomLocation, character: check.character });
                        }
                    });

                    btnCollector.on('end', async (collected, reason) => {
                        if (reason === 'time' && collected.size === 0) {
                            await interaction.editReply({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**⏰ انـتـهـى الـوقـت!**')], components: [] }).catch(() => { });
                        }
                    });
                }

            } catch (error) {
                console.error('Wash selection error:', error);
                try {
                    if (!interaction.replied && !interaction.deferred) {
                        await interaction.reply({ content: '**حـدث خـطـأ مـا!**', ephemeral: true });
                    } else {
                        await interaction.editReply({ content: '**حـدث خـطـأ مـا!**', embeds: [], components: [] });
                    }
                } catch (e) { }
            }
        }

        if (interaction.isButton() && interaction.customId === 'wash_arrived') {
            try {
                if (!client.activeWash.has(interaction.user.id)) {
                    return interaction.reply({ embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - لا يـوجـد لـديـك عـمـلـيـة غـسـيـل نـشـطـة!**`)], flags: Discord.MessageFlags.Ephemeral });
                }

                const washData = client.activeWash.get(interaction.user.id);
                clearTimeout(washData.timeout);

                await interaction.update({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**📩 تـم إرسـال الـتـعـلـيـمـات فـي الـخـاص، افـتـح الـخـاص بـسـرعـة!**`)], components: [] });

                const dmPrompt = new Discord.EmbedBuilder()
                    .setColor('#470283')
                    .setTitle(`<:emoji_252:1366866609414869092> غـسـيـل الأمـوال`)
                    .setDescription('**📸 أرسـل صـورة إثـبـات الـوصـول لـلـمـوقـع خـلال دقـيـقـتـيـن**');

                const dmMessage = await interaction.user.send({ embeds: [dmPrompt] });
                const dmChannel = dmMessage.channel;

                const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL);

                const photoCollector = dmChannel.createMessageCollector({ filter: m => m.author.id === interaction.user.id && m.attachments.size > 0, time: 120000, max: 1 });

                photoCollector.on('collect', async (photoMsg) => {
                    const userPhotoUrl = photoMsg.attachments.first().url;

                    if (logChannel) {
                        const logEmbed = new Discord.EmbedBuilder()
                            .setColor("#3498db")
                            .setTitle("لـوق غـسـيـل الأمـوال")
                            .setDescription(`**تـم اسـتـلام صـورة الـوصـول**

- الـعـضـو: ${interaction.user}
- الآيـدي: **${interaction.user.id}**
- الـحـالـة: **وصـل لـلـمـوقـع**

\`\`South Side\`\``)
                            .setTimestamp()
                            .setFooter({ text: "South Side" });

                        await logChannel.send({
                            embeds: [logEmbed],
                            files: [
                                { attachment: washData.locationImage, name: 'location.png' },
                                { attachment: userPhotoUrl, name: 'user_arrival.png' }
                            ]
                        });
                    }

                    const freshUserData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                    const freshChar = freshUserData?.characters?.[washData.character];
                    const freshCashRoll = freshChar.inv.find(item => item.item.toLowerCase() === 'كاش_رول');
                    const freshCashCount = freshCashRoll?.count || 0;
                    const washerUsage = freshChar.washerUsage || 0;
                    const remainingUntilBreak = WASHER_BREAK_LIMIT - washerUsage;
                    const maxCanWash = Math.min(freshCashCount, remainingUntilBreak);

                    if (maxCanWash <= 0) {
                        client.activeWash.delete(interaction.user.id);
                        return dmChannel.send({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription(`**:x: - لا يـمـكـنـك الـغـسـيـل!**

**<:cash_se3:1459263040699633724> كـاش رول: ${freshCashCount}**
**🔧 الـغـسـالـة: ${washerUsage}/${WASHER_BREAK_LIMIT}**`)] });
                    }

                    const modal = new Discord.ModalBuilder()
                        .setCustomId('wash_amount_modal')
                        .setTitle('غسيل الأموال');

                    const amountInput = new Discord.TextInputBuilder()
                        .setCustomId('wash_amount_input')
                        .setLabel(`كم كاش رول تبي تغسل؟ (أقصى: ${maxCanWash})`)
                        .setStyle(Discord.TextInputStyle.Short)
                        .setPlaceholder(`أدخل رقم من 1 إلى ${maxCanWash}`)
                        .setRequired(true)
                        .setMinLength(1)
                        .setMaxLength(4);

                    const row = new Discord.ActionRowBuilder().addComponents(amountInput);
                    modal.addComponents(row);

                    const modalBtn = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder()
                            .setCustomId('wash_open_modal')
                            .setLabel('أدخل الكمية')
                            .setStyle(Discord.ButtonStyle.Primary)
                    );

                    const amountEmbed = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setTitle("<:emoji_252:1366866609414869092> غـسـيـل الأمـوال")
                        .setDescription(`**✅ تـم اسـتـلام صـورة الـوصـول**

**<:cash_se3:1459263040699633724> لـديـك: ${freshCashCount} كـاش رول**
**🔧 الـغـسـالـة: ${washerUsage}/${WASHER_BREAK_LIMIT}**
**⚠️ أقـصـى كـمـيـة: ${maxCanWash}**

**اضـغـط الـزر لإدخـال الـكـمـيـة**`)
                        .setFooter({ text: "South Side" });

                    const modalMsg = await dmChannel.send({ embeds: [amountEmbed], components: [modalBtn] });

                    client.activeWash.set(interaction.user.id, {
                        ...washData,
                        maxCanWash,
                        freshCashCount,
                        washerUsage,
                        userPhotoUrl,
                        modalMsg
                    });
                });

                photoCollector.on('end', (collected, reason) => {
                    if (collected.size === 0) {
                        dmChannel.send({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**⏰ انـتـهـى الـوقـت ولـم تـرسـل صـورة الـوصـول!**')] });
                        client.activeWash.delete(interaction.user.id);
                    }
                });

            } catch (dmError) {
                console.error('Wash DM error:', dmError);
                client.activeWash.delete(interaction.user.id);
            }
        }

        if (interaction.isButton() && interaction.customId === 'wash_open_modal') {
            if (!client.activeWash.has(interaction.user.id)) {
                return interaction.reply({ content: '**:x: - انـتـهـت الـعـمـلـيـة!**', ephemeral: true });
            }

            const washData = client.activeWash.get(interaction.user.id);

            const modal = new Discord.ModalBuilder()
                .setCustomId('wash_amount_modal')
                .setTitle('غسيل الأموال');

            const amountInput = new Discord.TextInputBuilder()
                .setCustomId('wash_amount_input')
                .setLabel(`كم كاش رول تبي تغسل؟ (أقصى: ${washData.maxCanWash})`)
                .setStyle(Discord.TextInputStyle.Short)
                .setPlaceholder(`أدخل رقم من 1 إلى ${washData.maxCanWash}`)
                .setRequired(true)
                .setMinLength(1)
                .setMaxLength(4);

            const row = new Discord.ActionRowBuilder().addComponents(amountInput);
            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        if (interaction.isModalSubmit() && interaction.customId === 'wash_amount_modal') {
            if (!client.activeWash.has(interaction.user.id)) {
                return interaction.reply({ content: '**:x: - انـتـهـت الـعـمـلـيـة!**', ephemeral: true });
            }

            const washData = client.activeWash.get(interaction.user.id);
            const amountStr = interaction.fields.getTextInputValue('wash_amount_input');
            const amount = parseInt(amountStr);

            if (isNaN(amount) || amount <= 0) {
                return interaction.reply({ content: '**:x: - أدخـل رقـم صـحـيـح!**', ephemeral: true });
            }

            if (amount > washData.maxCanWash) {
                return interaction.reply({
                    embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription(`**:x: - الـعـدد يـتـجـاوز الـحـد!**

**🔧 أقـصـى كـمـيـة: ${washData.maxCanWash}**
**⚠️ حـط عـدد أقـل**`)],
                    ephemeral: true
                });
            }

            await interaction.deferUpdate();

            const dmChannel = interaction.channel;
            const logChannel = interaction.client.guilds.cache.get(washData.guildId)?.channels.cache.get(LOG_CHANNEL);

            let remaining = amount;
            let totalReward = 0;
            let currentWasherUsage = washData.washerUsage;

            const progressEmbed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setTitle("🧺 جـاري غـسـيـل الأمـوال...")
                .setDescription(`**<:cash_se3:1459263040699633724> الـكـمـيـة: ${amount}**
**⏳ الـوقـت الـمـتـوقـع: ${(amount * 30)} ثـانـيـة**

**📊 الـتـقـدم: 0/${amount}**
**🔧 الـغـسـالـة: ${currentWasherUsage}/${WASHER_BREAK_LIMIT}**`)
                .setFooter({ text: "South Side" });

            const progressMsg = await dmChannel.send({ embeds: [progressEmbed] });

            if (washData.modalMsg) {
                await washData.modalMsg.edit({ embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription('**🧺 جـاري الـغـسـيـل...**')], components: [] }).catch(() => {});
            }

            const washInterval = setInterval(async () => {
                remaining--;
                currentWasherUsage++;
                let reward = Math.floor(Math.random() * (REWARD_MAX - REWARD_MIN + 1)) + REWARD_MIN;
                totalReward += reward;

                let completed = amount - remaining;
                let washerBroken = currentWasherUsage >= WASHER_BREAK_LIMIT;

                const updatedEmbed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle("🧺 جـاري غـسـيـل الأمـوال...")
                    .setDescription(`**<:cash_se3:1459263040699633724> الـكـمـيـة: ${amount}**

**📊 الـتـقـدم: ${completed}/${amount}**
**💰 الـمـكـسـب: ${totalReward}$**
**⏳ الـبـاقـي: ${remaining}**
**🔧 الـغـسـالـة: ${currentWasherUsage}/${WASHER_BREAK_LIMIT}**${washerBroken ? '\n\n**💔 الـغـسـالـة انـكـسـرت!**' : ''}`)
                    .setFooter({ text: "South Side" });

                await progressMsg.edit({ embeds: [updatedEmbed] }).catch(() => { });

                if (remaining <= 0 || washerBroken) {
                    clearInterval(washInterval);

                    const finalUserData = await userBase.findOne({ guild: washData.guildId, user: interaction.user.id });
                    const finalChar = finalUserData?.characters?.[washData.character];
                    const finalCashRoll = finalChar.inv.find(item => item.item.toLowerCase() === 'كاش_رول');
                    const finalWasher = finalChar.inv.find(item => item.item.toLowerCase() === 'غسالة');

                    const usedAmount = amount - remaining;

                    if (finalCashRoll) {
                        finalCashRoll.count -= usedAmount;
                        if (finalCashRoll.count <= 0) {
                            finalChar.inv = finalChar.inv.filter(i => i.item.toLowerCase() !== 'كاش_رول');
                        }
                    }

                    if (washerBroken) {
                        if (finalWasher) {
                            finalWasher.count -= 1;
                            if (finalWasher.count <= 0) {
                                finalChar.inv = finalChar.inv.filter(i => i.item.toLowerCase() !== 'غسالة');
                            }
                        }
                        finalChar.washerUsage = 0;
                    } else {
                        finalChar.washerUsage = currentWasherUsage;
                    }

                    finalChar.cash = (finalChar.cash || 0) + totalReward;

                    finalUserData.markModified('characters');
                    await finalUserData.save();

                    const finalPhotoEmbed = new Discord.EmbedBuilder()
                        .setColor('#470283')
                        .setTitle(`<:emoji_252:1366866609414869092> إرسـال صـورة الـمـوقـع`)
                        .setDescription('**📸 أرسـل صـورة مـوقـعـك خـلال دقـيـقـتـيـن لإتـمـام الـعـمـلـيـة**');

                    await dmChannel.send({ embeds: [finalPhotoEmbed] });

                    const finalPhotoCollector = dmChannel.createMessageCollector({ filter: msg => msg.author.id === interaction.user.id && msg.attachments.size > 0, time: 120000, max: 1 });

                    finalPhotoCollector.on('collect', async (finalPhoto) => {
                        const finalPhotoUrl = finalPhoto.attachments.first().url;
                        const newRemaining = WASHER_BREAK_LIMIT - currentWasherUsage;

                        let successDesc = `**<:cash_se3:1459263040699633724> تـم غـسـل: ${usedAmount} كـاش رول**
**💰 الـمـكـسـب: ${totalReward}$**
**💵 رصـيـدك: ${finalChar.cash}$**`;

                        if (washerBroken) {
                            successDesc += `\n\n**💔 الـغـسـالـة انـكـسـرت!**`;
                        } else {
                            successDesc += `\n\n**🔧 الـغـسـالـة: ${currentWasherUsage}/${WASHER_BREAK_LIMIT}**
**⚠️ بـاقـي ${newRemaining} قـبـل مـا تـنـكـسـر**`;
                        }

                        const successEmbed = new Discord.EmbedBuilder()
                            .setColor("#2ecc71")
                            .setTitle("✅ تـمـت الـعـمـلـيـة بـنـجـاح!")
                            .setDescription(successDesc)
                            .setFooter({ text: "South Side" });

                        await dmChannel.send({ embeds: [successEmbed] });

                        if (logChannel) {
                            const finalLogEmbed = new Discord.EmbedBuilder()
                                .setColor("#2ecc71")
                                .setTitle("لـوق غـسـيـل الأمـوال")
                                .setDescription(`**تـم إتـمـام عـمـلـيـة غـسـيـل**

- الـعـضـو: ${interaction.user}
- الآيـدي: **${interaction.user.id}**
- الـكـمـيـة: **${usedAmount} كـاش رول**
- الـمـكـسـب: **${totalReward}$**
- الـغـسـالـة: **${washerBroken ? 'انـكـسـرت 💔' : `${currentWasherUsage}/${WASHER_BREAK_LIMIT}`}**
- الـحـالـة: **نـاجـحـة ✅**

\`\`South Side\`\``)
                                .setTimestamp()
                                .setFooter({ text: "South Side" });

                            await logChannel.send({
                                embeds: [finalLogEmbed],
                                files: [
                                    { attachment: washData.locationImage, name: 'location.png' },
                                    { attachment: finalPhotoUrl, name: 'user_final.png' }
                                ]
                            });
                        }

                        client.activeWash.delete(interaction.user.id);
                    });

                    finalPhotoCollector.on('end', async (collected, reason) => {
                        if (collected.size === 0) {
                            const revertUserData = await userBase.findOne({ guild: washData.guildId, user: interaction.user.id });
                            const revertChar = revertUserData?.characters?.[washData.character];
                            revertChar.cash = (revertChar.cash || 0) - totalReward;
                            revertUserData.markModified('characters');
                            await revertUserData.save();

                            await dmChannel.send({ embeds: [new Discord.EmbedBuilder().setColor('#ff0000').setDescription('**⏰ انـتـهـى الـوقـت! تـم إلـغـاء الـعـمـلـيـة ولـم تـحـصـل عـلـى الـفـلـوس.**')] });

                            if (logChannel) {
                                const failLogEmbed = new Discord.EmbedBuilder()
                                    .setColor("#ff0000")
                                    .setTitle("لـوق غـسـيـل الأمـوال")
                                    .setDescription(`**فـشـلـت عـمـلـيـة غـسـيـل**

- الـعـضـو: ${interaction.user}
- الآيـدي: **${interaction.user.id}**
- الـسـبـب: **لـم يـرسـل صـورة الـمـوقـع**
- الـحـالـة: **فـاشـلـة ❌**

\`\`South Side\`\``)
                                    .setTimestamp()
                                    .setFooter({ text: "South Side" });

                                await logChannel.send({ embeds: [failLogEmbed] });
                            }

                            client.activeWash.delete(interaction.user.id);
                        }
                    });
                }
            }, WASH_TIME_PER_ROLL);
        }
    }
};