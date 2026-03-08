// events/interactionCreate.js
const Discord = require('discord.js'); // ✅ مهم
const userBase = require('../../Database/userBase');
const { itemName, checkNumber } = require("../../configs/functions");

module.exports = {
  name: 'interactionCreate',
  run: async (interaction, client) => {
    if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

    // اختيار الغرض من المنيو
    if (interaction.isStringSelectMenu() && interaction.customId.startsWith("confiscateSelect_")) {
      const parts = interaction.customId.split("_");
      const targetId = parts[1];
      const targetCharIndex = parts[2];
      const officerId = parts[parts.length - 1];

      const selectedItem = interaction.values[0];
      if (interaction.user.id !== officerId) return;

      const modal = new Discord.ModalBuilder()
        .setCustomId(`confiscateModal_${targetId}_${targetCharIndex}_${selectedItem}_${officerId}`)
        .setTitle('مـصـادرة غـرض');

      const input = new Discord.ActionRowBuilder().addComponents(
        new Discord.TextInputBuilder()
          .setCustomId("amount")
          .setLabel(`كـمـيـة الـمـصـادرة مـن (${itemName(selectedItem)})`)
          .setStyle(Discord.TextInputStyle.Short)
          .setRequired(true)
      );

      modal.addComponents(input);
      await interaction.showModal(modal);
    }

    // إرسال نموذج الكمية
    if (interaction.isModalSubmit() && interaction.customId.startsWith("confiscateModal_")) {
      const parts = interaction.customId.split("_");
      const targetId = parts[1];
      const targetCharIndex = parts[2];
      const officerId = parts[parts.length - 1];
      const itemId = parts.slice(3, -1).join("_"); // ✅ يرجّع الاسم الكامل حتى لو فيه "_"

      if (interaction.user.id !== officerId) return;

      const amountRaw = interaction.fields.getTextInputValue("amount");
      const amount = Number(amountRaw);
      if (isNaN(amount) || amount <= 0 || amountRaw.startsWith("+") || checkNumber(amountRaw)) {
        return interaction.reply({ content: `**:x: - الكمية المدخلة غير صالحة.**`, ephemeral: true });
      }

      const [targetDoc, officerDoc] = await Promise.all([
        userBase.findOne({ guild: interaction.guild.id, user: targetId }),
        userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
      ]);
      if (!targetDoc || !officerDoc) {
        return interaction.reply({ content: `**:x: - حدث خطأ في البيانات.**`, ephemeral: true });
      }

      const targetData = targetDoc.characters?.[Number(targetCharIndex)];
      const officerData = officerDoc.characters?.[0];
      if (!targetData || !officerData) {
        return interaction.reply({ content: `**:x: - لا يمكن قراءة بيانات الحقيبة.**`, ephemeral: true });
      }

      const item = targetData.inv?.find(i => i.item === itemId);
      if (!item || item.count < amount) {
        return interaction.reply({ content: `**:x: - الشخص لا يملك هذه الكمية من الغرض.**`, ephemeral: true });
        }

      // تعديل حقائب الطرفين
      item.count -= amount;
      if (item.count <= 0) {
        targetData.inv = targetData.inv.filter(i => i.item !== itemId);
      }

      if (!officerData.inv) officerData.inv = [];
      const officerItem = officerData.inv.find(i => i.item === itemId);
      if (officerItem) officerItem.count += amount;
      else officerData.inv.push({ item: itemId, count: amount });

      targetDoc.markModified(`characters.${targetCharIndex}.inv`);
      officerDoc.markModified(`characters.0.inv`);
      await Promise.all([targetDoc.save(), officerDoc.save()]);

      await interaction.reply({
        content: `**✅ تم مصادرة ${amount} من ${itemName(itemId)} من <@${targetId}> وتم إضافتها إلى حقيبتك .**`,
        ephemeral: true
      });

      const logChannel = client.channels.cache.get("1392666835241009182");
      if (logChannel) {
        const logEmbed = new Discord.EmbedBuilder()
          .setColor("#d42d2d")
          .setTitle("🚔 لـوق الـمـصـادرة")
          .addFields(
            { name: "👮‍♂️ المصادِر", value: `<@${officerId}>`, inline: false },
            { name: "🎯 المستهدف", value: `<@${targetId}>`, inline: false },
            { name: "📦 الغرض", value: `${itemName(itemId)}`, inline: false },
            { name: "🔢 الكمية", value: `${amount}`, inline: false }
          )
          .setTimestamp();

        logChannel.send({ embeds: [logEmbed] }).catch(() => null);
      }
    }
  }
};
