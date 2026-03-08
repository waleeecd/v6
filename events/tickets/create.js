const Discord = require('discord.js');
const guildBase = require('../../Database/guildBase');
const { roles, categories, logs } = require("../../configs/info.json");
const { itemName } = require("../../configs/functions");

const forbiddenWords = ["1488", "hitler", "nazi"]; // يمكن توسعتها لاحقاً

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("ticket_select")) {
            let value = interaction.values[0];

            let check = interaction.guild.channels.cache.find(ch => ch.topic && ch.topic.startsWith(`${interaction.user.id} | ${itemName(value)}`));
            if (check) return interaction.reply({
                content: `:x: | لا يمكنك إنشاء أكثر من تكت لديك تكت بالفعل ${check}`,
                flags: [64]
            });

            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id });
                await db.save();
            }

            let count = db.ticketCounts.get(value) || 1;
            let rawName = `ticket-${count.toString().padStart(4, "0")}`;

            // ✅ تحقق من الكلمات المحظورة في الاسم
            for (const word of forbiddenWords) {
                if (rawName.includes(word)) {
                    count++;
                    rawName = `ticket-${count.toString().padStart(4, "0")}`;
                }
            }

            const channelName = rawName;

            await interaction.guild.roles.fetch();
            await interaction.guild.members.fetch(interaction.user.id);

            const permOverwrites = [
                {
                    id: interaction.guild.id,
                    deny: [Discord.PermissionFlagsBits.ViewChannel],
                    allow: [Discord.PermissionFlagsBits.SendMessages, Discord.PermissionFlagsBits.ReadMessageHistory, Discord.PermissionFlagsBits.AttachFiles]
                },
                {
                    id: interaction.user.id,
                    allow: [Discord.PermissionFlagsBits.ViewChannel]
                }
            ];

            if (roles[value] && interaction.guild.roles.cache.has(roles[value])) {
                permOverwrites.push({
                    id: roles[value],
                    allow: [Discord.PermissionFlagsBits.ViewChannel],
                });
            }

            await interaction.guild.channels.create({
                name: channelName,
                type: Discord.ChannelType.GuildText,
                parent: categories[value],
                permissionOverwrites: permOverwrites,
                topic: `${interaction.user.id} | ${itemName(value)}`
            }).then(async ch => {
                interaction.message.edit({ components: interaction.message.components });
                await interaction.reply({ content: `**__ | تم إنشاء التذكرة <:South907:1369750926465699952> __**  ${ch}`, flags: [64] });

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_252:1366866546793779352> - عـزيـزي الـعـضـو الـرجـاء كـتـابـة سـبـب فـتـح الـتـذكـرة إنـتـظـار الـرد مـن الـمـسـؤولـيـن**`)
                    .setTimestamp();

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`ticketClose`)
                        .setStyle("Danger")
                        .setLabel("قـفـل الـتـذكـرة"),

                    new Discord.ButtonBuilder()
                        .setCustomId(`ticketClaim*${value}`)
                        .setStyle("Success")
                        .setLabel("اسـتـلام الـتـذكـرة")
                );

                ch.send({
                    content: `**<:emoji_224:1366866183781089282> - تـم فـتـح الـتـذكـرة بـنـجـاح الـرجـاء أنـتـظـار الـمـسـؤول لأسـتـلام تـذكـرتـك\n${interaction.user}** | <@&${roles[value]}>`,
                    embeds: [embed],
                    components: [row]
                });

                db.ticketCounts.set(value, count + 1);
                await db.save();

                let loog = interaction.guild.channels.cache.get(logs["ticket"]);
                if (!loog) return;

                const types = {
                    "support": "الدعم الفني",
                    "high_management": "ادارة عليا",
                    "complaint": "الشكاوي",
                    "add_items": "قسم التعويضات",
                    "store": "المتجر",
                    "activate": "تفعيل ",
                };

                loog.send({
                    embeds: [new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_252:1366866609414869092> - لـوق الـتـكـت 

<:emoji_252:1366866546793779352> - تـم إنـشـاء تـذكـرة مـن قـبـل | ${interaction.user}

<:emoji_220:1366866029304873010> - أسـم الـتـذكـرة | ${ch.name}

<:emoji_220:1366866029304873010> - نـوع الـتـذكـرة : ${types[value]}

<:emoji_252:1366866609414869092> - South Side System .**`)
                    ]
                });
            });
        }
    }
};