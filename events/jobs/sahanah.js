const Discord = require("discord.js"); 
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

const JOB_ROLE = "1462434753612349532";
const LOG_CHANNEL = "1365464948356157512";

/* صورة موقع العمل */
const LOC_IMAGES = [
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048211876839555/photo-output.jpg?ex=697ca4cb&is=697b534b&hm=4f7bbf243c5eb42f27b5718ca5048430f4f3a81ce80275a7e763748b1888a84d",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048221712351385/photo-output.jpg?ex=697ca4cd&is=697b534d&hm=2e00b4df7a3570f49a773d421f84689eab76acd6c0e8165d8306232973901e8c",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048231376158943/photo-output.jpg?ex=697ca4d0&is=697b5350&hm=65818862507cd8cb5ace648586251c8e39ef0c0d5adcf9367fc3dedc5ce7b1ea",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048243195449546/photo-output.jpg?ex=697ca4d3&is=697b5353&hm=dc34a32ca83cd4872237e25b58446143e92597bf8d86b3a7305d5019d6b248d2",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048254771986443/photo-output.jpg?ex=697ca4d5&is=697b5355&hm=2accedb58ec2a40b5d566d123bc4e78365b83c65dafc8d7a018a87b426258c28",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048265706541180/photo-output.jpg?ex=697ca4d8&is=697b5358&hm=8a808ee14223ae6cd9f90d6d4c97eceaf7fca81834040224b4a652de9eaf30c1",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048274711580810/photo-output.jpg?ex=697ca4da&is=697b535a&hm=c7d17da640dadad593b08d68642d24005d9cb27044da7e0b6fbed1f58e389c92",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048286644371476/photo-output.jpg?ex=697ca4dd&is=697b535d&hm=af0a4434f677976616432f5097de86ec6e1841502491f8362a121dfde2043e0f",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048295221858325/photo-output.jpg?ex=697ca4df&is=697b535f&hm=0c29de4331d953ac4e21b052cb441be0ec4ae46ed12abb616dafe2a28d326b3f",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048302268026964/photo-output.jpg?ex=697ca4e1&is=697b5361&hm=216f9a7e7fbed91b18189da170ee168d86f7ef71957b5bbac508a49c877b52d8",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048312816963791/photo-output.jpg?ex=697ca4e3&is=697b5363&hm=024849533116eaea31b9ffff9922d95ab71ccf49227eacef8bf775728898aca4",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048325978427476/photo-output.jpg?ex=697ca4e6&is=697b5366&hm=d87346baad632f47f7e8463000444674cfcb6a6ad6e9d81e4acd5673dd913470",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048336128770141/photo-output.jpg?ex=697ca4e9&is=697b5369&hm=f09022b924a48551f0c6863303a010141261bf0f97bb997ed9f2e7c2d9331db5",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048347185090635/photo-output.jpg?ex=697ca4eb&is=697b536b&hm=61d6cefe1d322489ce52bba105ae27c74c178802053d9d4d34098388612587e0",
  "https://cdn.discordapp.com/attachments/1407917877306331226/1466048356378743038/photo-output.jpg?ex=697ca4ee&is=697b536e&hm=863165b49c97dfe568413bab199cfe6550532ee845b728f4c3d7fa5900ef10c2"
];

