const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");
const { invImage } = require("../../configs/functions");

const LOG_CHANNEL = '1365464948356157512';

module.exports = {
    name: 'interactionCreate',
    run: async (interaction, client) => {
        if (interaction.user.bot) return;

        if (!client.activeTalweet) client.activeTalweet = new Map();

        if (interaction.isButton() && (interaction.customId.startsWith('talweet_accept_') || interaction.customId.startsWith('talweet_reject_'))) {
            const parts = interaction.customId.split('_');
            const action = parts[1];
            const senderId = parts[2];
            const targetId = parts[3];

            if (interaction.user.id !== targetId) {
                return interaction.reply({
                    content: '**:x: - هـذا الـطـلـب لـيـس لـك!**',
                    ephemeral: true
                });
            }

            const talweetKey = `${senderId}_${targetId}`;
            const talweetData = client.activeTalweet.get(talweetKey);

            if (!talweetData) {
                return interaction.reply({
                    content: '**:x: - انـتـهـت صـلاحـيـة هـذا الـطـلـب!**',
                    ephemeral: true
                });
            }

            if (action === 'reject') {
                await interaction.update({
                    embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**✅ تـم رفـض طـلـب الـتـلـويـت!**`)],
                    components: []
                });

                const guild = client.guilds.cache.get(talweetData.guildId);
                const channel = guild?.channels.cache.get(talweetData.channelId);

                if (channel && talweetData.replyMsgId) {
                    try {
                        const replyMsg = await channel.messages.fetch(talweetData.replyMsgId);
                        await replyMsg.edit({
                            embeds: [new Discord.EmbedBuilder()
                                .setColor("#ff0000")
                                .setDescription(`**:x: <@${targetId}> رفـض طـلـب ��لـتـلـويـت!**`)]
                        });
                    } catch (e) { }
                }

                client.activeTalweet.delete(talweetKey);
                return;
            }

            if (action === 'accept') {
                await interaction.update({
                    embeds: [new Discord.EmbedBuilder().setColor("#2ecc71").setDescription(`**✅ تـم قـبـول طـلـب الـتـلـويـت!**`)],
                    components: []
                });

                client.activeTalweet.set(talweetKey, {
                    ...talweetData,
                    accepted: true,
                    messageIds: []
                });

                const guild = client.guilds.cache.get(talweetData.guildId);
                const channel = guild?.channels.cache.get(talweetData.channelId);

                if (!channel) return;

                const targetUserData = await userBase.findOne({ guild: talweetData.guildId, user: targetId });
                const targetChar = targetUserData?.characters?.[talweetData.targetCharacter];

                if (!targetChar || !targetChar.inv || targetChar.inv.length === 0) {
                    client.activeTalweet.delete(talweetKey);
                    await channel.send({
                        embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - حـقـيـبـة <@${targetId}> فـارغـة!**`)]
                    });
                    return;
                }

                const items = targetChar.inv.filter(item => item.count > 0);

                if (items.length === 0) {
                    client.activeTalweet.delete(talweetKey);
                    await channel.send({
                        embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**:x: - حـقـيـبـة <@${targetId}> فـارغـة!**`)]
                    });
                    return;
                }

                const buffer = await invImage(targetChar, client);

                let invText = items.map(item => `> **${item.item}** - الـكـمـيـة: **${item.count}**`).join('\n');

                const invEmbed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle("<:emoji_252:1366866609414869092> تـلـويـت - حـقـيـبـة الـهـدف")
                    .setDescription(`**حـقـيـبـة <@${targetId}>:**

${invText}

**<@${senderId}> اخـتـر الأغـراض الـتـي تـريـد أخـذهـا**`)
                    .setTimestamp()
                    .setFooter({ text: "South Side" });

                if (buffer) {
                    invEmbed.setImage('attachment://inventory.png');
                }

                const options = items.slice(0, 25).map(item => ({
                    label: item.item,
                    description: `الكمية: ${item.count}`,
                    value: item.item
                }));

                const selectMenu = new Discord.StringSelectMenuBuilder()
                    .setCustomId(`talweet_select_${senderId}_${targetId}`)
                    .setPlaceholder('اخـتـر الأغـراض')
                    .setMinValues(1)
                    .setMaxValues(options.length)
                    .addOptions(options);

                const row = new Discord.ActionRowBuilder().addComponents(selectMenu);

                const doneRow = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`talweet_cancel_${senderId}_${targetId}`)
                        .setLabel('إلغاء')
                        .setStyle(Discord.ButtonStyle.Danger)
                );

                const msgOptions = {
                    content: `<@${senderId}>`,
                    embeds: [invEmbed],
                    components: [row, doneRow]
                };

                if (buffer) {
                    msgOptions.files = [{ attachment: buffer, name: 'inventory.png' }];
                }

                const sentMsg = await channel.send(msgOptions);

                const updatedData = client.activeTalweet.get(talweetKey);
                updatedData.messageIds.push(sentMsg.id);
                client.activeTalweet.set(talweetKey, updatedData);
            }
        }

        if (interaction.isStringSelectMenu() && interaction.customId.startsWith('talweet_select_')) {
            const parts = interaction.customId.split('_');
            const senderId = parts[2];
            const targetId = parts[3];

            if (interaction.user.id !== senderId) {
                return interaction.reply({
                    content: '**:x: - هـذا الـطـلـب لـيـس لـك!**',
                    ephemeral: true
                });
            }

            const talweetKey = `${senderId}_${targetId}`;
            const talweetData = client.activeTalweet.get(talweetKey);

            if (!talweetData) {
                return interaction.reply({
                    content: '**:x: - انـتـهـت صـلاحـيـة هـذا الـطـلـب!**',
                    ephemeral: true
                });
            }

            const selectedItems = interaction.values;

            const targetUserData = await userBase.findOne({ guild: talweetData.guildId, user: targetId });
            const targetChar = targetUserData?.characters?.[talweetData.targetCharacter];

            const senderUserData = await userBase.findOne({ guild: talweetData.guildId, user: senderId });
            const senderChar = senderUserData?.characters?.[talweetData.senderCharacter];

            for (const selectedItem of selectedItems) {
                const targetItem = targetChar.inv.find(item => item.item === selectedItem);

                if (!targetItem || targetItem.count <= 0) continue;

                targetItem.count -= 1;
                if (targetItem.count <= 0) {
                    targetChar.inv = targetChar.inv.filter(i => i.item !== selectedItem);
                }

                const senderItem = senderChar.inv.find(item => item.item === selectedItem);
                if (senderItem) {
                    senderItem.count += 1;
                } else {
                    senderChar.inv.push({ item: selectedItem, count: 1 });
                }

                talweetData.takenItems.push(selectedItem);
            }

            targetUserData.markModified('characters');
            await targetUserData.save();

            senderUserData.markModified('characters');
            await senderUserData.save();

            await finishTalweet(interaction, client, talweetData, talweetKey);
        }

        if (interaction.isButton() && interaction.customId.startsWith('talweet_cancel_')) {
            const parts = interaction.customId.split('_');
            const senderId = parts[2];
            const targetId = parts[3];

            if (interaction.user.id !== senderId) {
                return interaction.reply({
                    content: '**:x: - هـذا الـطـلـب لـيـس لـك!**',
                    ephemeral: true
                });
            }

            const talweetKey = `${senderId}_${targetId}`;
            const talweetData = client.activeTalweet.get(talweetKey);

            if (talweetData && talweetData.takenItems && talweetData.takenItems.length > 0) {
                await finishTalweet(interaction, client, talweetData, talweetKey);
            } else {
                const guild = client.guilds.cache.get(talweetData?.guildId);
                const channel = guild?.channels.cache.get(talweetData?.channelId);

                if (channel && talweetData?.messageIds) {
                    for (const msgId of talweetData.messageIds) {
                        try {
                            const msg = await channel.messages.fetch(msgId);
                            await msg.delete();
                        } catch (e) { }
                    }
                }

                try {
                    await interaction.message.delete();
                } catch (e) { }

                if (channel && talweetData?.replyMsgId) {
                    try {
                        const replyMsg = await channel.messages.fetch(talweetData.replyMsgId);
                        await replyMsg.edit({
                            embeds: [new Discord.EmbedBuilder()
                                .setColor("#ff0000")
                                .setDescription(`**:x: تـم إلـغـاء الـتـلـويـت!**`)]
                        });
                    } catch (e) { }
                }

                client.activeTalweet.delete(talweetKey);
            }
        }

        async function finishTalweet(interaction, client, talweetData, talweetKey) {
            const { senderId, targetId, takenItems, guildId, channelId, messageIds, replyMsgId } = talweetData;

            client.activeTalweet.delete(talweetKey);

            let itemsText = takenItems.map(i => `> **${i}** x1`).join('\n');

            const guild = client.guilds.cache.get(guildId);
            const channel = guild?.channels.cache.get(channelId);

            if (channel && messageIds && messageIds.length > 0) {
                for (const msgId of messageIds) {
                    try {
                        const msg = await channel.messages.fetch(msgId);
                        await msg.delete();
                    } catch (e) { }
                }
            }

            try {
                await interaction.message.delete();
            } catch (e) { }

            if (channel && replyMsgId) {
                try {
                    const replyMsg = await channel.messages.fetch(replyMsgId);
                    await replyMsg.edit({
                        embeds: [new Discord.EmbedBuilder()
                            .setColor("#2ecc71")
                            .setDescription(`**✅ تـم تـلـويـت <@${targetId}> بـنـجـاح!**`)]
                    });
                } catch (e) { }
            }

            try {
                const sender = await client.users.fetch(senderId);
                await sender.send({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#2ecc71")
                        .setTitle("<:emoji_252:1366866609414869092> تـم الـتـلـويـت بـنـجـاح!")
                        .setDescription(`**الـهـدف:** <@${targetId}>

**الأغـراض الـمـأخـوذة:**
${itemsText}

**الـعـدد الـكـلـي:** ${takenItems.length} غـرض`)
                        .setTimestamp()
                        .setFooter({ text: "South Side" })]
                });
            } catch (e) { }

            try {
                const target = await client.users.fetch(targetId);
                await target.send({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#e74c3c")
                        .setTitle("<:emoji_252:1366866609414869092> تـم تـلـويـتـك!")
                        .setDescription(`**الـطـالـب:** <@${senderId}>

**الأغـراض الـمـسـروقـة:**
${itemsText}

**الـعـدد الـكـلـي:** ${takenItems.length} غـرض`)
                        .setTimestamp()
                        .setFooter({ text: "South Side" })]
                });
            } catch (e) { }

            const logChannel = guild?.channels.cache.get(LOG_CHANNEL);
            if (logChannel) {
                await logChannel.send({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#e74c3c")
                        .setTitle("لـوق الـتـلـويـت")
                        .setDescription(`**تـم تـلـويـت**

- الـطـالـب: <@${senderId}>
- الـهـدف: <@${targetId}>
- الأغـراض:
${itemsText}
- الـعـدد: **${takenItems.length}**

\`\`South Side\`\``)
                        .setTimestamp()
                        .setFooter({ text: "South Side" })]
                });
            }
        }
    }
};