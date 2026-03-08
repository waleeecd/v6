const Discord = require('discord.js');
const guildBase = require('../../Database/guildBase');
const { logs, baseUrl } = require("../../configs/info.json");
const { generateTranscript } = require('../../utils/transcriptGenerator');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId === "ticketClose") {
            if (!interaction.channel.topic) {
                return interaction.reply({ content: `❌ | حدث خطأ، لا يمكن العثور على معلومات التذكرة.`, ephemeral: true });
            }
            let [user] = interaction.channel.topic.split(" | ");
            let db = await guildBase.findOne({ guild: interaction.guild.id }) || await guildBase.create({ guild: interaction.guild.id });

            const allowedRole = "1365464138549297192";
            if (!interaction.member.roles.cache.has(allowedRole)) {
                return interaction.reply({ content: `❌ | لا يمكنك إغلاق التذكرة، فقط المصرح لهم يمكنهم ذلك.`, ephemeral: true });
            }

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId('confirmClose')
                    .setLabel('تـأكـيـد الإغـلاق')
                    .setStyle(Discord.ButtonStyle.Danger),

                new Discord.ButtonBuilder()
                    .setCustomId('cancelClose')
                    .setLabel('إلـغـاء')
                    .setStyle(Discord.ButtonStyle.Secondary)
            );

            return interaction.reply({
                content: "**هل أنت متأكد من إغلاق التذكرة؟**",
                components: [row],
                ephemeral: true
            });
        }

        if (interaction.customId === "cancelClose") {
            await interaction.update({
                content: "**تم إلغاء عملية الإغلاق.**",
                components: []
            });
        }

        if (interaction.customId === "confirmClose") {
            if (!interaction.channel.topic) {
                return interaction.update({ content: `❌ | حدث خطأ، لا يمكن العثور على معلومات التذكرة.`, components: [] });
            }
            let [user] = interaction.channel.topic.split(" | ");
            let db = await guildBase.findOne({ guild: interaction.guild.id }) || await guildBase.create({ guild: interaction.guild.id });

            let index = db.claimed.findIndex(c => c.id === interaction.channel.id);
            const claimedOwner = index === -1 ? "لا يوجد" : `<@${db.claimed[index].user}>`;
            const claimedOwnerName = index === -1 ? "لا يوجد" : (interaction.guild.members.cache.get(db.claimed[index].user)?.displayName || "غير معروف");

            if (index !== -1) {
                db.claimed.splice(index, 1);
                await db.save();
            }

            await interaction.update({ content: "جاري إغلاق التذكرة...", components: [] });
            await interaction.channel.send({ content: `🔒 - سيتم إغلاق التذكرة خلال 3 ثوانٍ بواسطة: ${interaction.user}` });

            setTimeout(async () => {
                try {
                    const categoryId = "1365464940793565324";
                    const adminRoleId = "1365464094672420884";
                    const specialRoleId = "1367616970777694219";

                    await interaction.guild.roles.fetch();

                    await interaction.channel.setParent(categoryId, { lockPermissions: false });

                    const overwrites = [
                        {
                            id: interaction.guild.roles.everyone.id,
                            deny: ['ViewChannel']
                        }
                    ];

                    if (interaction.guild.roles.cache.has(adminRoleId)) {
                        overwrites.push({ id: adminRoleId, allow: ['ViewChannel'] });
                    }
                    if (interaction.guild.roles.cache.has(specialRoleId)) {
                        overwrites.push({ id: specialRoleId, allow: ['ViewChannel'] });
                    }

                    await interaction.channel.permissionOverwrites.set(overwrites);

                    await interaction.channel.send({ content: `✅ - تم إغلاق التذكرة بواسطة: ${interaction.user}` });

                    const deleteRow = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder()
                            .setCustomId("deleteTicket")
                            .setLabel("حـذف الـتـذكـرة")
                            .setStyle(Discord.ButtonStyle.Danger)
                    );

                    await interaction.channel.send({
                        content: "📌 | التذكرة تم نقلها إلى الأرشيف.",
                        components: [],
                    });

                    await interaction.channel.send({
                        content: "**⚠️ فقط الإداري يمكنه مشاهدة هذا الزر**",
                        components: [deleteRow],
                        allowedMentions: { parse: [] }
                    });

                    // جمع الرسائل من القناة
                    let allMessages = [];
                    let lastId;
                    while (true) {
                        const fetched = await interaction.channel.messages.fetch({ limit: 100, ...(lastId && { before: lastId }) });
                        if (fetched.size === 0) break;
                        allMessages.push(...fetched.values());
                        lastId = fetched.last().id;
                        if (fetched.size < 100) break;
                    }
                    allMessages.reverse();

                    const ticketUser = interaction.guild.members.cache.get(user)?.displayName || "غير معروف";
                    const transcriptId = generateTranscript(interaction.channel, allMessages, {
                        user: ticketUser,
                        claimedOwner: claimedOwnerName,
                        closedBy: interaction.user.displayName
                    });

                    const transcriptUrl = `${baseUrl}/transcript/${transcriptId}`;

                    const logEmbed = new Discord.EmbedBuilder()
                        .setAuthor({ name: `${interaction.guild.name} | نـظـام الـتـذاكـر`, iconURL: interaction.guild.iconURL({ dynamic: true }) })
                        .setColor("#470283")
                        .setDescription(`\`\`\`\n📋 تـم إغـلاق تـذكـرة\n\`\`\``)
                        .addFields(
                            { name: `<:emoji_215:1366865818775851139> الـعـضـو`, value: `> <@${user}>`, inline: true },
                            { name: `<:emoji_215:1366865795644129321> الإداري الـمـسـتـلـم`, value: `> ${claimedOwner}`, inline: true },
                            { name: `\u200b`, value: `\u200b`, inline: true },
                            { name: `<:emoji_224:1366866183781089282> أُغـلـقـت بـواسـطـة`, value: `> ${interaction.user}`, inline: true },
                            { name: `<:emoji_220:1366866029304873010> اسـم الـتـذكـرة`, value: `> \`${interaction.channel.name}\``, inline: true },
                            { name: `\u200b`, value: `\u200b`, inline: true }
                        )
                        .setFooter({ text: `South Side System`, iconURL: client.user.displayAvatarURL() })
                        .setTimestamp();

                    const transcriptButton = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder()
                            .setLabel('📄 عـرض سـجـل الـمـحـادثـة')
                            .setURL(transcriptUrl)
                            .setStyle(Discord.ButtonStyle.Link)
                    );

                    const logChannel = interaction.guild.channels.cache.get(logs["ticket"]);
                    if (logChannel) {
                        await logChannel.send({ embeds: [logEmbed], components: [transcriptButton] });
                    }
                } catch (error) {
                    console.error("خطأ أثناء إغلاق التذكرة:", error);
                    interaction.channel.send({ content: "❌ | حدث خطأ أثناء إغلاق التذكرة." }).catch(() => {});
                }
            }, 3000);
        }

        if (interaction.customId === "deleteTicket") {
            const allowedRole = "1365464138549297192";
            if (!interaction.member.roles.cache.has(allowedRole)) {
                return interaction.reply({ content: `❌ | لا يمكنك حذف التذكرة، فقط المصرح لهم يمكنهم ذلك.`, ephemeral: true });
            }
            await interaction.channel.delete();
        }
    }
};
