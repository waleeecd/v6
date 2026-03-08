const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

// تخزين التقديمات المعلقة
const pendingApplications = new Map();

module.exports = {
  name: "interactionCreate",
  async run(interaction, client) {
    if (!interaction.isButton()) return;

    // =========================================================
    // الرتب المخولة
    // =========================================================
    const allowedRoles = [
      "1365464122430324830",
      "1365464122430324830"
    ];

    const hasAccess =
      interaction.member.roles.cache.has(allowedRoles[0]) ||
      interaction.member.roles.cache.has(allowedRoles[1]);

    // =========================================================
    // الرتب المحظورة من التقديم
    // =========================================================
    const blockedRoles = [
      "1365464239099220040",
      "1365464237710770267"
    ];

    if (interaction.customId === "apply_admin_button") {
      for (const roleId of blockedRoles) {
        if (interaction.member.roles.cache.has(roleId)) {
          return interaction.reply({
            content: "**❌ لا يمكنك تقديم الإدارة، أنت محظور من دخول الإدارة.**",
            ephemeral: true,
          });
        }
      }
    }

    // =========================================================
    // قبول التقديم
    // =========================================================
    if (interaction.customId.startsWith("apply_accept_")) {
      if (!hasAccess)
        return interaction.reply({
          content: "❌ لا يمكنك استخدام هذا الزر.",
          ephemeral: true,
        });

      const targetId = interaction.customId.replace("apply_accept_", "");
      const targetUser = await client.users.fetch(targetId).catch(() => null);

      // إزالة التقديم من قائمة المعلقين
      pendingApplications.delete(targetId);

      const disabled = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("disabled_accept")
          .setLabel("قـبـول")
          .setStyle(ButtonStyle.Success)
          .setDisabled(true),
        new ButtonBuilder()
          .setCustomId("disabled_reject")
          .setLabel("رفـض")
          .setStyle(ButtonStyle.Danger)
          .setDisabled(true)
      );

      const embed = EmbedBuilder.from(interaction.message.embeds[0])
        .setColor("#470283")
        .addFields({ 
    name: "الـحـالـة:", 
    value: `<:South907:1369750926465699952> تـم قـبـول الـتـقـديـم بواسطة <@${interaction.user.id}>`
});

      await interaction.update({ embeds: [embed], components: [disabled] });

      if (targetUser) {
        targetUser.send("**<a:emoji_41:1426203691287052398> - تـم قـبـول تـقـديـمـك عـلـى الإدارة , لـديـك 3 أيـام لإجـراء الـمـقـابـلـة الإداريـة , فـي حـال مـرور الـمـدة ولـم تـجـري الـمـقـابـلـة سـيـتـم سـحـب الـرتـبـه**").catch(() => {});

        // ⚡ إعطاء الرتبة عند القبول
        const guild = interaction.guild;
        const member = await guild.members.fetch(targetId).catch(() => null);
        if (member) {
          const roleId = "1365464161127104654"; // الرتبة المراد إعطاؤها
          await member.roles.add(roleId).catch(() => {});
        }
      }

      return;
    }

    // =========================================================
    // رفض التقديم
    // =========================================================
    if (interaction.customId.startsWith("apply_reject_")) {
      if (!hasAccess)
        return interaction.reply({
          content: "**❌ - لا يمكنك استخدام هذا الزر .**",
          ephemeral: true,
        });

      const targetId = interaction.customId.replace("apply_reject_", "");
      const targetUser = await client.users.fetch(targetId).catch(() => null);

      // إزالة التقديم من قائمة المعلقين
      pendingApplications.delete(targetId);

      const disabled = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("disabled_accept")
          .setLabel("قـبـول")
          .setStyle(ButtonStyle.Success)
          .setDisabled(true),
        new ButtonBuilder()
          .setCustomId("disabled_reject")
          .setLabel("رفـض")
          .setStyle(ButtonStyle.Danger)
          .setDisabled(true)
      );

      const embed = EmbedBuilder.from(interaction.message.embeds[0])
        .setColor("#470283")
        .addFields({ 
    name: "الـحـالـة:", 
    value: `<:emoji_285:1366866941947674794> - تـم رفـض الـتـقـديـم بواسطة <@${interaction.user.id}>`
});
      
      await interaction.update({ embeds: [embed], components: [disabled] });

      if (targetUser) {
        targetUser.send("**<:emoji_285:1366866941947674794> - تـم رفـض تـقـديـمـك عـلـى الإدارة , مـعـوض خـيـر و بـإذن الـلـه تـعـوض بـالـجـايـات**").catch(() => {});
      }

      return;
    }

    // =========================================================
    // زر التقديم (الأسئلة بالخاص)
    // =========================================================
    if (interaction.customId !== "apply_admin_button") return;

    const user = interaction.user;

    // 🚫 منع الإداري من التقديم
    if (interaction.member.roles.cache.has("1365464138549297192")) {
      return interaction.reply({
        content: "**❌ - أنت إداري لا يمكنك التقديم**",
        ephemeral: true,
      });
    }

    // 🔥 منع التقديم المكرر
    if (pendingApplications.has(user.id)) {
      return interaction.reply({
        content: "**<:emoji_285:1366866941947674794> - لـديـك تـقـديـم قـيـد الـمـراجـعـة , لا يـمـكـنـك الـتـقـديـم**",
        ephemeral: true,
      });
    }

    // تسجيل أن لديه تقديم قيد المراجعة
    pendingApplications.set(user.id, true);

    const applyRoom = "1365466426760106054";

    const questions = [
      "**الأسـم الـكـريـم**",
      "**الـعـمـر الـحـقـيـقـي**",
      "**الـبـلـد**",
      "**خـبـراتـك الإداريـه بـالـتـفـصـيـل**",
      "**تـفـاعـلـك عـلـى مـدار كـم؟**",
      "**هـل كـنـت إداري سـابـق فـي سـاوث سـايـد؟**",
      "**هـل أنـت إداري فـي سـيـرفـر اخـر حـالـيـا؟**",
      "**هـل كـنـت إداري فـي سـيـرفـر اخـر سـابـقـا؟**",
      "**هـل تـحـضـر حـمـلات الـنـشـر كـل أسـبـوع؟**",
      "**تـفـاعـلـك فـي الأقـيـام؟**",
      "**لـمـاذا قـدمـت عـلـى إدارة سـاوث سـايـد بـالـتـحـديـد؟**",
      "**كـم لـك مـدة بـالـسـيـرفـر**",
      "**مـن هـو رئـيـس سـيـرفـر سـاوث سـايـد**",
      "**هـل تـحـضـر إجـتـمـاعـات الإدارة**",
      "**هـل لـديـك إمـكـانـيـة بـدخـول رومـات صـوتـيـة؟**",
      "**كـيـف عـرفـت سـيـرفـر سـاوث سـايـد؟**"
    ];

    let answers = [];
    let dm;

    try {
      dm = await user.createDM();
    } catch {
      pendingApplications.delete(user.id);

      return interaction.reply({
        content: "**<:emoji_285:1366866941947674794> - أفـتـح الـخـاص حـتـى نـقـدر نـرسـل لـك الأسـئـلـة .**",
        ephemeral: true,
      });
    }

    await interaction.reply({
      content: "**<:emoji_250:1366866402132099124> - تـم إرسـال الأسـئـلـة فـي الـخـاص .**",
      ephemeral: true,
    });

    await dm.send("**<:emoji_250:1366866402132099124> - سـيـتـم الان إرسـال 16 سـؤال , الـرجـاء الاجـابـة عـلـى كـل سـؤال بـمـفـرده .**");

    for (let i = 0; i < questions.length; i++) {
      await dm.send(`**الـسـؤال ${i + 1}:**\n${questions[i]}`);

      const collected = await dm
        .awaitMessages({ max: 1, time: 300000, errors: ["time"] })
        .catch(() => null);

      if (!collected) {
        pendingApplications.delete(user.id);
        return dm.send("**<:emoji_285:1366866941947674794> - أنـتـهـى الـوقـت أعـد الـتـقـديـم مرة أخرى .**");
      }

      answers.push(collected.first().content);
    }

    const channel = client.channels.cache.get(applyRoom);
    if (!channel) {
      pendingApplications.delete(user.id);
      return dm.send("**<:emoji_285:1366866941947674794> - لم يتم العثور على روم التقديم .**");
    }

    const embed = new EmbedBuilder()
      .setTitle("**<:emoji_250:1366866402132099124> - تـقـديـم جـديـد**")
      .setThumbnail(user.displayAvatarURL())
      .setColor("#470283")
      .setFooter({ text: "South Side System" })
      .setTimestamp();

    questions.forEach((q, i) => {
      embed.addFields({
        name: `الـسـؤال ${i + 1}: ${q}`,
        value: answers[i] || "بدون إجابة",
      });
    });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`apply_accept_${user.id}`)
        .setLabel("قـبـول")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`apply_reject_${user.id}`)
        .setLabel("رفـض")
        .setStyle(ButtonStyle.Danger)
    );

    await channel.send({
      content: `${user}`,
      embeds: [embed],
      components: [row],
    });

    await dm.send("**<:South907:1369750926465699952> - تـم إرسـال طـلـبـك بـنـجـاح**");
  },
};
