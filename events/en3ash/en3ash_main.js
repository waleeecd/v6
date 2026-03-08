const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { createCanvas, loadImage } = require("canvas")
    , { checkNumber } = require("../../configs/functions");

const hurts = [
    { name: "كسر بالرأس", image: "https://i.imgur.com/DmcHKVB.jpeg" },
    { name: "كسر باليد اليمنى", image: "https://i.imgur.com/DmcHKVB.jpeg" },
    { name: "كسر باليد اليسرى", image: "https://i.imgur.com/DmcHKVB.jpeg" },
    { name: "كسر بالصدر والجسم العلوي", image: "https://i.imgur.com/DmcHKVB.jpeg" },
    { name: "كسر بالرجل اليسرى", image: "https://i.imgur.com/DmcHKVB.jpeg" },
    { name: "كسر بالرجل اليمنى", image: "https://i.imgur.com/DmcHKVB.jpeg" }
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
        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId.startsWith("en3ash_main")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في الرحلة حتى تتمكن من استخدام الزر`,
                flags: [64]
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.id.job != "paramedic") return interaction.reply({
                content: `**:x: - شخصيتك الحالية ليست وظيفة مسعف**`,
                flags: [64]
            })

            let modal = new Discord.ModalBuilder()
                .setCustomId(`en3ashModal_${check.character}`)
                .setTitle('إنـعـاش');

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('player_id')
                .setLabel("أكـتـب رقـم هـويـة الـذي تـريـد إنـعـاشـه")
                .setPlaceholder("مـثـل : 123456")
                .setStyle("Short");

            const row = new Discord.ActionRowBuilder().addComponents(playerID);

            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("en3ashModal")) {
            const idNumber = interaction.fields.getTextInputValue('player_id');
            if (checkNumber(idNumber)) return interaction.reply({
                content: `**:x: - يجب عليك كتابة رقم الهوية الذي تريد إنعاشه بشكل صحيح**`,
                flags: [64]
            })

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.number": parseInt(idNumber)
                    }
                }
            });

            if (!result) return interaction.reply({
                content: `**:x: - لا يوجد هوية بهذا الرقم \`${idNumber}\` ، تأكد من رقم الهوية وحاول مرة آخرى**`,
                flags: [64]
            })

            if (result.user === interaction.user.id) return interaction.reply({
                content: `:x: | لا يمكنك إنعاش نفسك`,
                flags: [64]
            })

            await interaction.reply({ flags: [64], content: `**<a:828680255295586304:1368181832683622460> - الـرجـاء الإنـتـطـار .**` }); // رسالة مؤقتة

            let random = Math.floor(Math.random() * hurts.length)
            if (hurts > 5) random = 3

            let salary = Math.floor(Math.random() * (3500 - 1000 + 1)) + 1000;
            if (salary > 3500) salary = 3500

            const characterIndex = interaction.customId.split("_")[1] // رقم الشخصية في الداتا بيز

            const buffer = await image(random, client)
            const attachment = new Discord.AttachmentBuilder(buffer, { name: 'hurt.png' });

            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $inc: {
                        [`characters.${characterIndex}.bank`]: salary // يضيف راتب الانعاش في البنك
                    }
                }
            );

            await interaction.editReply({
                files: [attachment],
                content: null,
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_214:1366865738094215198> - الـسـجـل الـصـحـي

<:emoji_250:1366866402132099124> - قـمـت بـإنـعـاش صـاحـب الـهـويـة | ${idNumber}

<:emoji_215:1366865818775851139> - الإصـابـات | ${hurts[random].name}

<:emoji_252:1366866546793779352> - راتـب الإنـعـاش | ${salary} <:emoji_43:1367128329462874153> 

\`\` South Side \`\` **`)]
            }) // رسالة نهائية بالصورة

            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data.en3ashLog) return;
            let channel = interaction.guild.channels.cache.get(data.en3ashLog)
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم الإنـعـاش بـنـجـاح

<:emoji_252:1366866546793779352> - قـام الـمـسـعـف | ${interaction.user}

<:emoji_250:1366866402132099124> - بـإنـعـاش صـاحـب الـهـويـة رقـم  | ${idNumber}

<:emoji_215:1366865818775851139> - الإصـابـات | ${hurts[random].name}

<:emoji_252:1366866546793779352> - راتـب الإنـعـاش | ${salary}**`)]
            })
        }
    }
};
