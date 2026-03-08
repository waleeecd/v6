const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "interactionCreate",
  async run(interaction, client) {
    if (!interaction.isButton()) return;

    // زر قبول
    if (interaction.customId.startsWith("apply_accept_")) {
      const targetId = interaction.customId.split("apply_accept_")[1];
      const member = await client.users.fetch(targetId).catch(() => null);

      if (!interaction.member.permissions.has("8"))
        return interaction.reply({ content: "❌ ليس لديك صلاحية.", ephemeral: true });

      // تعطيل الزرين
      const disabledRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setLabel("قبول").setStyle(ButtonStyle.Success).setDisabled(true),
        new ButtonBuilder().setLabel("رفض").setStyle(ButtonStyle.Danger).setDisabled(true)
      );

      const embed = EmbedBuilder.from(interaction.message.embeds[0])
        .setColor("#470283")
        .addFields({ 
    name: "الـحـالـة:", 
    value: `<:South907:1369750926465699952> تـم قـبـول الـتـقـديـم بواسطة <@${interaction.user.id}>`
});

      await interaction.update({ embeds: [embed], components: [disabledRow] });

      if (member)
        member.send("**<a:emoji_41:1426203691287052398> - تـم قـبـول تـقـديـمـك عـلـى الإدارة , لـديـك 3 أيـام لإجـراء الـمـقـابـلـة الإداريـة , فـي حـال مـرور الـمـدة ولـم تـجـري الـمـقـابـلـة سـيـتـم سـحـب الـرتـبـه**").catch(() => {});

      return;
    }

    // زر رفض
    if (interaction.customId.startsWith("apply_reject_")) {
      const targetId = interaction.customId.split("apply_reject_")[1];
      const member = await client.users.fetch(targetId).catch(() => null);

      if (!interaction.member.permissions.has("8"))
        return interaction.reply({ content: "❌ ليس لديك صلاحية.", ephemeral: true });

      const disabledRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setLabel("قـبـول").setStyle(ButtonStyle.Success).setDisabled(true),
        new ButtonBuilder().setLabel("رفـض").setStyle(ButtonStyle.Danger).setDisabled(true)
      );

      const embed = EmbedBuilder.from(interaction.message.embeds[0])
        .setColor("#470283")
        .addFields({ 
    name: "الـحـالـة:", 
    value: `<:emoji_285:1366866941947674794> - تـم رفـض الـتـقـديـم بواسطة <@${interaction.user.id}>`
});
      
      await interaction.update({ embeds: [embed], components: [disabledRow] });

      if (member)
        member.send("**<:emoji_285:1366866941947674794> - تـم رفـض تـقـديـمـك عـلـى الإدارة , مـعـوض خـيـر و بـإذن الـلـه تـعـوض بـالـجـايـات**").catch(() => {});

      return;
    }
  },
};
