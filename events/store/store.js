const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , emojis = require("../../configs/emojis.json")
    , { itemName } = require("../../configs/functions")
    , { logs } = require("../../configs/info.json")
    , { createCanvas, loadImage } = require("canvas");

const items = [
    { name: "حبل", price: 30 },
    { name: "موية", price: 5 },
    { name: "شطرطون", price: 15 },
    { name: "كشاف", price: 39 },
    { name: "دخان", price: 10 },
    { name: "سمك", price: 30 },
];

async function image(client, cell = 77, startX = 460, startY = 248, choices = [], totalPrice = 0) {
    const canvas = createCanvas(1112, 625);
    const ctx = canvas.getContext('2d');
    if (!client.storeBackground) {
        client.storeBackground = await loadImage("https://cdn.discordapp.com/attachments/1362088471681831044/1362089414960087040/PicsArt_04-16-05.36.38.jpg?ex=6879189e&is=6877c71e&hm=3f075915367e811d0fbac3e8ed8fc14572f55fb891ae2d7714b5202e88b13130");
    }
    ctx.drawImage(client.storeBackground, 0, 0, canvas.width, canvas.height);

    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'white';
    ctx.fillText(`${totalPrice} $`, 325, 480);

    const boxDetails = choices.map((item, i) => {
        return { x: 230, y: 258 + (i * 40), name: item }
    })

    for (let i = 0; i < boxDetails.length; i++) {
        const { x, y, name } = boxDetails[i];
        const centerX = x + 100 / 2;
        const centerY = y + 50 / 2;
        let emojiId = emojis[name];
        if (emojiId && /^\d+$/.test(emojiId)) {
            try {
                const itemImg = await loadImage(`https://cdn.discordapp.com/emojis/${emojiId}.png`);
                ctx.drawImage(itemImg, centerX, centerY, 20, 20);
            } catch (err) {}
        }
    }

    for (let i = 0; i < items.length; i++) {
        let row = Math.floor(i / 4);
        let col = i % 4;
        let x = startX + col * (cell + 20) + 30;
        let y = startY + row * (cell + 35) + 40;

        ctx.fillStyle = 'white';
        ctx.font = '10px Arial';

        let emojiId = emojis[items[i].name];
        if (emojiId && /^\d+$/.test(emojiId)) {
            try {
                const itemImg = await loadImage(`https://cdn.discordapp.com/emojis/${emojiId}.png`);
                ctx.drawImage(itemImg, x, y, 50, 50);
            } catch (err) {}
        }
    }

    return canvas.toBuffer('image/jpeg', { quality: 0.8 });
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("stores_menu")) {
            let choice = interaction.values[0];
            if (choice === "store_shop") {
                let data = await guildBase.findOne({ guild: interaction.guild.id });
                if (!data) {
                    data = new guildBase({ guild: interaction.guild.id });
                    await data.save();
                }

                let check = data.joins.find(data => data.user === interaction.user.id);
                if (!check) return interaction.reply({
                    flags: [64],
                    content: `:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المتجر`
                });

                let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                db = db.characters[check.character];

                if (db.clamped) return interaction.reply({
                    content: `:x: - لا يمكنك استخدام الحقيبة لانك مكلبش`,
                    flags: [64]
                });

                if (db.inv.length >= 25) return interaction.reply({
                    flags: [64],
                    content: `:x: - حقيبتك ممتلئة لا يمكنك حمل اكثر من 25 غرض`
                });

                await interaction.reply({ flags: [64], content: `**<a:828680255295586304:1368181832683622460> - الرجاء الأنتظار .**` });

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId("market_menu")
                        .setPlaceholder("أخـتـر الـمـنـتـج الـذي تـريـد شـراءه")
                        .addOptions(
                            items.map(item => {
                                let emojiId = emojis[item.name];
                                let emojiObj = undefined;
                                if (emojiId && /^\d+$/.test(emojiId)) {
                                    emojiObj = { id: emojiId };
                                } else if (emojiId) {
                                    emojiObj = { name: emojiId };
                                }
                                return {
                                    label: itemName(item.name),
                                    value: item.name,
                                    description: `Price: ${item.price}$`,
                                    emoji: emojiObj
                                };
                            })
                        )
                        .setMaxValues(3)
                );
                const buffer = await image(client);
                const attachment = new Discord.AttachmentBuilder(buffer, { name: 'market.png' });

                if (interaction.message) {
                    interaction.message.edit({ components: interaction.message.components })
                }
                await interaction.editReply({
                    files: [attachment],
                    components: [row],
                    flags: [64],
                    content: null
                });
            }
        }

        if (interaction.customId.startsWith("market_menu")) {
            let values = interaction.values;
            let totalPrice = values.reduce((sum, itemName) => {
                let item = items.find(i => i.name === itemName);
                return item ? sum + item.price : sum;
            }, 0);

            await interaction.update({ flags: [64], content: `**<a:828680255295586304:1368181832683622460> - الرجاء الأنتظار .**`, components: [], files: [] });

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`marketConfirm_${totalPrice}_${values.map(c => c).join("**")}`)
                    .setLabel("تـأكـيـد")
                    .setStyle("Success"),
                new Discord.ButtonBuilder()
                    .setCustomId("marketCancel")
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            );

            const buffer = await image(client, undefined, undefined, undefined, values, totalPrice);
            const attachment = new Discord.AttachmentBuilder(buffer, { name: 'market.png' });

            await interaction.editReply({
                files: [attachment],
                components: [row],
                flags: [64],
                content: null
            });
        }

        if (interaction.customId.startsWith("marketConfirm_")) {
            let totalPrice = Number(interaction.customId.split("_")[1]);
            let values = interaction.customId.split(`marketConfirm_${totalPrice}_`)[1].split("**");

            let data = await guildBase.findOne({ guild: interaction.guild.id });
            let check = data.joins.find(data => data.user === interaction.user.id);
            if (!check) return interaction.reply({
                flags: [64],
                content: `:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المتجر`
            });

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            db = db.characters[check.character];

            if (db.clamped) return interaction.reply({
                content: `:x: - لا يمكنك استخدام الحقيبة لانك مكلبش`,
                flags: [64]
            });

            if (db.inv.length >= 25) return interaction.reply({
                flags: [64],
                content: `:x: - حقيبتك ممتلئة لا يمكنك حمل اكثر من 25 غرض`
            });

            if (db.cash < totalPrice) return interaction.reply({
                content: `:x: - رصيدك الكاش الحالي اقل من المبلغ المراد دفعه`,
                flags: [64]
            });

            values.forEach(itemName => {
                let item = db.inv.find(i => i.item === itemName);
                if (item) {
                    item.count += 1;
                } else {
                    db.inv.push({ item: itemName, count: 1 });
                }
            });

            if (db.inv.length > 25) return interaction.update({
                content: `:x: - حقيبتك غير كافية لا يمكن لحقيبتك حمل أكثر من 25 غرض`,
                flags: [64],
                components: [],
                files: [],
                embeds: []
            });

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
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`> :white_check_mark: - تمت عملية الشراء بنجاح`)],
                components: [],
                files: [],
                content: null
            });

            let channel = interaction.guild.channels.cache.get(logs["inv"]);
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تمت عملية شراء من الماركت بنجاح

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

<:emoji_43:1367128329462874153> - الـمـبـلـغ الإجـمـالـي | ${totalPrice}

<:emoji_220:1366866029304873010> - الـمـنـتـجـات |
${values.map((item, i) => `${i + 1} - ${itemName(item)}`).join("\n")}**`)]
            });
        }

        if (interaction.customId.startsWith("marketCancel")) {
            await interaction.update({
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`> **:white_check_mark: - تمت إلغاء عملية الشراء بنجاح**`)],
                components: [],
                content: null
            });
        }
    }
};
