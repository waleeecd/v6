const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require("discord.js");

// خريطة الوظائف مع رتبها
const roleMap = {
  "عصابة": [
    "1365464353649852476",
    "1365464351011639337",
    "1406885344091046009",
    "1365464352345292873",
    "1365464354937503745",
    "1365464360281178312",
    "1399215393171832864",
    "1365464349568663552",
    "1365464346708279417",
    "1365464348046262373",
    "1365464345433210970",
    "1365464412298678334",
    "1387141547191046255",
    "1378690311953322055",
    "1365464343948427284",
    "1365464342463647815",
    "1365464341138116648",
    "1367075649747156992",
    "1365464338093183168",
    "1365464339494211714",
    "1407398132366573691",
    "1365464334280560681",
    "1399215719178178712"
  ],

  "عسكري": [
    "1388947834199474346",
    "1388948331060920330",
    "1376680715332227163",
    "1376681261682397376",
    "1365660998429708409",
    "1365464216982654986",
    "1365464215678226473",
    "1365464413775200266",
    "1365464415335612499",
    "1365464406372126780",
    "1365464405080281231",
    "1365464403427856506",
    "1365464401557192824",
    "1365464400085127299",
    "1365464398524584037",
    "1365464397056835704",
    "1365464394955231302",
    "1365464393176846336",
    "1365464391360843778",
    "1365659973517836339",
    "1365464390094159943",
    "1365464388328362066",
    "1365464385782546462",
    "1365464384314409020",
    "1365464382951264256",
    "1365464381076406416",
    "1365464379646152705",
    "1365464378081804298",
    "1365657367928377396",
    "1399789375402938428",
    "1396608244608405524",
    "1365464171105357884",
    "1365464295848017970",
    "1365464376395431966",
    "1365464374818377848",
    "1365464372406910988"
  ],

  "مسعف": [
    "555555555555555555",
    "666666666666666666"
  ],

  "وزارة العدل": [
    "1365464371215601734",
    "1365464369894522900",
    "1365464368405418146",
    "1399362572116824186",
    "1365464366799130684",
    "1365464365314211975",
    "1365464363242229840"
  ]
};

module.exports = {
  name: "interactionCreate",
  run: async (interaction, client) => {

    if (interaction.isButton() && interaction.customId === "resign_request_button") {

      const modal = new ModalBuilder()
        .setCustomId(`resign_modal_${interaction.user.id}`)
        .setTitle("تقديم استقالة")
        .addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId("job_role")
              .setLabel("وظيفتك (عصابة - عسكري - مسعف - وزارة العدل)")
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
          ),
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId("resign_reason")
              .setLabel("سبب تقديم الاستقالة")
              .setStyle(TextInputStyle.Paragraph)
              .setRequired(true)
          ),
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId("job_duration")
              .setLabel("كم لك مدة في الوظيفة")
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
          )
        );

      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith("resign_modal_")) {
      const userId = interaction.customId.split("_")[2];
      if (interaction.user.id !== userId)
        return interaction.reply({ content: "❌ هذا المودال ليس لك", ephemeral: true });

      await interaction.deferReply({ ephemeral: true });

      const jobRole = interaction.fields.getTextInputValue("job_role");
      const reason = interaction.fields.getTextInputValue("resign_reason");
      const duration = interaction.fields.getTextInputValue("job_duration");

      if (!["عصابة", "عسكري", "مسعف", "وزارة العدل"].includes(jobRole)) {
        return interaction.editReply({ content: "❌ الوظيفة غير صحيحة، اكتب واحدة من: عصابة - عسكري - مسعف - وزارة العدل" });
      }

      const member = await interaction.guild.members.fetch(userId).catch(() => null);
      if (!member)
        return interaction.editReply({ content: "❌ لم أستطع العثور على العضو" });

      const rolesToRemove = roleMap[jobRole] || [];
      for (const roleId of rolesToRemove) {
        if (member.roles.cache.has(roleId)) {
          await member.roles.remove(roleId).catch(() => {});
        }
      }

      const logChannel = interaction.guild.channels.cache.get("1365464948356157512");
      if (logChannel) {
        const embed = new EmbedBuilder()
          .setColor("#470283")
          .setTitle("تم تقديم استقالة")
          .setDescription(`
**العضو:** <@${userId}>
**الوظيفة:** ${jobRole}
**السبب:** ${reason}
**مدة الوظيفة:** ${duration}
**المسؤول:** <@${interaction.user.id}>`)
          .setTimestamp();

        logChannel.send({ embeds: [embed] });
      }

      return interaction.editReply({ content: "✅ تم تقديم الاستقالة بنجاح" });
    }
  }
};