/* صورة جاري التنظيف */
const CLEANING_IMAGE = "https://cdn.discordapp.com/attachments/1370090535108481095/1394426904806822008/copy_4A530BF2-6B21-4C72-B93E-450BB68CED87.gif";

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {

        if (!client.activeJobs)
            client.activeJobs = new Map();

        /* ========================= */
        /* Select Menu */
        /* ========================= */
        if (interaction.isStringSelectMenu()) {
            if (interaction.customId !== "sahanah_select") return;

            const value = interaction.values[0];

            if (value === "sahanah_start") {

                if (!interaction.member.roles.cache.has(JOB_ROLE)) {
                    return interaction.reply({
                        content: "❌ | انت لست موظف",
                        ephemeral: true
                    });
                }

                if (client.activeJobs.has(interaction.user.id)) {
                    return interaction.reply({
                        content: "⚠️ | لديك عملية جارية بالفعل",
                        ephemeral: true
                    });
                }

                const row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId("job_confirm")
                        .setLabel("تأكيد")
                        .setStyle(Discord.ButtonStyle.Success),
                    new Discord.ButtonBuilder()
                        .setCustomId("job_cancel")
                        .setLabel("إلغاء")
                        .setStyle(Discord.ButtonStyle.Danger)
                );

                return interaction.reply({
                    content: "هل أنت متأكد من بدء العمل؟",
                    components: [row],
                    ephemeral: true
                });
            }

            if (value === "sahanah_reset") {
                client.activeJobs.delete(interaction.user.id);
                return interaction.reply({
                    content: "♻️ | تم إعادة تعيين العملية",
                    ephemeral: true
                });
            }
        }

        /* ========================= */
        /* Buttons */
        /* ========================= */
        if (!interaction.isButton()) return;

        if (interaction.customId === "job_cancel") {
            return interaction.update({
                content: "❌ | تم إلغاء العملية",
                components: []
            });
        }

        if (interaction.customId === "job_confirm") {

            if (client.activeJobs.has(interaction.user.id)) {
                return interaction.reply({
                    content: "⚠️ | لديك عملية جارية بالفعل",
                    ephemeral: true
                });
            }

            const randomImage = LOC_IMAGES[Math.floor(Math.random() * LOC_IMAGES.length)];

            const timeout = setTimeout(() => {
                client.activeJobs.delete(interaction.user.id);
            }, 10 * 60 * 1000);

            client.activeJobs.set(interaction.user.id, {
                image: randomImage,
                timeout
            });

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setTitle("📍 موقع التنظيف")
                .setDescription("لديك **10 دقائق** للوصول\nاضغط (تم الوصول)")
                .setImage(randomImage);

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId("job_arrived")
                    .setLabel("تم الوصول")
                    .setStyle(Discord.ButtonStyle.Success)
            );

            await interaction.update({
                embeds: [embed],
                components: [row]
            });
        }

        /* ---------- تم الوصول ---------- */
        if (interaction.customId === "job_arrived") {

            const data = client.activeJobs.get(interaction.user.id);
            if (!data)
                return interaction.reply({
                    content: "❌ | لا توجد عملية نشطة",
                    ephemeral: true
                });

            clearTimeout(data.timeout);

            await interaction.update({
                content: "📩 | تم إرسال التعليمات بالخاص",
                embeds: [],
                components: []
            });

            const dm = await interaction.user.createDM();
            await dm.send("📸 أرسل صورة تثبت وصولك (لديك دقيقتين)");

            const collector = dm.createMessageCollector({
                filter: m => m.author.id === interaction.user.id && m.attachments.size > 0,
                time: 120000,
                max: 1
            });

            collector.on("collect", async m => {

                const cleaningEmbed = new Discord.EmbedBuilder()
                    .setColor("#ffaa00")
                    .setTitle("🧹 جاري التنظيف")
                    .setDescription("⏳ المدة: دقيقتين")
                    .setImage(CLEANING_IMAGE);

                await dm.send({ embeds: [cleaningEmbed] });

                setTimeout(async () => {

                    let guildDB = await guildBase.findOne({ guild: interaction.guild.id });
                    let joinData = guildDB?.joins?.find(j => j.user === interaction.user.id);
                    let userDB = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                    let char = userDB.characters[joinData.character];

                    let rewardText = "";
                    let logText = "";

                    if (Math.random() < 0.10) {
                        const items = ["فاتح_اقفال", "حديد_مصهور"];
                        const item = items[Math.floor(Math.random() * items.length)];
                        char.inv.push({ item, count: 1 });
                        rewardText = `🎁 | حصلت على ${item}`;
                        logText = item;
                    } else {
                        const cash = Math.floor(Math.random() * 31) + 20;
                        char.cash += cash;
                        rewardText = `💰 | حصلت على ${cash}$`;
                        logText = `${cash}$`;
                    }

                    await userDB.save();

                    const doneEmbed = new Discord.EmbedBuilder()
                        .setColor("#00ff88")
                        .setTitle("✅ انتهت المهمة")
                        .setDescription(rewardText);

                    await dm.send({ embeds: [doneEmbed] });

                    const log = interaction.guild.channels.cache.get(LOG_CHANNEL);
                    if (log) {
                        const embed1 = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription(`👤 الموظف: <@${interaction.user.id}>\n🎁 المكافأة: **${logText}**`)
                            .setImage(data.image)
                            .setTimestamp();

                        const embed2 = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setDescription("📸 صورة المستخدم")
                            .setImage("attachment://user.png");

                        await log.send({
                            embeds: [embed1, embed2],
                            files: [{
                                attachment: m.attachments.first().url,
                                name: "user.png"
                            }]
                        });
                    }

                    client.activeJobs.delete(interaction.user.id);

                }, 2 * 60 * 1000);
            });

            collector.on("end", c => {
                if (c.size === 0)
                    dm.send("⏰ انتهى الوقت، تم إلغاء العملية");
            });
        }
    }
};
