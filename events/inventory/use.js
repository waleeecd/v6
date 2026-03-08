const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , emojis = require("../../configs/emojis.json")
    , { itemName, invImage, checkNumber } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("use_item")) {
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
                content: `**:x: - شخصيتك لا تملك اغراض لاستخدامها**`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`useItemsMenu_${check.character}`)
                    .setPlaceholder("أخـتـر الـغـرض الـذي تـريـد إسـتـخـدامـه")
                    .addOptions(
                        data.inv.map(item => {
                            return { label: `${itemName(item.item)}`, value: `${item.item}`, emoji: `${emojis[item.item]}` }
                        })
                    )
                    .setMaxValues(data.inv.length < 5 ? data.inv.length : 5)
            )

            await interaction.reply({ flags: [64], content: `**<a:828680255295586304:1368181832683622460> - الـرجـاء الإنـتـظـار .**` });

            const buffer = await invImage(data, client)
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

        if (interaction.customId.startsWith("useItemsMenu_")) {
            const data = interaction.customId.split("useItemsMenu_")[1];
            const values = interaction.values;

            const modal = new Discord.ModalBuilder()
                .setCustomId(`useCountModal_${data}`)
                .setTitle('إسـتـخـدام غـرض');

            const actionRows = values.map((value, index) => {
                return new Discord.ActionRowBuilder().addComponents(
                    new Discord.TextInputBuilder()
                        .setCustomId(`${value}`)
                        .setLabel(`كـمـيـة الـغـرض ( ${itemName(value)} )`)
                        .setStyle("Short")
                        .setRequired(true)
                );
            });

            actionRows.forEach((row) => modal.addComponents(row));
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("useCountModal_")) {
            let [, characterIndex] = interaction.customId.split("_")
            characterIndex = Number(characterIndex)

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userData = db.characters[characterIndex];

            const responses = {};
            interaction.fields.fields.forEach((field) => {
                const question = field.customId
                responses[question] = field.value;
            });

            const errors = [];
            for (const [item, count] of Object.entries(responses)) {
                const inventoryItem = userData.inv.find((i) => i.item === item);
                if (count > inventoryItem.count) {
                    errors.push(`:x: - كمية الغرض \`${item}\` التي ارفقتها أكبر من الكمية التي تمتلكها\nلديك : **${inventoryItem.count}**`);
                } else if (checkNumber(count) || count.startsWith("+")) {
                    errors.push(`:x: - كمية الغرض التي قمت بإضافتها للغرض \`${item}\` غير صحيحة`)
                }
            }

            if (errors.length > 0) return interaction.reply({
                content: `${errors.map(c => c).join("\n\n")}`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`useConfirm`)
                    .setLabel("أسـتـخـدام")
                    .setStyle("Success"),

                new Discord.ButtonBuilder()
                    .setCustomId(`useCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle("Danger"),
            )
            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "لـوحـة تـحـكـم الـحـقـيـبـة" })
                .setDescription(`**هل تريد استخدام الاغراض التالية :**\n${Object.entries(responses).map(([item, count]) => `\`#\` ${count} ${item}`).join("\n")}`)

            let msg = await interaction.update({
                files: [],
                components: [row],
                embeds: [embed],
                fetchReply: true,
                flags: [64]
            })

            const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 15000 });
            collector.on('collect', async (i) => {
                if (i.user.id != interaction.user.id) return;
                if (i.customId === "useCancel") {
                    return i.update({
                        content: `**:white_check_mark: - تم إلغاء عملية استخدام الاغراض**`,
                        flags: [64],
                        components: [],
                        embeds: []
                    })
                } else {
                    for (const [item, count] of Object.entries(responses)) {
                        const inventoryItem = userData.inv.find((i) => i.item === item);
                        if (inventoryItem) {
                            inventoryItem.count -= count;
                        }
                    }

                    userData.inv = userData.inv.filter((i) => i.count > 0);
                    db.markModified(`characters.${characterIndex}.inv`);
                    await db.save();

                    i.update({
                        content: `**:white_check_mark: - تم استخدام الاغراض بنجاح**`,
                        flags: [64],
                        components: [],
                        files: [],
                        embeds: []
                    })

                    // ⬇️ إرسال رسالة اللوق
                    const logChannel = client.channels.cache.get("1365693834603925556");
                    if (logChannel) {
                        const logEmbed = new Discord.EmbedBuilder()
                            .setColor("#7a00b3")
                            .setAuthor({ name: "لوق استخدام غرض", iconURL: interaction.user.displayAvatarURL() })
                            .setDescription(`**📦 تم استخدام غرض**\n\n👤 المستخدم: ${interaction.user}\n📁 الشخصية: ${characterIndex + 1}\n\n${Object.entries(responses).map(([item, count]) => `🧾 ${itemName(item)} | الكمية: ${count}`).join("\n")}`)
                            .setTimestamp();

                        logChannel.send({ embeds: [logEmbed] }).catch(() => null);
                    }
                }
            });
        }
    }
};
