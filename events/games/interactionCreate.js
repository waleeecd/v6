const {  
    EmbedBuilder, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle 
} = require("discord.js"); 

const userBase = require("../../Database/userBase");
const guildBase = require('../../Database/guildBase');
const { addPoint } = require("../../configs/functions");

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {
        // ================== المنيو (طلب جمس / ريست) ==================
        if (interaction.isStringSelectMenu() && interaction.customId === "fuel_menu") {
            if (interaction.values[0] === "fuel_gmc") {
                let modal = new ModalBuilder()
                    .setCustomId("gmc_request_modal")
                    .setTitle("طـلـب جـمـس");

                let q1 = new TextInputBuilder()
                    .setCustomId("gmc_complaint")
                    .setLabel("مـا هـي الـشـكـوى ؟")
                    .setStyle(TextInputStyle.Paragraph)
                    .setRequired(true);

                let q2 = new TextInputBuilder()
                    .setCustomId("gmc_id")
                    .setLabel("أيـديـك سـونـي")
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                let q3 = new TextInputBuilder()
                    .setCustomId("gmc_location")
                    .setLabel("مـوقـعـك")
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                modal.addComponents(
                    new ActionRowBuilder().addComponents(q1),
                    new ActionRowBuilder().addComponents(q2),
                    new ActionRowBuilder().addComponents(q3),
                );

                await interaction.showModal(modal);
            }

            if (interaction.values[0] === "fuel_reset") {
                await interaction.reply({ content: "**<:South907:1369750926465699952> - تـم عـمـل ريـسـتـارت لـلـقـائـمـة .**", ephemeral: true });
            }
        }

        // ================== ارسال الطلب الى روم ==================
        if (interaction.isModalSubmit() && interaction.customId === "gmc_request_modal") {
            let complaint = interaction.fields.getTextInputValue("gmc_complaint");
            let id = interaction.fields.getTextInputValue("gmc_id");
            let location = interaction.fields.getTextInputValue("gmc_location");

            let targetChannel = interaction.guild.channels.cache.get("1410926432384843777");
            if (!targetChannel) return;

            let embed = new EmbedBuilder()
                .setColor("#470283")
                .setTitle("<:emoji_252:1366866609414869092> - South Side")
                .setDescription(`**<:emoji_215:1366865818775851139> - الـعـضـو : ${interaction.user}\n\n<:emoji_224:1366866183781089282> - الـشـكـوى : ${complaint}\n\n<:emoji_250:1366866402132099124> - أيـدي الـعـضـو : ${id}\n\n<:emoji_217:1366865933066567871> - مـوقـع الـعـضـو : ${location}**`)
                .setFooter({ text: "طـلـب جـمـس أسـود" })
                .setTimestamp()
                .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1410924158682136627/IMG_8206.png?ex=68b2c905&is=68b17785&hm=152da095047378ec623dc9a2f36d23b5cbe4a57700e5a8f26075d98b6dbedaf9");

            let row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`gmc_accept_${interaction.user.id}`)
                    .setLabel("قـبـول")
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(`gmc_reject_${interaction.user.id}`)
                    .setLabel("رفـض")
                    .setStyle(ButtonStyle.Danger)
            );

            await targetChannel.send({ 
                content: `<@&1365464139920703539>`, 
                embeds: [embed], 
                components: [row] 
            });

            await interaction.reply({ content: "**<:South907:1369750926465699952>  - تـم إرسـال طـلـبـك بـنـجـاح ، سـيـتـم الـرد عـلـيـك فـي الـخـاص .**", ephemeral: true });
        }

        // ================== التفاعل مع زر القبول ==================
        if (interaction.isButton() && interaction.customId.startsWith("gmc_accept_")) {
            if (!interaction.member.roles.cache.has("1365464139920703539")) {
                return interaction.reply({ content: "**<:emoji_285:1366866941947674794> - لـيـس لـديـك صـلاحـيـة .**", ephemeral: true });
            }

            let message = await interaction.message.fetch();

            // قفل الأزرار فور الضغط لمنع ضغط أكثر من شخص
            let disabledRow = new ActionRowBuilder().addComponents(
                message.components[0].components.map(btn => ButtonBuilder.from(btn).setDisabled(true))
            );
            await message.edit({ components: [disabledRow] });

            let userId = interaction.customId.split("_")[2];
            let member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) return interaction.reply({ content: "**❌ العضو غير موجود .**", ephemeral: true });

            // تحديث النقاط في userBase
            let userData = await userBase.findOne({ user: member.id });
            if (!userData) userData = new userBase({ user: member.id });
            userData.gmc = (userData.gmc || 0) + 1;
            await userData.save();

            // إضافة النقاط الإدارية باستخدام addPoint
            addPoint(interaction.guild.id, interaction.user.id, "gmc", 1);

            // رسالة خاصة للعضو
            let dmEmbed = new EmbedBuilder()
                .setColor("#470283")
                .setDescription("**<:South907:1369750926465699952> -  تـم قـبـول طـلـبـك بـنـجـاح .**");
            await member.send({ embeds: [dmEmbed] }).catch(() => {});

            // لوق القبول
            let logChannel = interaction.guild.channels.cache.get("1410927921798971423");
            if (logChannel) {
                let logEmbed = new EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`<:South907:1369750926465699952> - تـم قـبـول طـلـب جـمـس\n\n<:emoji_248:1366866328526520341> - المـسـؤول : ${interaction.user}\n\n<:emoji_215:1366865818775851139> - الـعـضـو : ${member}`);
                logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ content: "**<:South907:1369750926465699952> - تـم قـبـول الـطـلـب و إضـافـة 1 نـقـطـة .**", ephemeral: true });
        }

        // ================== التفاعل مع زر الرفض ==================
        if (interaction.isButton() && interaction.customId.startsWith("gmc_reject_")) {
            if (!interaction.member.roles.cache.has("1365464139920703539")) {
                return interaction.reply({ content: "**❌ ماعندك صلاحية تضغط هذا الزر .**", ephemeral: true });
            }

            let message = await interaction.message.fetch();

            // قفل الأزرار فور الضغط
            let disabledRow = new ActionRowBuilder().addComponents(
                message.components[0].components.map(btn => ButtonBuilder.from(btn).setDisabled(true))
            );
            await message.edit({ components: [disabledRow] });

            let userId = interaction.customId.split("_")[2];
            let member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) return interaction.reply({ content: "**❌ العضو غير موجود .**", ephemeral: true });

            // مودل سبب الرفض
            let modal = new ModalBuilder()
                .setCustomId(`gmc_reject_reason_${userId}`)
                .setTitle("سـبـب الـرفـض");

            let reasonInput = new TextInputBuilder()
                .setCustomId("reason")
                .setLabel("مـا هـو سـبـب الـرفـض ؟")
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

            modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
            await interaction.showModal(modal);
        }

        // ================== ارسال سبب الرفض ==================
        if (interaction.isModalSubmit() && interaction.customId.startsWith("gmc_reject_reason_")) {
            let userId = interaction.customId.split("_")[3];
            let member = await interaction.guild.members.fetch(userId).catch(() => null);
            let reason = interaction.fields.getTextInputValue("reason");

            if (!member) return interaction.reply({ content: "**❌ العضو غير موجود .**", ephemeral: true });

            let dmEmbed = new EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_285:1366866941947674794> - تـم رفـض طـلـبـك\n\n<:emoji_224:1366866183781089282> - الـسـبـب : ${reason}**`);
            await member.send({ embeds: [dmEmbed] }).catch(() => {});

            let logChannel = interaction.guild.channels.cache.get("1410927921798971423");
            if (logChannel) {
                let logEmbed = new EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_285:1366866941947674794> - تـم رفـض طـلـب جـمـس\n\n<:emoji_248:1366866328526520341> - الـمـسـؤول : ${interaction.user}\n\n<:emoji_215:1366865818775851139> - الـعـضـو : ${member}\n\n<:emoji_224:1366866183781089282> - الـسـبـب : ${reason}**`);
                logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ content: "**<:South907:1369750926465699952> - تـم رفـض الـطـلـب بـنـجـاح .**", ephemeral: true });
        }
    }
};
