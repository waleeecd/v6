const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , emojis = require("../../configs/emojis.json")
    , { logs } = require("../../configs/info.json")
    , { itemName } = require("../../configs/functions");

const items = [
    { name: "فاتح_اقفال", price: 750 },
    { name: "حقيبة", price: 400 },
    { name: "سكين", price: 900 },
    { name: "جوال", price: 1000 },
    { name: "دريل", price: 350 },
    { name: "مفك", price: 250 },
    { name: "كلبشة", price: 1350 },
    { name: "فاس", price: 1200 },
    { name: "مطرقه", price: 300 },
    { name: "عدة_غوص", price: 8000 },
    { name: "غاز", price: 350 },
    { name: "بارشوت", price: 3500 },
    { name: "عدة", price: 250 },
    { name: "راديو", price: 750 },
]

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("stores_menu")) {
            let choice = interaction.values[0]
            if (choice === "ikea") {
                let data = await guildBase.findOne({ guild: interaction.guild.id })
                if (!data) {
                    data = new guildBase({ guild: interaction.guild.id })
                    await data.save();
                }

                let check = data.joins.find(data => data.user === interaction.user.id)
                if (!check) return interaction.reply({
                    flags: [64],
                    content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المتجر**`
                })

                let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                db = db.characters[check.character]

                if (db.clamped) return interaction.reply({
                    content: `**:x: - لا يمكنك استخدام الحقيبة لانك مكلبش**`,
                    flags: [64]
                })

                if (db.inv.length >= 25) return interaction.reply({
                    flags: [64],
                    content: `**:x: - حقيبتك ممتلئة لا يمكنك حمل اكثر من 25 غرض**`
                })

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId("ikea_menu")
                        .setPlaceholder("أخـتـر الـغـرض الـذي تـريـد شـراءه")
                        .addOptions(
                            items.map(item => {
                                return { label: `${itemName(item.name)}`, value: `${item.name}`, description: `الـسـعـر: ${item.price}$`, emoji: `${emojis[item.name]}` }
                            })
                        )
                        .setMaxValues(5)
                )

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    components: [row],
                    flags: [64]
                })
            }
        }

        if (interaction.customId.startsWith("ikea_menu")) {
            let values = interaction.values

            
            const modal = new Discord.ModalBuilder()
                .setCustomId(`ikea_modal_${values.join("**")}`)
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

        
        if (interaction.isModalSubmit() && interaction.customId.startsWith("ikea_modal_")) {
            let names = interaction.customId.split("ikea_modal_")[1].split("**");

           
            const quantities = [];
            for (let i = 0; i < names.length; i++) {
                let raw = interaction.fields.getTextInputValue(`q_${i}`);
                let q = parseInt(raw) || 0;
                if (q < 1) q = 1;
                if (q > 10) q = 10;
                quantities.push(q);
            }

            
            let totalPrice = 0;
            for (let i = 0; i < names.length; i++) {
                const it = items.find(x => x.name === names[i]);
                if (it) totalPrice += it.price * quantities[i];
            }

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:SouthHS:1369757461065498675> - أسـم الـمـنـتـج | \n${names.map((item, i) => `${i + 1} - ${itemName(item)} × ${quantities[i]}`).join("\n")}\n\n<:emoji_43:1367128329462874153> - الـمـجـمـوع | ${totalPrice}$\n\n\`\`\` مـتـجـر مـايـكـل سـكـوفـيـلـد . \`\`\` **`)

            
            const encoded = names.map((n, i) => `${n}|${quantities[i]}`).join("**");

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`ikeaConfirm_${totalPrice}_${encoded}`)
                    .setLabel("شـراء")
                    .setStyle("Success"),

                new Discord.ButtonBuilder()
                    .setCustomId("ikeaCancel")
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            )

            await interaction.reply({
                flags: [64],
                embeds: [embed],
                components: [row],
                content: null
            });
        }

        if (interaction.customId.startsWith("ikeaConfirm_")) {
            let totalPrice = Number(interaction.customId.split("_")[1])
            let encoded = interaction.customId.split(`ikeaConfirm_${totalPrice}_`)[1]
            let pairs = encoded.split("**")
            let values = pairs.map(p => {
                const [name, q] = p.split("|")
                return { name, qty: Math.min(10, Math.max(1, Number(q) || 1)) }
            })

            let data = await guildBase.findOne({ guild: interaction.guild.id })
            let check = data.joins.find(data => data.user === interaction.user.id)
            if (!check) return interaction.reply({
                flags: [64],
                content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المتجر**`
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.clamped) return interaction.reply({
                content: `**:x: - لا يمكنك استخدام الحقيبة لانك مكلبش**`,
                flags: [64]
            })

            if (db.inv.length >= 25) return interaction.reply({
                flags: [64],
                content: `**:x: - حقيبتك ممتلئة لا يمكنك حمل اكثر من 25 غرض**`
            })

            if (db.cash < totalPrice) return interaction.reply({
                content: `**:x: - رصيدك الكاش الحالي اقل من المبلغ المراد دفعه**`,
                flags: [64]
            })

            
            values.forEach(({ name: itemName, qty }) => {
                let item = db.inv.find(i => i.item === itemName);
                if (item) {
                    item.count += qty;
                } else {
                    db.inv.push({ item: itemName, count: qty });
                }
            });

            if (db.inv.length > 25) return interaction.update({
                content: `**:x: - حقيبتك غير كافية لا يمكن لحقيبتك حمل أكثر من 25 غرض**`,
                flags: [64],
                components: [],
                embeds: []
            })

            
            await userBase.bulkWrite([
                {
                    updateOne: {
                        filter: { guild: interaction.guild.id, user: interaction.user.id },
                        update: {
                            $set: { [`characters.${check.character}.inv`]: db.inv },
                            $inc: { [`characters.${check.character}.cash`]: -totalPrice }
                        }
                    }
                },
                {
                    updateOne: {
                        filter: {
                            guild: interaction.guild.id,
                            "characters": {
                                $elemMatch: {
                                    "id.number": "فارغ"
                                }
                            }
                        },
                        update: {
                            $inc: { [`characters.$.bank`]: totalPrice }
                        }
                    }
                }
            ]);

            await interaction.update({
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`> **:white_check_mark: - تمت عملية الشراء بنجاح**`)],
                components: [],
                content: null
            });

            let channel = interaction.guild.channels.cache.get(logs["inv"])
            if (!channel) return;
            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـمـت عـمـلـيـة شـراء مـنـتـج بـنـجـاح

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

<:emoji_43:1367128329462874153> - الـمـبـلـغ الإجـمـالـي | ${totalPrice}

<:emoji_220:1366866029304873010> - الـمـنـتـجـات |
${values.map((item, i) => `${i + 1} - ${itemName(item.name)} × ${item.qty}`).join("\n")}**`)]
            })
        }

        if (interaction.customId.startsWith("ikeaCancel")) {
            await interaction.update({
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**> :white_check_mark: - تـمـت إلـغـاء عـمـلـيـة الـشـراء بـنـجـاح**`)],
                components: [],
                content: null
            });
        }
    }
};
