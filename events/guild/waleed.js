const Discord = require("discord.js");
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

const LOG_CHANNEL = "1365464948356157512";

const images = [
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

        if (!client.activeSearch)
            client.activeSearch = new Map();

        if (interaction.customId === "search_goods") {

            if (client.activeSearch.has(interaction.user.id)) {
                return interaction.reply({
                    content: "**<:emoji_285:1366866941947674794> - لـديـك حـالـيـا عـمـلـيـة بـحـث جـاريـة , تـنـتـهـي الـعـمـلـيـة بـعـد 15د تـلـقـائـيـا .",
                    flags: Discord.MessageFlags.Ephemeral
                });
            }

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId("confirm_search_goods")
                    .setLabel("تـأكـيـد")
                    .setStyle(Discord.ButtonStyle.Success),

                new Discord.ButtonBuilder()
                    .setCustomId("cancel_search_goods")
                    .setLabel("إلـغـاء")
                    .setStyle(Discord.ButtonStyle.Danger),
            );

            await interaction.reply({
                content: "**<:emoji_220:1366866029304873010> - هـل أنـت مـتـأكـد مـن بـدء عـمـلـيـة الـبـحـث ؟**",
                components: [row],
                flags: Discord.MessageFlags.Ephemeral
            });

            const msg = await interaction.fetchReply();

            const collector = msg.createMessageComponentCollector({
                componentType: Discord.ComponentType.Button,
                time: 60_000
            });

            collector.on("collect", async i => {

                if (i.user.id !== interaction.user.id) return i.reply({
                    content: "❌ هذا الأمر ليس لك",
                    flags: Discord.MessageFlags.Ephemeral
                });

                if (i.customId === "cancel_search_goods") {
                    collector.stop();
                    return i.update({
                        content: "**<:emoji_285:1366866941947674794> - تـم إلـغـاء عـمـلـيـة الـتـوصـيـل**",
                        components: []
                    });
                }

                if (i.customId === "confirm_search_goods") {
                    collector.stop();

                    let guildDB = await guildBase.findOne({ guild: interaction.guild.id });
                    let joinData = guildDB?.joins?.find(d => d.user === interaction.user.id);

                    if (!joinData) {
                        return i.update({
                            content: "**<:emoji_285:1366866941947674794> - يـجـب أن تـكـون مـسـجـل دخـول أولاً**",
                            components: []
                        });
                    }

                    let userDB = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                    let char = userDB.characters[joinData.character];

                    if (char.cuffed === true) {
                        return i.update({
                            content: "**<:emoji_285:1366866941947674794> - لا يـمـكـنـك تـنـفـيـذ الـمـهـمـة و أنـت مـكـلـبـش**",
                            components: []
                        });
                    }

                    const random = images[Math.floor(Math.random() * images.length)];

                    const embed = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setTitle("<:Se3_map:1465064799472980082> - مـهـمـة بـحـث عـن بـضـاعـة")
                        .setDescription("**<:emoji_252:1366866546793779352> - الـرجـاء مـنـك الـتـوجـه إلـى الـمـوقـع و فـي حـال الـوصـول أنـقـر الـزر أدنـاه\n\n<:emoji_220:1366865981632155649> - لـديـك 15 دقـيـقـة قـبـل إلـغـاء الـمـهـمـة**")
                        .setImage(random)
                        .setTimestamp();

                    const row2 = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder()
                            .setCustomId("reach_site")
                            .setLabel("تـم الـوصـول")
                            .setStyle(Discord.ButtonStyle.Success)
                    );

                    await i.update({
                        content: "",
                        embeds: [embed],
                        components: [row2],
                        flags: Discord.MessageFlags.Ephemeral
                    });

                    client.tempSearchImage = random;

                    const timeout = setTimeout(async () => {
                        client.activeSearch.delete(interaction.user.id);
                        try { await interaction.user.send("**<:emoji_220:1366865981632155649> - أنـتـهـى الـوقـت , تـم إلـغـاء الـمـهـمـة .**"); }
                        catch { }
                    }, 15 * 60 * 1000);

                    client.activeSearch.set(interaction.user.id, timeout);
                }
            });

            collector.on("end", collected => {
                if (collected.size === 0) {
                    interaction.editReply({
                        content: "**<:emoji_220:1366865981632155649> - أنـتـهـى الـوقـت , تـم إلـغـاء الـمـهـمـة .**",
                        components: []
                    }).catch(() => { });
                }
            });
        }

        if (interaction.customId === "reach_site") {

            if (!client.activeSearch.has(interaction.user.id)) {
                return interaction.reply({
                    content: "**<:emoji_285:1366866941947674794> - لا يـوجـد لـديـك عـمـلـيـة بـحـث نـشـطـة**",
                    flags: Discord.MessageFlags.Ephemeral
                });
            }

            clearTimeout(client.activeSearch.get(interaction.user.id));
            client.activeSearch.delete(interaction.user.id);

            await interaction.update({
                content: "**<:SouthHS:1369757461065498675> - تـم إرسـال الـتـعـلـيـمـات بـالـخـاص**",
                components: [],
                embeds: [],
                flags: Discord.MessageFlags.Ephemeral
            });

            const dm = await interaction.user.createDM();
            await dm.send("**<:emoji_211:1366863662563721347> - الـرجـاء إرسـال صـورة تـثـبـت أنـك فـي الـمـوقـع , لـديـك دقـيـقـتـيـن**");

            let guildDB = await guildBase.findOne({ guild: interaction.guild.id });
            let joinData = guildDB?.joins?.find(d => d.user === interaction.user.id);
            let userDB = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            let char = userDB.characters[joinData.character];

            const collectorDM = dm.createMessageCollector({
                filter: m => m.author.id === interaction.user.id && m.attachments.size > 0,
                time: 120000
            });

            collectorDM.on("collect", async m => {
                collectorDM.stop();

                const invMap = new Map(char.inv.map(item => [item.item.toLowerCase(), item]));
                const itemName = "كرتون";
                const key = itemName.toLowerCase();

                if (invMap.has(key)) {
                    invMap.get(key).count += 1;
                } else {
                    invMap.set(key, { item: itemName, count: 1 });
                }

                const updatedInv = Array.from(invMap.values());

                await userBase.updateOne(
                    { guild: interaction.guild.id, user: interaction.user.id },
                    { $set: { [`characters.${joinData.character}.inv`]: updatedInv } }
                );

                await dm.send("**<:South907:1369750926465699952> - تـم إسـتـلام الـصـورة\n\n<:emoji_224:1366866183781089282> - تـم إضـافـة 1 كـرتـون إلـى حـقـيـبـتـك\n**");

                const log = interaction.guild.channels.cache.get(LOG_CHANNEL);
                if (log) {
                    // Embed صورة البحث
                    const embedSearch = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setTitle("📦 إنهاء مهمة بحث")
                        .setDescription(`**تم إعطاء غرض (كرتون)**`)
                        .addFields(
                            { name: "اللاعب", value: `<@${interaction.user.id}>`, inline: true },
                            { name: "ID", value: `${interaction.user.id}`, inline: true }
                        )
                        .setTimestamp()
                        .setImage(client.tempSearchImage);

                    // Embed صورة العضو
                    const embedUser = new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setTitle("📷 صورة اللاعب")
                        .setImage(m.attachments.first().url)
                        .setTimestamp();

                    log.send({ embeds: [embedSearch, embedUser] });
                }
            });

            collectorDM.on("end", async collected => {
                if (collected.size === 0) {
                    dm.send("**<:emoji_220:1366865981632155649> - أنـتـهـى الـوقـت , تـم إلـغـاء الـمـهـمـة .**");
                }
            });
        }
    }
};
