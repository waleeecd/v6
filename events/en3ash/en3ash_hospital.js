const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { createCanvas, loadImage } = require("canvas")
    , { hospital_image } = require("../../configs/info.json");

const hurts = [
    { name: "كسر بالرأس", image: "https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg" },
    { name: "كسر باليد اليمنى", image: "https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg" },
    { name: "كسر باليد اليسرى", image: "https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg" },
    { name: "كسر بالصدر والجسم العلوي", image: "https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg" },
    { name: "كسر بالرجل اليسرى", image: "https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg" },
    { name: "كسر بالرجل اليمنى", image: "https://i.postimg.cc/x1xdh6BM/9286-F320-6-BF0-4-C53-9725-DF0-AE13-E0281.jpg" }
]

async function image(choice, client) {
    const canvas = createCanvas(1112, 625);
    const ctx = canvas.getContext('2d');

    if (!client.en3ashHospital) {
        client.en3ashHospital = await loadImage("https://i.imgur.com/imp1oko.png");
    }
    ctx.drawImage(client.en3ashHospital, 0, 0, canvas.width, canvas.height);

    const hurt = await loadImage(hurts[choice].image);
    ctx.drawImage(hurt, 0, 0, canvas.width, canvas.height);

    return canvas.toBuffer('image/jpeg', { quality: 0.8 });
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("en3ash_hospital")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك حتى تتمكن من استخدام الزر`,
                flags: [64]
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(`${hospital_image}`)

            await interaction.reply({
                embeds: [embed],
                flags: [64]
            })

            let random = Math.floor(Math.random() * hurts.length)
            if (hurts > 5) random = 3

            let price = Math.floor(Math.random() * 250) + 1
            if (price > 250) price = 250

            setTimeout(async function () {
                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`gen3ashhBuy_hospital_${price}_${random}`)
                        .setLabel("إنـعـاش")
                        .setStyle("Success"),

                    new Discord.ButtonBuilder()
                        .setCustomId(`gen3ashhCancel_hospital_${price}`)
                        .setLabel("إلـغـاء")
                        .setStyle("Danger")
                )

                const buffer = await image(random, client)
                const attachment = new Discord.AttachmentBuilder(buffer, { name: 'hurt.png' });

                interaction.editReply({
                    components: [row],
                    files: [attachment],
                    embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_250:1366866402132099124> - سـجـلـك الـصـحـي

<a:south_Heal:1367831148893311018> - الإصـابـات | ${hurts[random].name}

<:emoji_43:1367128329462874153> - تـكـلـفـة الانـعـاش | ${price} 

\`\`South Side SyStem \`\` **`)]
                })
            }, 5500)
        }

        if (interaction.customId.startsWith("gen3ashhBuy_hospital")) {
            let [, , amount, hurt] = interaction.customId.split("_")
            amount = Number(amount)

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك حتى تتمكن من استخدام الانعاش**`,
                flags: [64]
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.bank < amount) return interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - رصـيـدك الـبـنـكـي أقـل مـن الـمـبـلـغ الـمـسـتـحـق دفـعـه**`)],
                components: [],
                files: []
            })

            db.bank -= amount

            await userBase.updateOne({ guild: interaction.guild.id, user: interaction.user.id },
                {
                    $set: {
                        [`characters.${check.character}`]: db
                    }
                }
            );

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم إنـعـاشـك بـنـجـاح .**`)],
                files: [],
                components: []
            })

            // رسالة اللوق
            if(!data.en3ashLog) return;
            let channel = interaction.guild.channels.cache.get(data.en3ashLog)
            if(!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<a:south_Heal:1367831148893311018> - تـم إنـعـاش مـسـتـشـفـى بـنـجـاح

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139>  - الـشـخـصـيـة | ${check.character + 1}

<:emoji_250:1366866402132099124> - الإصـابـة | ${hurts[hurt].name}

<:emoji_43:1367128329462874153> - سـعـر الإصـابـة | ${amount}**`)]
            })
        }

        if (interaction.customId.startsWith("gen3ashhCancel")) {
            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم الـغـاء عـمـلـيـة الإنـعـاش**`)],
                files: [],
                components: []
            })
        }
    }
};
