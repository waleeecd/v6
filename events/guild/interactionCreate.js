const Discord = require("discord.js");
const guildBase = require("../../Database/guildBase");

const LOG_CHANNEL_ID = "1365466810916540456";
const CATEGORY_ID = "1372518582176452628";

// الرتب المصرح لها
const OWNERS_ROLES = [
  "1367616970777694219",
  "1460222613803634789"
];

module.exports = {
  name: "interactionCreate",
  run: async (interaction, client) => {

    function hasOwnerRole(member) {
      return OWNERS_ROLES.some(r => member.roles.cache.has(r));
    }

    // ================= فتح تذكرة =================
    if (interaction.isButton() && interaction.customId === "owners_ticket_button") {

      const check = interaction.guild.channels.cache.find(
        ch => ch.topic === interaction.user.id && ch.name.startsWith("ticket-")
      );

      if (check) {
        return interaction.reply({
          content: `**❌ - لديك تذكرة مفتوحة بالفعل: ${check}**`,
          ephemeral: true
        });
      }

      const channelName = `ticket-${interaction.user.username}`;

      try {
        const ch = await interaction.guild.channels.create({
          name: channelName,
          type: Discord.ChannelType.GuildText,
          parent: CATEGORY_ID,
          topic: interaction.user.id,
          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: [Discord.PermissionFlagsBits.ViewChannel]
            },
            {
              id: interaction.user.id,
              allow: [
                Discord.PermissionFlagsBits.ViewChannel,
                Discord.PermissionFlagsBits.SendMessages,
                Discord.PermissionFlagsBits.ReadMessageHistory
              ]
            },
            ...OWNERS_ROLES.map(r => ({
              id: r,
              allow: [
                Discord.PermissionFlagsBits.ViewChannel,
                Discord.PermissionFlagsBits.SendMessages,
                Discord.PermissionFlagsBits.ReadMessageHistory
              ]
            }))
          ]
        });

        await interaction.reply({
          content: `**<:South907:1369750926465699952> تـم فـتـح تـذكـرتـك بـنـجـاح ${ch}**`,
          ephemeral: true
        });

        const embed = new Discord.EmbedBuilder()
          .setColor("#470283")
          .setDescription(`**<:emoji_224:1366866183781089282> - الـرجـاء كـتابـة مـوضـوعـك و إنـتـظـار الـرد مـن الـمـسـؤولـيـن .**`)
          .setTimestamp();

        const row = new Discord.ActionRowBuilder().addComponents(
          new Discord.ButtonBuilder()
            .setCustomId("owners_claim_ticket")
            .setLabel("اسـتـلام الـتذكرة")
            .setStyle(Discord.ButtonStyle.Success),

          new Discord.ButtonBuilder()
            .setCustomId("owners_close_ticket")
            .setLabel("قـفـل الـتـذكـرة")
            .setStyle(Discord.ButtonStyle.Danger)
        );

        ch.send({
          content: `<@${interaction.user.id}> | ${OWNERS_ROLES.map(r => `<@&${r}>`).join(" ")}`,
          embeds: [embed],
          components: [row]
        });

      } catch (err) {
        console.log(err);
        interaction.reply({
          content: "❌ حدث خطأ أثناء إنشاء التذكرة",
          ephemeral: true
        });
      }
    }

    // ================= استلام التذكرة =================
    if (interaction.isButton() && interaction.customId === "owners_claim_ticket") {

      if (!hasOwnerRole(interaction.member)) {
        return interaction.reply({
          content: "**❌ ليس لديك صلاحية استلام التذكرة**",
          ephemeral: true
        });
      }

      if (interaction.channel.claimedBy) {
        if (interaction.channel.claimedBy !== interaction.user.id) {
          return interaction.reply({
            content: `❌ هذه التذكرة مستلمة بالفعل بواسطة <@${interaction.channel.claimedBy}>`,
            ephemeral: true
          });
        }
      } else {
        interaction.channel.claimedBy = interaction.user.id;
      }

      let db = await guildBase.findOne({ guild: interaction.guild.id });
      if (!db) db = await guildBase.create({ guild: interaction.guild.id });

      let count = db.ticketCounts.get(interaction.user.id) || 0;
      db.ticketCounts.set(interaction.user.id, count + 1);
      await db.save();

      const row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
          .setCustomId("owners_close_ticket")
          .setLabel("قـفـل الـتذكرة")
          .setStyle(Discord.ButtonStyle.Danger),

        new Discord.ButtonBuilder()
          .setCustomId("owners_unclaim_ticket")
          .setLabel("تـرك الـتذكرة")
          .setStyle(Discord.ButtonStyle.Secondary)
      );

      await interaction.update({
        content: `**🎟️ - تـم إسـتـلام الـتذكرة مـن قـبـل | ${interaction.user}**`,
        components: [row]
      });

      const welcomeEmbed = new Discord.EmbedBuilder()
        .setColor("#470283")
        .setAuthor({
          name: "🎟️ - تـم إسـتـلام تـذكـرتـك",
          iconURL: interaction.guild.iconURL({ dynamic: true })
        })
        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
        .setDescription(`
**<:emoji_224:1366866183781089282> - الـرجـاء كـتـابـة مـشـكـلـتـك الآن  
${interaction.user} سـيـقـوم بـخـدمـتـك .**
`)
        .setFooter({
          text: interaction.guild.name,
          iconURL: interaction.guild.iconURL({ dynamic: true })
        })
        .setTimestamp();

      interaction.channel.send({
        content: `<@${interaction.channel.topic}>`,
        embeds: [welcomeEmbed]
      });

    }

    // ================= ترك التذكرة =================
    if (interaction.isButton() && interaction.customId === "owners_unclaim_ticket") {

      if (!hasOwnerRole(interaction.member)) {
        return interaction.reply({
          content: "❌ ليس لديك صلاحية",
          ephemeral: true
        });
      }

      const db = await guildBase.findOne({ guild: interaction.guild.id });
      if (db) {
        let current = db.ticketCounts.get(interaction.user.id) || 0;
        if (current > 0) db.ticketCounts.set(interaction.user.id, current - 1);
        await db.save();
      }

      interaction.channel.claimedBy = null;

      const row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
          .setCustomId("owners_claim_ticket")
          .setLabel("اسـتـلام الـتذكرة")
          .setStyle(Discord.ButtonStyle.Success),

        new Discord.ButtonBuilder()
          .setCustomId("owners_close_ticket")
          .setLabel("قـفـل الـتذكرة")
          .setStyle(Discord.ButtonStyle.Danger)
      );

      await interaction.update({
        content: "**❌ - تـم تـرك الـتذكرة**",
        components: [row]
      });

      const embed = new Discord.EmbedBuilder()
        .setColor("#470283")
        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
        .setDescription(`**<:emoji_224:1366866183781089282> - تـم تـرك الـتـذكـرة مـن قـبـل : ${interaction.user}**`)
        .setTimestamp();

      interaction.channel.send({
        content: `${OWNERS_ROLES.map(r => `<@&${r}>`).join(" ")}`,
        embeds: [embed]
      });

      const log = interaction.guild.channels.cache.get(LOG_CHANNEL_ID);
      if (log) log.send({ embeds: [embed] });
    }

    // ================= قفل التذكرة =================
    if (interaction.isButton() && interaction.customId === "owners_close_ticket") {
      if (!hasOwnerRole(interaction.member)) {
        return interaction.reply({
          content: "❌ ليس لديك صلاحية قفل التذكرة",
          ephemeral: true
        });
      }

      const row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
          .setCustomId("owners_confirm_close")
          .setLabel("تـاكـيـد الـقـفـل")
          .setStyle(Discord.ButtonStyle.Danger),

        new Discord.ButtonBuilder()
          .setCustomId("owners_cancel_close")
          .setLabel("إلـغـاء")
          .setStyle(Discord.ButtonStyle.Secondary),
      );

      return interaction.reply({
        content: "**هـل أنـت مـتـأكـد مـن قـفـل الـتـذكـرة ؟**",
        components: [row],
        ephemeral: true
      });
    }

    if (interaction.isButton() && interaction.customId === "owners_cancel_close") {
      return interaction.update({
        content: "**❌ - تـم إلـغـاء عـمـلـيـة الـقـفـل**",
        components: []
      });
    }

    if (interaction.isButton() && interaction.customId === "owners_confirm_close") {

      if (!hasOwnerRole(interaction.member)) {
        return interaction.reply({
          content: "**❌ ليس لديك صلاحية قفل التذكرة**",
          ephemeral: true
        });
      }

      const userId = interaction.channel.topic;

      await interaction.update({
        content: "**🔒- جـاري قـفـل الـتـذكرة...**",
        components: []
      });

      await interaction.channel.send(`**🔒 - تـم قـفـل الـتذكرة بـواسـطـة | ${interaction.user}**`);

      const logChannel = interaction.guild.channels.cache.get(LOG_CHANNEL_ID);
      if (logChannel) {
        const embed = new Discord.EmbedBuilder()
          .setColor("#470283")
          .setDescription(`
**<:emoji_252:1366866609414869092> - لـوق تـكـت الأونـر

<:emoji_215:1366865818775851139> - الـعـضـو : <@${userId}>
<:emoji_224:1366866183781089282> - تـم قـفـل الـتـذكـرة بـواسـطـة : ${interaction.user}
<:SouthHS:1369757461065498675> - أسـم الـتـذكـرة : ${interaction.channel.name}**`)
          .setTimestamp();

        logChannel.send({ embeds: [embed] });
      }

      setTimeout(() => {
        interaction.channel.delete().catch(() => {});
      }, 3000);
    }

  }
};
