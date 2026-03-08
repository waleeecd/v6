const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase'),
    emojis = require("../../configs/emojis.json"),
    { logs } = require("../../configs/info.json"),
    { itemName } = require("../../configs/functions");

const burgerItems = [
    { name: "برجر", price: 20 },
    { name: "بطاطس", price: 20 },
    { name: "كولا", price: 3 },
    { name: "موية", price: 1 },
];

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("stores_menu")) {
            const choice = interaction.values[0];

            if (choice === "burger_shot") {
                const data = await guildBase.findOne({ guild: interaction.guild.id }) || await new guildBase({ guild: interaction.guild.id }).save();
                const check = data.joins.find(d => d.user === interaction.user.id);
                if (!check) return interaction.reply({ ephemeral: true, content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المطعم**` });

                const userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                const character = userData.characters[check.character];

                if (character.clamped) return interaction.reply({ ephemeral: true, content: `**:x: - لا يمكنك استخدام الحقيبة لأنك مكلبش**` });
                if (character.inv.length >= 25) return interaction.reply({ ephemeral: true, content: `**:x: - حقيبتك ممتلئة لا يمكنك حمل أكثر من 25 غرض**` });

                const row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId("burger_menu")
                        .setPlaceholder("أخـتـر الـمـنـتـج الـذي تـريـد شـراءه")
                        .addOptions(
                            burgerItems.map(item => ({
                                label: itemName(item.name),
                                value: item.name,
                                description: `الـسـعـر: ${item.price}$`,
                                emoji: item.emoji || emojis[item.name]
                            }))
                        )
                        .setMaxValues(3)
                );

                return interaction.reply({ ephemeral: true, components: [row] });
            }

            if (choice === "reset_burger") {
                return interaction.reply({ ephemeral: true, content: `**✅ - تـم عـمـل ريـسـت لـلـمـطـعـم ، يمـكـنـك الـضـغـط مـرة أخـرى**` });
            }
        }

        if (interaction.customId === "burger_menu") {
            const values = interaction.values;

            const modal = new Discord.ModalBuilder()
                .setCustomId(`burger_modal_${values.join("**")}`)
                .setTitle("حدد الكمية لكل غرض (1-10)");

            const rows = [];
            for (let i = 0; i < values.length; i++) {
                const v = values[i];
                const input = new Discord.TextInputBuilder()
                    .setCustomId(`q_${i}`)
                    .setLabel(`${itemName(v)} - الكمية (1-10)`)
                    .setStyle(Discord.TextInputStyle.Short)
                    .setPlaceholder("1")
                    .setRequired(true)
                    .setMinLength(1)
                    .setMaxLength(2)
                    .setValue("1");

                rows.push(new Discord.ActionRowBuilder().addComponents(input));
            }

            modal.components = rows;
            await interaction.showModal(modal);
        }

        if (interaction.isModalSubmit() && interaction.customId.startsWith("burger_modal_")) {
            const names = interaction.customId.split("burger_modal_")[1].split("**");
            const quantities = [];
            for (let i = 0; i < names.length; i++) {
                let raw = interaction.fields.getTextInputValue(`q_${i}`);
                let q = parseInt(raw) || 0;
                if (q < 1) q = 1;
                if (q > 10) q = 10;
                quantities.push(q);
            }

            let total = 0;
            for (let i = 0; i < names.length; i++) {
                const it = burgerItems.find(x => x.name === names[i]);
                if (it) total += it.price * quantities[i];
            }

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_220:1366866029304873010> - الـمـنـتـجـات :\n${names.map((name, i) => `${i + 1} - ${itemName(name)} × ${quantities[i]}`).join("\n")}\n\n<:emoji_43:1367128329462874153> - الـمـجـمـوع : ${total}$\n\n \`\`\`مـطـعـم الـسـاوث\`\`\`**`);

            const payload = Buffer.from(JSON.stringify({ total, items: names.map((n, i) => ({ name: n, qty: quantities[i] })) })).toString("base64");

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`burgerConfirm_${payload}`)
                    .setLabel("شـراء")
                    .setStyle("Success"),
                new Discord.ButtonBuilder()
                    .setCustomId("burgerCancel")
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            );

            return interaction.reply({ ephemeral: true, embeds: [embed], components: [row], content: null });
        }

        if (interaction.customId.startsWith("burgerConfirm_")) {
            const encoded = interaction.customId.split("_")[1];
            let decoded;
            try {
                decoded = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
            } catch (err) {
                return interaction.reply({ ephemeral: true, content: `**:x: - حدث خطأ أثناء قراءة البيانات، حاول مرة أخرى.**` });
            }

            const { total: totalPrice, items: selectedItems } = decoded;

            const data = await guildBase.findOne({ guild: interaction.guild.id });
            const check = data.joins.find(d => d.user === interaction.user.id);
            if (!check) return interaction.reply({ ephemeral: true, content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المطعم**` });

            const userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const character = userData.characters[check.character];

            if (character.clamped) return interaction.reply({ ephemeral: true, content: `**:x: - لا يمكنك استخدام الحقيبة لأنك مكلبش**` });
            if (character.inv.length >= 25) return interaction.reply({ ephemeral: true, content: `**:x: - حقيبتك ممتلئة لا يمكنك حمل أكثر من 25 غرض**` });
            if (character.cash < totalPrice) return interaction.reply({ ephemeral: true, content: `**:x: - لا تملك رصيد كافٍ للدفع**` });

            selectedItems.forEach(entry => {
                const displayName = entry.name;
                const qty = entry.qty || 1;
                const itemData = burgerItems.find(i => i.name === displayName);
                const realName = itemData?.real || displayName;

                const existing = character.inv.find(i => i.item === realName);
                if (existing) existing.count += qty;
                else character.inv.push({ item: realName, count: qty });
            });

            await userBase.bulkWrite([
                {
                    updateOne: {
                        filter: { guild: interaction.guild.id, user: interaction.user.id },
                        update: {
                            $set: { [`characters.${check.character}.inv`]: character.inv },
                            $inc: { [`characters.${check.character}.cash`]: -totalPrice }
                        }
                    }
                },
                {
                    updateOne: {
                        filter: {
                            guild: interaction.guild.id,
                            "characters": { $elemMatch: { "id.number": "" } }
                        },
                        update: { $inc: { "characters.$.bank": totalPrice } }
                    }
                }
            ]);

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#28a745").setDescription(`**✅ - تـمـت عـمـلـيـة الـشـراء بـنـجـاح مـن مـطـعـم الـسـاوث**`)],
                components: [],
                content: null
            });

            const logChannel = interaction.guild.channels.cache.get(logs["inv"]);
            if (logChannel) {
                logChannel.send({
                    embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1366866546793779352> - عـمـلـيـة شـراء مـن مـطـعـم الـسـاوث\n<:emoji_215:1366865818775851139> - الـعـضـو : ${interaction.user}\n<:emoji_215:1366865818775851139> - الـشـخـصـيـة : ${check.character + 1}\n<:emoji_43:1367128329462874153> - الـمـجـوع : ${totalPrice}\n<:emoji_220:1366866029304873010> - الـمـنـتـجـات :\n${selectedItems.map((entry, i) => `${i + 1} - ${itemName(entry.name)} × ${entry.qty || 1}`).join("\n")}**`)]
                });
            }
        }

        if (interaction.customId === "burgerCancel") {
            return interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**❌ - تـم إلـغـاء عـمـلـيـة الـشـراء**`)],
                components: [],
                content: null
            });
        }
    }
};
