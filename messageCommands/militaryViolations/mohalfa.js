const guildBase = require('../../Database/guildBase');
const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ComponentType } = require('discord.js');
const { getActiveCharacter } = require('./_mohalfa_utils');

module.exports = {
  name: 'مخالفة',
  aliases: ['-مخالفة'],
  description: 'اعطاء مخالفة مرورية لعضو (كتابي بقائمة)',
  run: async (client, message, args) => {
    const allowedRoleId = '1365464415335612499';     
    const allowedChannelId = '1400171780471001178'; 
    const embedColor = '#470283';

    if (message.channel.id !== allowedChannelId) return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لا يمكنك استخدام الأمر في هذا الروم.')] });
    if (!message.member.roles.cache.has(allowedRoleId)) return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لا يمكنك استخدام الأمر، فقط الرتبة المسموحة.')] });

    const user = message.mentions.users.first();
    if (!user) return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription('يرجى منشن العضو الذي تريد إعطاؤه المخالفة.')] });
    if (user.id === message.author.id) return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لا يمكنك إعطاء نفسك مخالفة.')] });

    const activeChar = await getActiveCharacter(message.guild.id, user.id);
    if (!activeChar) {
      return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | هذا العضو غير مسجل دخوله على أي شخصية حالياً.')] });
    }

    let db = await guildBase.findOne({ guild: message.guild.id });
    if (!db || !db.militaryViolations || db.militaryViolations.length === 0) {
      return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لا يوجد مخالفات عسكرية مضافة.')] });
    }
    const uniqueViolations = [];
    const usedNames = new Set();
    for (const v of db.militaryViolations) {
      if (!usedNames.has(v.name)) {
        uniqueViolations.push(v);
        usedNames.add(v.name);
      }
    }
    const options = uniqueViolations.slice(0, 25).map(v => ({
      label: `${v.name}`,
      value: v.name,
      description: `الـمـبـلـغ : ${v.value} ريال`
    }));
    const select = new StringSelectMenuBuilder()
      .setCustomId('select_violations')
      .setPlaceholder('أخـتـر الـمـخـالـفـات')
      .setMinValues(1)
      .setMaxValues(Math.min(5, options.length))
      .addOptions(options);
    const row = new ActionRowBuilder().addComponents(select);
    const sent = await message.reply({
      embeds: [new EmbedBuilder().setColor(embedColor).setDescription(`**أخـتـر الـمـخـالـفـات الـتـي تـريـد إعـطـاؤهـا لـ ${user}**`)],
      components: [row]
    });
    const filter = i => i.customId === 'select_violations' && i.user.id === message.author.id;
    try {
      const collected = await sent.awaitMessageComponent({ filter, componentType: ComponentType.StringSelect, time: 60000 });
      const selectedNames = collected.values.slice(0, 5);
      const found = db.militaryViolations.filter(v => selectedNames.includes(v.name));
      const total = found.reduce((sum, v) => sum + (v.value || 0), 0);

      const userBase = require('../../Database/userBase');
      const userDb = await userBase.findOne({ guild: message.guild.id, user: user.id });
      if (userDb && userDb.characters && userDb.characters[activeChar.characterIndex]) {
        if (!Array.isArray(userDb.characters[activeChar.characterIndex].violations)) {
          userDb.characters[activeChar.characterIndex].violations = [];
        }
        for (const v of found) {
          userDb.characters[activeChar.characterIndex].violations.push({ name: v.name, value: v.value, date: Date.now(), officer: message.author.id });
        }
        await userDb.save();
        console.log('بعد الحفظ - مخالفات الشخصية:', userDb.characters[activeChar.characterIndex].violations);
      }

      const embed = new EmbedBuilder()
        .setColor(embedColor)
        .setThumbnail('https://cdn.discordapp.com/attachments/1178728266386274384/1249412828378587246/IMG_20240610_011259_066.jpg')
        .setDescription(`**__<:emoji_224:1366866183781089282> - تـم إعـطـاء مـواطـن مـخـالـفـة مـروريـة \n\n <:emoji_222:1366866131754811475> - مـن قـبـل : ${message.member}\n  <:emoji_215:1366865818775851139> - الـعـضـو : ${user}\n\n <:emoji_250:1366866402132099124> - الـمـخـالـفـات :\n${found.map(v => `- ${v.name} (${v.value} ريال)`).join('\n')}\n\n <:emoji_43:1367128329462874153> - الـقـيـمـة : ${total}  ريال __**`)
        .setTimestamp();
      const logChannelId = "1392488540817981471";
      const logChannel = message.guild.channels.cache.get(logChannelId);
      if (logChannel) {
        await logChannel.send({
          embeds: [
            new EmbedBuilder()
              .setColor(embedColor)
              .setTitle('لوق إعطاء مخالفة عسكرية')
              .setDescription(
                `الـعـضـو : ${user}\n` +
                `مـن قـبـل : ${message.member}\n` +
                `الـمـخـالـفـات :\n${found.map(v => `- ${v.name} (${v.value} ريال)`).join('\n')}\n` +
                `الـقـيـمـة : ${total} ريال\n` +
                `رقـم الـشـخـصـيـة : ${activeChar.characterIndex + 1}`
              )
              .setTimestamp()
          ]
        });
      }

      const dmEmbed = new EmbedBuilder()
        .setColor(embedColor)
        .setDescription(`**__<:emoji_224:1366866183781089282> - تـم إعـطاك مـخـالفـة مـروريـة \n\n <:emoji_222:1366866131754811475> - مـن قـبـل الـعـسـكـري : ${message.member}\n\n<:emoji_250:1366866402132099124> - الـمـخـالـفـات :\n${found.map(v => `- ${v.name} (${v.value} ريال)`).join('\n')}\n\n<:emoji_43:1367128329462874153> - الـقـيـمـة : ${total} ريال\n\n<:emoji_215:1366865818775851139> - رقـم الـشـخـصـيـة : ${activeChar.characterIndex + 1}\n\n<:emoji_211:1366863662563721347> - تـنـبـيـه : فـي حـال عـدم الـسـداد خـلال 10 ايـام سـيـتـم إيـقـاف خـدمـاتـك\n\n<:emoji_252:1366866609414869092> - South Side System__**`)
        .setTimestamp();
      const payChannelUrl = 'https://discordapp.com/channels/872243913279299584/1400171568738472016'; 
      const payButton = new (require('discord.js')).ButtonBuilder()
        .setLabel('تـسـديـد')
        .setStyle(require('discord.js').ButtonStyle.Link)
        .setURL(payChannelUrl);
      const payRow = new ActionRowBuilder().addComponents(payButton);
      try {
        await user.send({ embeds: [dmEmbed], components: [payRow] });
      } catch (err) {
        await message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لم أستطع إرسال رسالة خاصة للعضو.')], components: [] });
      }
      await collected.update({ content: null, embeds: [embed], components: [] });
    } catch (e) {
      await sent.edit({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لم يتم اختيار مخالفات في الوقت المحدد.')], components: [] });
    }
  }
};
