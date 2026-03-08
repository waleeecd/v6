const { EmbedBuilder } = require('discord.js');
const { getActiveCharacter } = require('./_mohalfa_utils');
const guildBase = require('../../Database/guildBase');

console.log('تم تحميل ملف كشف-مخالفات');

const allowedChannelId = '1400171429378658456'; 

module.exports = {
  name: 'كشف-مخالفات',
  aliases: ['-كشف', 'كشف_مخالفات'],
  description: 'عرض مخالفات العضو حسب الشخصية المسجل دخولها',
  run: async (client, message, args) => {
    const embedColor = '#470283';
    if (message.channel.id !== allowedChannelId) {
      return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لا يمكنك استخدام الأمر في هذا الروم.')] });
    }

    console.log('تم تنفيذ أمر كشف-مخالفات');
    let user = message.mentions.users.first();
    if (!user) user = message.author;

    const mention = `<@${user.id}>`;

    const activeChar = await getActiveCharacter(message.guild.id, user.id);
    if (!activeChar) {
      console.log('العضو غير مسجل دخوله');
      return message.reply({ content: mention, embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**:x: | هـذا الـعـضـو غـيـر مـسـجـل دخـولـه .**')] }).catch(e => console.log('خطأ في الرد (غير مسجل دخوله):', e));
    }

    const char = activeChar.characterData;
    const violations = Array.isArray(char.violations) ? char.violations : [];
    console.log(`مخالفات العضو (${user.id}):`, violations);
    if (!violations.length) {
      console.log('لا يوجد مخالفات');
      return message.reply({ content: mention, embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**<:emoji_215:1366865818775851139> - عـزيـزي الـمـواطـن لا يـوجـد مـخـالـفـات مـسـجـلـة عـلـيـك حـاليـاً .**')] }).catch(e => console.log('خطأ في الرد (لا يوجد مخالفات):', e));
    }

    let page = 0;
    const pageSize = 5;
    const totalPages = Math.ceil(violations.length / pageSize);
    function getEmbed(page) {
      const start = page * pageSize;
      const end = start + pageSize;
      const pageViolations = violations.slice(start, end);
      return new EmbedBuilder()
        .setColor(embedColor)
        .setTitle('**__<:emoji_250:1366866402132099124> - الـمـخـالـفـات الـمـسـجـلـة عـلـيـك__**')
        .setDescription(pageViolations.map(v => `**- ${v.name} (${v.value} ريال)**`).join('\n'))
        .setFooter({ text: `صـفـحـة ${page + 1} مـن ${totalPages}` });
    }
    const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
    function getRow(page) {
      return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('prev')
          .setLabel('<:south1:1375821640746926230>')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId('next')
          .setLabel('<:south2:1375821665543393320>')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === totalPages - 1)
      );
    }
    let replyMsg = await message.reply({ content: mention, embeds: [getEmbed(page)], components: totalPages > 1 ? [getRow(page)] : [] });
    if (totalPages > 1) {
      const filter = i => i.user.id === message.author.id && ['prev', 'next'].includes(i.customId);
      const collector = replyMsg.createMessageComponentCollector({ filter, time: 120000 });
      collector.on('collect', async i => {
        if (i.customId === 'prev' && page > 0) page--;
        if (i.customId === 'next' && page < totalPages - 1) page++;
        await i.update({ embeds: [getEmbed(page)], components: [getRow(page)] });
      });
      collector.on('end', async () => {
        try { await replyMsg.edit({ components: [] }); } catch {}
      });
    }
  }
};
