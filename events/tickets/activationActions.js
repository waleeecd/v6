const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

const Discord = require("discord.js");
const { addPoint } = require("../../configs/functions");

// حماية الأزرار من التكرار
const buttonLock = new Map();

// لمنع إرسال أكثر من طلب تفعيل
const pendingActivation = new Map();

module.exports = {
  name: "interactionCreate",
  run: async (interaction) => {

    const adminRole = "1365464138549297192"; // الرتبة المسموح لها
    const rolesToAdd = [
      "1365464287170007101"
    ];

    const oldRoles = [
      "1365464278886383626"
    ];

    // ================================
    // 1️⃣ زر فتح المودال لكتابة الايدي
    // ================================
    if (interaction.isButton() && interaction.customId === "activation_button") {

      if (pendingActivation.has(interaction.user.id)) {
        return interaction.reply({
          content: "❌ لديك طلب تفعيل **قيد المراجعة**، يرجى الانتظار حتى يتم قبوله أو رفضه.",
          ephemeral: true
        });
      }

      const modal = new ModalBuilder()
        .setCustomId("activation_modal")
        .setTitle("طـلـب تـفـعـيـل")
        .addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId("user_id")
              .setLabel("أكـتـب الأيـدي")
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
          )
        );

      return interaction.showModal(modal);
    }

    // ================================
    // 2️⃣ معالجة مودال التفعيل
    // ================================
    if (interaction.isModalSubmit() && interaction.customId === "activation_modal") {

      const userId = interaction.fields.getTextInputValue("user_id");

      if (pendingActivation.has(interaction.user.id)) {
        return interaction.reply({
          content: "**❌ - لديك طلب تفعيل قيد المراجعة ، يرجى الانتظار حتى يتم قبوله أو رفضه .**",
          ephemeral: true
        });
      }

      const activationChannel = await interaction.guild.channels.fetch("1365466408598900826");
      if (!activationChannel)
        return interaction.reply({ content: "**❌ روم التفعيل غير موجود**", ephemeral: true });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`accept|${interaction.user.id}|${userId}`)
          .setLabel("قـبـول الـتـفـعـيـل")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`deny|${interaction.user.id}|${userId}`)
          .setLabel("رفـض الـتـفـعـيـل")
          .setStyle(ButtonStyle.Danger)
      );

      const embed = new EmbedBuilder()
        .setColor("#470283")
        .setTitle("**طـلـب تـفـعـيـل جـديـد**")
        .setDescription(`**الايـدي : ${userId}\n\nالـعـضـو :<@${interaction.user.id}>**`);

      const msg = await activationChannel.send({
        content: `<@&${adminRole}>`,
        embeds: [embed],
        components: [row]
      });

      pendingActivation.set(interaction.user.id, msg.id);
      buttonLock.set(msg.id, false);

      return interaction.reply({ content: "**<:South907:1369750926465699952> - تـم إرسـال طـلـب الـتـفـعـيـل**", ephemeral: true });
    }

    // ================================
    // 3️⃣ زر القبول
    // ================================
    if (interaction.isButton() && interaction.customId.startsWith("accept|")) {

      if (!interaction.member.roles.cache.has(adminRole))
        return interaction.reply({ content: "**❌ - ليس لديك صلاحية تنفيذ هذا الإجراء .**", ephemeral: true });

      const msgId = interaction.message.id;

      if (buttonLock.get(msgId))
        return interaction.reply({ content: "**❌ تم تنفيذ هذا الطلب مسبقاً**", ephemeral: true });

      buttonLock.set(msgId, true);

      await interaction.deferReply({ ephemeral: true });

      const parts = interaction.customId.split("|");
      const requesterId = parts[1];
      const idToSet = parts.slice(2).join("|"); // أي شيء بعد | يبقى كامل

      const member = await interaction.guild.members.fetch(requesterId).catch(() => null);
      if (!member)
        return interaction.editReply({ content: "**❌ لم أستطع العثور على العضو**" });

      // تغيير النك نيم بالضبط كما كتبه الشخص
      await member.setNickname(`${idToSet}`).catch(() => {});

      // إضافة رتب التفعيل
      for (const roleId of rolesToAdd) {
        await member.roles.add(roleId).catch(() => {});
      }

      // إزالة رتب قديمة خاصة بغير المفعلين
      for (const oldRole of oldRoles) {
        if (member.roles.cache.has(oldRole)) {
          await member.roles.remove(oldRole).catch(() => {});
        }
      }

      // رسالة خاصة للعضو
      await member.send({
        embeds: [
          new Discord.EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1369765598887940107/banner_copy.png")
            .setDescription(`**<:emoji_252:1366866609414869092> - South Side System .\n\n<:emoji_215:1366865818775851139> - عـزيـزي الـلاعـب | ${member}\n\n<:emoji_252:1366866546793779352> - تـم تـفـعـيـلـك مـن قـبـل الإداري | ${interaction.user}\n\n<:emoji_224:1366866183781089282> - يـرجـى قـراءة الـقـوانـيـن و إنـشـاء هـويـتـك مـن خـلال الـضـغـط عـلـى الـزر فـي الأسـفـل\n\n<a:AnimEmoteLoveRed:1367113045729345538> - مـتـمـنـيـن لـك الـتـوفـيـق **`),
        ],
        components: [
          new Discord.ActionRowBuilder().addComponents(
            new Discord.ButtonBuilder()
              .setStyle(Discord.ButtonStyle.Link)
              .setURL("https://discord.com/channels/872243913279299584/1365464972187926618")
              .setEmoji("<:South_Side:1369372298959654924>")
              .setLabel("قـوانـيـن الـسـيـرفـر"),

            new Discord.ButtonBuilder()
              .setStyle(Discord.ButtonStyle.Link)
              .setURL("https://discord.com/channels/872243913279299584/1365465620325339216")
              .setEmoji("<:South_Side:1369372298959654924>")
              .setLabel("إنـشـاء شـخـصـيـة")
          )
        ]
      }).catch(() => {});

      addPoint(interaction.guild.id, interaction.user.id, "tf3el", 2);

      await interaction.message.edit({ components: [] });

      pendingActivation.delete(requesterId);

      // لوق القبول
      const logChannel = interaction.guild.channels.cache.get("1365466775952822362");
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setColor("#470283")
          .setTitle("**<:South907:1369750926465699952> - تـمـت عـمـلـيـة قـبـول التفعيل**")
          .setDescription(`**الـعـضـو :** <@${requesterId}>\n**الايـدي :** ${idToSet}\n**الإداري :** <@${interaction.user.id}>`)
          .setTimestamp();

        logChannel.send({ embeds: [logEmbed] });
      }

      return interaction.editReply({ content: "**<:South907:1369750926465699952> - تـم قـبـول الـتـفـعـيـل و إضـافـة نـقـطـتـيـن لـك**" });
    }

    // ================================
    // 4️⃣ زر الرفض
    // ================================
    if (interaction.isButton() && interaction.customId.startsWith("deny|")) {

      if (!interaction.member.roles.cache.has(adminRole))
        return interaction.reply({ content: "**❌ ليس لديك صلاحية تنفيذ هذا الإجراء.**", ephemeral: true });

      const msgId = interaction.message.id;

      if (buttonLock.get(msgId))
        return interaction.reply({ content: "**❌ تم تنفيذ هذا الطلب مسبقاً**", ephemeral: true });

      buttonLock.set(msgId, true);

      const rows = interaction.message.components.map(row =>
        new ActionRowBuilder().addComponents(
          row.components.map(btn =>
            ButtonBuilder.from(btn).setDisabled(true)
          )
        )
      );
      await interaction.message.edit({ components: rows });

      const modal = new ModalBuilder()
        .setCustomId(`denyModal|${interaction.customId}`)
        .setTitle("سـبـب الـرفـض")
        .addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId("deny_reason")
              .setLabel("أكـتـب سـبـب الـرفـض")
              .setStyle(TextInputStyle.Paragraph)
              .setRequired(true)
          )
        );

      return interaction.showModal(modal);
    }

    // ================================
    // 5️⃣ معالجة مودل الرفض
    // ================================
    if (interaction.isModalSubmit() && interaction.customId.startsWith("denyModal|")) {

      const originalId = interaction.customId.replace("denyModal|", "");
      const parts = originalId.split("|");

      const requesterId = parts[1];
      const idToSet = parts.slice(2).join("|"); // يبقى كامل

      const reason = interaction.fields.getTextInputValue("deny_reason");

      const member = await interaction.guild.members.fetch(requesterId).catch(() => null);
      if (!member)
        return interaction.reply({ content: "**❌ لم أستطع العثور على العضو**", ephemeral: true });

      await member.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#470283")
            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1369765598887940107/banner_copy.png")
            .setDescription(`**<:emoji_285:1366866941947674794> - تـم رفـض طـلـب تـفـعـيـلـك\n\n الـسـبـب : \\${reason}\\ **`)
        ]
      }).catch(() => {});

      addPoint(interaction.guild.id, interaction.user.id, "tf3el", 2);

      await interaction.message.edit({ components: [] });

      pendingActivation.delete(requesterId);

      const logChannel = interaction.guild.channels.cache.get("1365466775952822362");
      if (logChannel) {
        const logEmbed = new EmbedBuilder()
          .setColor("#470283")
          .setTitle("**<:South907:1369750926465699952> - تـمـت عـمـلـيـة رفـض التفعيل**")
          .setDescription(`**الـعـضـو :** <@${requesterId}>\n**الأيـدي : ** ${idToSet}\n**الإداري :** <@${interaction.user.id}>\n**الـسـبـب :**  \`${reason}\``)
          .setTimestamp();

        logChannel.send({ embeds: [logEmbed] });
      }

      return interaction.reply({ content: "**<:South907:1369750926465699952> - تـم رفـض التفعيل و إضـافـة نـقـطـتـيـن لـك**", ephemeral: true });
    }
  }
};
