const Discord = require('discord.js');
const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');

const LOG_CHANNEL = '1365466788422353038';

const bonusItems = [
    { item: 'غسالة', emoji: '1459262038609232024' },
    { item: 'بارود_مصهور', emoji: '1461856112818127023' },
    { item: 'الالمنيوم_مصهور', emoji: '1461856237804322856' },
    { item: 'حديد_مصهور', emoji: '1461856162126495785' },
    { item: 'بلاستيك_مصهور', emoji: '1461856070401261785' }
];

const BONUS_CHANCE = 0.10;
const DOUBLE_CHANCE = 0.02;

const deliveryImages = [
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049705889796258/photo-output.jpg?ex=69692412&is=6967d292&hm=0a8e1a788d52e306e4a21524602f4adbf54cdbfd3faef56293407dcff27eb7ec",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049714299371692/photo-output.jpg?ex=69692414&is=6967d294&hm=c67d747242ba78e256dec0886b0b38b7d3a65a4c0f02d840063de862f14cc7b3",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049723321450637/photo-output.jpg?ex=69692417&is=6967d297&hm=b40bfe24476f6676d5e4b5019054d26e4a4ba3376170d4fd9a175300bfe18eef",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049732259385344/photo-output.jpg?ex=69692419&is=6967d299&hm=8948de4cdda8366ff40ae3081b064c5dd4485052308242741ee44fb20679b4d3",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049742686425281/photo-output.jpg?ex=6969241b&is=6967d29b&hm=18f221c4fdacaacf2578c2768944f00aab51bd91fe8ebeab189b60ea73cab343",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049779957141646/photo-output.jpg?ex=69692424&is=6967d2a4&hm=e24d9ebcb2cb15bbd3189dfcc55e3b25392fcbe5d6b985c728ebdc691458fb6c",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049789398388756/photo-output.jpg?ex=69692426&is=6967d2a6&hm=5b368c993aafd7f536b92ba27cc7f7342ed8e40ee3b1275c3221c6663949c28c",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049796956651550/photo-output.jpg?ex=69692428&is=6967d2a8&hm=c07ab0d5fd1483e91050ffe5e16fc08f387722443414cc87bda5c3d6f6710eb2",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049805995507854/photo-output.jpg?ex=6969242a&is=6967d2aa&hm=2573d00191753d14a0c8b783afe44723c2209b17ff502df2701a21db0257f4ce",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049814878916700/photo-output.jpg?ex=6969242c&is=6967d2ac&hm=c9d18fcc1b6631cd33a54e65dc9801d21f9599ed7053c0f8261a65a14296a90c",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049823376703762/photo-output.jpg?ex=6969242e&is=6967d2ae&hm=f41171790fdb5f3beca783d384581997b64b44fd71e3cf401d597d9b87f5842c",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049831266058573/photo-output.jpg?ex=69692430&is=6967d2b0&hm=87bb0fced5899b99fb4fe90c79aea320cca2986738a66e26f75203a0b6ca988c",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049840946515988/photo-output.jpg?ex=69692433&is=6967d2b3&hm=7ece68563cb0fc3716b5c21ebefc45fc527fbcf9111b9063dc70726b23a2eb16",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049849473667185/photo-output.jpg?ex=69692435&is=6967d2b5&hm=081728f16be666e07a806e2a7d5854552a5175970273dc847aee37a944c0698c",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049857044386026/photo-output.jpg?ex=69692436&is=6967d2b6&hm=926e818d7ba99ba076b4e2b7dd6e7adb9adc6fc1e9b67a065c3859195121c776",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049863759335632/photo-output.jpg?ex=69692438&is=6967d2b8&hm=05fef537ab0040a1dab0617bc0f9896cfebdecee037a0180de2514d0ab8a68b7",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049873410297876/photo-output.jpg?ex=6969243a&is=6967d2ba&hm=20ac93f8272926ab5f6869a7600a2fb61c3d23a4a2dba6b2fbfcd9fd95705fa3",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049883476758548/photo-output.jpg?ex=6969243d&is=6967d2bd&hm=44ac91a7c5ca702f1eb362d2d8ed76564115056cb10ba5569037b5e8b4cbfc80",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049890363937012/photo-output.jpg?ex=6969243e&is=6967d2be&hm=8d7f79e4f9e86936381b36d1509c129e55fcb71b6e33638f6c152feff26068cf",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049899142352947/photo-output.jpg?ex=69692440&is=6967d2c0&hm=cb75852a8345f6f956e8efbb74690289877cca380c768c51c31b375a1a75dcbc",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049907359252592/photo-output.jpg?ex=69692442&is=6967d2c2&hm=2471412cb591c7c835b4580ed9648992d95afebb821ece21b3986364b11fd1c3",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049914737033480/photo-output.jpg?ex=69692444&is=6967d2c4&hm=202823ac0c1c6a7e0c3526731c29e5ca9ca5559fd48596a7de9688d41c22e087",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049933585973459/photo-output.jpg?ex=69692449&is=6967d2c9&hm=bc7fcca6375c1a710c45217793a96f018b2816deefea136c411fb2d2bbedc2a1",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049940393463879/photo-output.jpg?ex=6969244a&is=6967d2ca&hm=ea9af923f0921ac41bf5807b992fb7c6ab75b322a1abe81a18089e17a112868b",
    "https://cdn.discordapp.com/attachments/1370090535108481095/1461049947427311689/photo-output.jpg?ex=6969244c&is=6967d2cc&hm=d72ec203f28973ba0aa0edce3a8d4965bf7a800ee0e27fa2e2595e86ab4bfe7c",
];

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {

        if (!interaction.isButton()) return;

        if (!client.activeDeliveries)
            client.activeDeliveries = new Map();

        if (interaction.customId === "deliver_goods") {

            if (client.activeDeliveries.has(interaction.user.id)) {
                return interaction.reply({
                    content: '**<:emoji_285:1366866941947674794> - لـديـك حـالـيـا عـمـلـيـة تـوصـيـل جـاريـة , تـنـتـهـي الـعـمـلـيـة بـعـد 15د تـلـقـائـيـا .**',
                    flags: Discord.MessageFlags.Ephemeral
                });
            }

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId("confirm_deliver_goods")
                    .setLabel("تـأكـيـد")
                    .setStyle(Discord.ButtonStyle.Success),
                new Discord.ButtonBuilder()
                    .setCustomId("cancel_deliver_goods")
                    .setLabel("إلـغـاء")
                    .setStyle(Discord.ButtonStyle.Danger),
            );

            await interaction.reply({
                content: "**<:emoji_220:1366866029304873010> - هـل أنـت مـتـأكـد مـن بـدء عـمـلـيـة الـتـوصـيـل ؟**",
                components: [row],
                flags: Discord.MessageFlags.Ephemeral
            });

            const msg = await interaction.fetchReply();

            const collector = msg.createMessageComponentCollector({
                componentType: Discord.ComponentType.Button,
                time: 60000
            });

            collector.on("collect", async i => {

                if (i.user.id !== interaction.user.id)
                    return i.reply({ content: '❌ هذا التفاعل ليس لك', flags: Discord.MessageFlags.Ephemeral });

                if (i.customId === "cancel_deliver_goods") {
                    collector.stop();
                    return i.update({ content: "**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـتـوصـيـل**", components: [] });
                }

                if (i.customId === "confirm_deliver_goods") {
                    collector.stop();

                    let guildDB = await guildBase.findOne({ guild: interaction.guild.id });
                    let joinData = guildDB?.joins?.find(d => d.user === interaction.user.id);

                    if (!joinData)
                        return i.update({ content: "**<:emoji_285:1366866941947674794> - يـجـب أن تـكـون مـسـجـل دخـول أولاً**", components: [] });

                    let userDB = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                    let char = userDB.characters[joinData.character];

                    if (!char)
                        return i.update({ content: "**<:emoji_285:1366866941947674794> - لـم يـتـم الـعـثـور عـلـى الـشـخـصـيـة**", components: [] });

                    if (char.cuffed === true)
                        return i.update({ content: "**<:emoji_285:1366866941947674794> - لا يـمـكـنـك تـنـفـيـذ الـمـهـمـة و أنـت مـكـلـبـش**", components: [] });

                    let invMap = new Map(char.inv.map(it => [it.item.toLowerCase(), it]));
                    let key = "كرتون";

                    if (!invMap.has(key.toLowerCase()))
                        return i.update({ content: "**<:emoji_285:1366866941947674794> - لا تـمـلـك كـرتـون لـتـوصـيـلـه**", components: [] });

                    const randomImg = deliveryImages[Math.floor(Math.random() * deliveryImages.length)];

                    const embed = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setTitle("<:Se3_map:1465064799472980082> - مـهـمـة تـوصـيـل بـضـاعـة")
                        .setDescription("**<:emoji_252:1366866546793779352> - الـرجـاء مـنـك الـتـوجـه إلـى الـمـوقـع و فـي حـال الـوصـول أنـقـر الـزر أدنـاه\n\n<:emoji_220:1366865981632155649> - لـديـك 15 دقـيـقـة قـبـل إلـغـاء الـمـهـمـة**")
                        .setImage(randomImg)
                        .setTimestamp();

                    const row2 = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder()
                            .setCustomId("delivered_now")
                            .setLabel("تـم الـتـوصـيـل")
                            .setStyle(Discord.ButtonStyle.Success)
                    );

                    await i.update({
                        embeds: [embed],
                        components: [row2],
                        flags: Discord.MessageFlags.Ephemeral
                    });

                    const timeout = setTimeout(async () => {
                        client.activeDeliveries.delete(interaction.user.id);
                        try {
                            await interaction.user.send("**<:emoji_220:1366865981632155649> - أنـتـهـى الـوقـت , تـم إلـغـاء الـمـهـمـة .**");
                        } catch { }
                    }, 15 * 60 * 1000);

                    client.activeDeliveries.set(interaction.user.id, {
                        timeout,
                        image: randomImg
                    });
                }
            });
        }

        if (interaction.customId === "delivered_now") {

            if (!client.activeDeliveries.has(interaction.user.id)) {
                return interaction.reply({
                    content: "**<:emoji_285:1366866941947674794> - لا يـوجـد لـديـك عـمـلـيـة تـوصـيـل نـشـطـة**",
                    flags: Discord.MessageFlags.Ephemeral
                });
            }

            const deliveryData = client.activeDeliveries.get(interaction.user.id);
            clearTimeout(deliveryData.timeout);
            client.activeDeliveries.delete(interaction.user.id);

            await interaction.update({
                content: "**<:SouthHS:1369757461065498675> - تـم إرسـال الـتـعـلـيـمـات بـالـخـاص**",
                components: [],
                flags: Discord.MessageFlags.Ephemeral
            });

            const dm = await interaction.user.createDM();
            await dm.send("**<:emoji_211:1366863662563721347> - الـرجـاء إرسـال صـورة تـثـبـث أنـك فـي الـمـوقـع**");

            const collectorDM = dm.createMessageCollector({
                filter: m => m.author.id === interaction.user.id && m.attachments.size > 0,
                time: 120000
            });

            collectorDM.on("collect", async m => {
                collectorDM.stop();

                let guildDB = await guildBase.findOne({ guild: interaction.guild.id });
                let joinData = guildDB?.joins?.find(d => d.user === interaction.user.id);
                if (!joinData) return dm.send("** <:emoji_285:1366866941947674794> - لـم يـتـم الـعـثـور عـلـى تـسـجـيـل دخـولـك**");

                let userDB = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                let char = userDB.characters[joinData.character];
                if (!char) return dm.send("**<:emoji_285:1366866941947674794> - لـم يـتـم الـعـثـور عـلـى الـشـخـصـيـة**");

                let invMap = new Map(char.inv.map(it => [it.item.toLowerCase(), it]));
                let key = "كرتون";

                let item = invMap.get(key.toLowerCase());
                if (!item) return dm.send("**<:emoji_285:1366866941947674794> - لا يـوجـد كـرتـون فـي حـقـيـبـتـك**");

                item.count -= 1;
                if (item.count <= 0) invMap.delete(key.toLowerCase());

                const updatedInv = Array.from(invMap.values());

                let bonusMsg = "";
                let bonusLogMsg = "";
                let gotBonus = false;
                let earned = 0;

                if (Math.random() < BONUS_CHANCE) {
                    gotBonus = true;
                    const randomBonus = bonusItems[Math.floor(Math.random() * bonusItems.length)];
                    let bonusCount = Math.random() < DOUBLE_CHANCE ? 2 : 1;

                    let existingBonus = updatedInv.find(it => it.item.toLowerCase() === randomBonus.item.toLowerCase());
                    if (existingBonus) existingBonus.count += bonusCount;
                    else updatedInv.push({ item: randomBonus.item, count: bonusCount });

                    bonusMsg = `🎁 مكافأة نادرة: <:${randomBonus.item}:${randomBonus.emoji}> **${bonusCount}x ${randomBonus.item}**`;
                    bonusLogMsg = `${bonusCount}x ${randomBonus.item}`;

                    await userBase.updateOne(
                        { guild: interaction.guild.id, user: interaction.user.id },
                        { $set: { [`characters.${joinData.character}.inv`]: updatedInv } }
                    );
                } else {
                    earned = Math.floor(Math.random() * (50 - 20 + 1)) + 20;
                    await userBase.updateOne(
                        { guild: interaction.guild.id, user: interaction.user.id },
                        {
                            $set: {
                                [`characters.${joinData.character}.inv`]: updatedInv,
                                [`characters.${joinData.character}.cash`]: (char.cash || 0) + earned
                            }
                        }
                    );
                }

                if (gotBonus) {
                    await dm.send(`**<:South907:1369750926465699952> - تـم إسـتـلام الـصـورة\n\n<:emoji_224:1366866183781089282> - تـم سـحـب 1 كـرتـون مـن حـقـيـبـتـك\n${bonusMsg}**`);
                } else {
                    await dm.send(`**<:South907:1369750926465699952> - تـم إسـتـلام الـصـورة\n\n<:Se3_Money:1465070914436727034> - حـصـلـت عـلـى ${earned}$\n\n<:emoji_224:1366866183781089282> - تـم سـحـب 1 كـرتـون مـن حـقـيـبـتـك**`);
                }

                // لوق مع اسم اللاعب والمكافأة/المبلغ
                const log = interaction.guild.channels.cache.get(LOG_CHANNEL);
                if (log) {

                    let rewardText = gotBonus ? `**<:Se3_Money:1465070914436727034> - الـمـكـافـأة : ${bonusLogMsg}**` : `**<:Se3_Money:1465070914436727034> - الـمـبـلـغ : ${earned}$**`;

                    const embed1 = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**
<:emoji_252:1366866609414869092> - لـوق تـسـلـيـم بـضـاعـة

<:emoji_215:1366865818775851139> - الـلاعـب :
<@${interaction.user.id}>

${rewardText}

<:Se3_map:1465064799472980082> - صـورة الـمـوقـع الـمـطـلـوب
**`)
                        .setImage(deliveryData.image); // استخدام الرابط مباشرة

                    const embed2 = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**
<:emoji_338_1386210883331555358:1461359119335424145> - صـورة الـمـسـتـخـدم
**`)
                        .setImage("attachment://user.png");

                    await log.send({
                        embeds: [embed1, embed2],
                        files: [
                            { attachment: m.attachments.first().url, name: "user.png" }
                        ]
                    });
                }
            });

            collectorDM.on("end", c => {
                if (c.size === 0) try { dm.send("**<:emoji_220:1366865981632155649> - أنـتـهـى الـوقـت , تـم إلـغـاء الـمـهـمـة .**"); } catch { }
            });
        }
    }
};
