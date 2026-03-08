const guildBase = require('../../Database/guildBase')
const { ActionRowBuilder, EmbedBuilder, ButtonBuilder } = require("discord.js");

module.exports = {
    name: `رومات`,
    description: "لتعين الرومات",
    default_member_permissions: "8",

    options: [
        {
            name: "المباشرين",
            description: "لتعين روم حالة السيرفر",
            type: 1,
            options: [
                {
                    name: "التسجيل",
                    type: 7,
                    channel_types: [0],
                    description: "ارفق الروم الذي تريد تعينه لتسجيل الدخول والخروج",
                    required: true
                },
                {
                    name: "القائمة",
                    type: 7,
                    channel_types: [0],
                    description: "ارفق الروم الذي تريد تعينه لقائمة المباشرين",
                    required: true
                },
                {
                    name: "الاولوية",
                    type: 7,
                    channel_types: [0],
                    description: "ارفق الروم الذي تريد تعينه للاولوية",
                    required: true
                }
            ]
        },
        {
            name: "الدعم",
            description: "لتعيين رومات الدعم الفني",
            type: 1,
            options: [
                {
                    name: "الصوتي",
                    type: 7,
                    channel_types: [2],
                    description: "ارفق الروم الذي تريد تعيينه للدعم الصوتي",
                    required: true
                },
                {
                    name: "الكتابي",
                    type: 7,
                    channel_types: [0],
                    description: "ارفق الروم الذي تريد تعيينه للدعم الكتابي",
                    required: true
                },
                {
                    name: "الاشعارات_الصوتية",
                    type: 7,
                    channel_types: [0],
                    description: "ارفق الروم الذي تريد تعيينه للاشعارات الصوتية",
                    required: true
                },
                {
                    name: "الاشعارات_الكتابية",
                    type: 7,
                    channel_types: [0],
                    description: "ارفق الروم الذي تريد تعيينه للاشعارات الكتابية",
                    required: true
                }
            ]
        }
    ],

    run: async (client, interaction) => {
        if (interaction.commandName !== "رومات") return;

        let db = await guildBase.findOne({ guild: interaction.guild.id });
        if (!db) db = new guildBase({ guild: interaction.guild.id });

        const sub = interaction.options.getSubcommand();
        let changes = [];

        // ======================= المباشرين =======================
        if (sub === "المباشرين") {
            let loginChannel = interaction.options.getChannel("التسجيل");
            let listChannel = interaction.options.getChannel("القائمة");
            let firstChannel = interaction.options.getChannel("الاولوية");

            if (!db.policejoins) db.policejoins = [];

            let loginEmbed = new EmbedBuilder()
                .setColor("#030292")
                .setFooter({ text: "Police System" })
                .setThumbnail("https://i.postimg.cc/x1JLc2jy/B95-CAEF0-6-D78-4-D0-E-95-C6-6565-B4-D59-F36.png")
                .setDescription(`**<:emoji_222:1366866131754811475> - دفـتـر الـحـضـور .
                
<:emoji_224:1366866183781089282> - لـوحـة تـحـكـم الـمـبـاشـريـن .**`);

            let row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("loginpolice_join")
                    .setLabel("تـسـجـيـل دخـول")
                    .setEmoji("<a:90:1367113171801870420>")
                    .setStyle("Secondary"),

                new ButtonBuilder()
                    .setCustomId("loginpolice_leave")
                    .setLabel("تـسـجـيـل خـروج")
                    .setEmoji("<a:91:1367113204391608421>")
                    .setStyle("Secondary")
            );

            await loginChannel.send({
                embeds: [loginEmbed],
                components: [row]
            });

            let listEmbed = new EmbedBuilder()
                .setColor("#030292")
                .setImage("https://i.postimg.cc/DySQsYQD/IMG-7532.png")
                .setThumbnail("https://i.postimg.cc/x1JLc2jy/B95-CAEF0-6-D78-4-D0-E-95-C6-6565-B4-D59-F36.png")
                .setDescription(`**<:emoji_222:1366866131754811475> - قـائـمـة الـمـبـاشـريـن .

${db.policejoins.length > 0
                    ? db.policejoins.map((b, i) => `${i + 1} - <@${b.user}> <a:90:1367113171801870420>`).join("\n")
                    : "لا يوجد أحد مباشر حالياً"}
                    
\`\` Police System . \`\`**`);

            let msg = await listChannel.send({ embeds: [listEmbed] });

            db.joinChannels = {
                login: loginChannel.id,
                list: listChannel.id,
                first: firstChannel.id
            };

            db.listMessage = msg.id;

            changes.push(`التسجيل: ${loginChannel.name} (${loginChannel.id})`);
            changes.push(`القائمة: ${listChannel.name} (${listChannel.id})`);
            changes.push(`الاولوية: ${firstChannel.name} (${firstChannel.id})`);
        }

        // ======================= الدعم =======================
        if (sub === "الدعم") {
            let voice = interaction.options.getChannel("الصوتي");
            let text = interaction.options.getChannel("الكتابي");
            let voiceAds = interaction.options.getChannel("الاشعارات_الصوتية");
            let textAds = interaction.options.getChannel("الاشعارات_الكتابية");

            db.staff_channels = {
                voice: voice.id,
                voiceAds: voiceAds.id,
                text: text.id,
                textAds: textAds.id
            };

            changes.push(`الصوتي: ${voice.name} (${voice.id})`);
            changes.push(`الكتابي: ${text.name} (${text.id})`);
            changes.push(`الاشعارات الصوتية: ${voiceAds.name} (${voiceAds.id})`);
            changes.push(`الاشعارات الكتابية: ${textAds.name} (${textAds.id})`);
        }

        await db.save();

        // DM OWNER
        try {
            let owner = await client.users.fetch("1260498471119486986");
            await owner.send({
                content: `🚨 **تنبيه تعديل أوامر السلاش**
👤 المستخدم: ${interaction.user.tag} (${interaction.user.id})
⚙️ التعديل: ${sub}
📌 الرومات التي تم تعيينها:
${changes.map(c => `- ${c}`).join("\n")}`
            });
        } catch (err) {
            console.log("فشل إرسال تنبيه للمالك");
        }

        await interaction.reply({
            content: `✅ تم تعيين الرومات بنجاح`,
            ephemeral: true
        });
    }
};
