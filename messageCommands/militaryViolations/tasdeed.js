const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { getActiveCharacter } = require('./_mohalfa_utils');
const userBase = require('../../Database/userBase');

const allowedChannelId = '1400171568738472016';     

module.exports = {
  name: 'تسديد',
  aliases: ['تسديد'],
  description: 'تسديد مخالفات العسكرية حسب الشخصية المسجل دخولها',
  run: async (client, message, args) => {
    const embedColor = '#470283';
    if (message.channel.id !== allowedChannelId) {
      return message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لا يمكنك استخدام الأمر في هذا الروم.')] });
    }
    const user = message.author;
    const mention = `<@${user.id}>`;
    const activeChar = await getActiveCharacter(message.guild.id, user.id);
    if (!activeChar) {
      return message.reply({ content: mention, embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**:x: | يجب أن تكون مسجل دخول على شخصية .**')]}).catch(() => {});
    }
    const char = activeChar.characterData;
    let violations = Array.isArray(char.violations) ? char.violations : [];
    if (!violations.length) {
      return message.reply({ content: mention, embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**لا يوجد مخالفات على شخصيتك .**')] });
    }

    const options = violations.map((v, i) => ({
      label: `${v.name} - ${v.value} ريال`,
      value: i.toString(),
      description: `الـمـبـلـغ : ${v.value} ريال`
    }));

    const select = new StringSelectMenuBuilder()
      .setCustomId('select_violations_pay')
      .setPlaceholder('حـدد الـمـخـالـفـات الـتـي تـريـد تـسـديـدهـا')
      .setMinValues(1)
      .setMaxValues(options.length)
      .addOptions(options);
    const row = new ActionRowBuilder().addComponents(select);

    const allPayBtn = new ButtonBuilder()
      .setCustomId('pay_all')
      .setLabel('تـسـديـد الـكـل')
      .setStyle(ButtonStyle.Success);
    const payRow = new ActionRowBuilder().addComponents(allPayBtn);

    const sent = await message.reply({
      embeds: [new EmbedBuilder().setColor(embedColor).setTitle('مـخـالـفـاتـك الـمـروريـة').setDescription(violations.map((v, i) => `**${i+1}.** ${v.name} (${v.value} ريال)`).join('\n'))],
      components: [row, payRow]
    });

    const filter = i => i.user.id === user.id && (i.customId === 'select_violations_pay' || i.customId === 'pay_all');
    const collector = sent.createMessageComponentCollector({ filter, time: 120000 });

    collector.on('collect', async i => {
      await i.deferUpdate();
      let selectedIndexes = [];
      let total = 0;
      let selectedViolations = [];
      let msg = '';

      if (i.customId === 'pay_all') {
        selectedIndexes = violations.map((_, idx) => idx);
        selectedViolations = violations;
        total = violations.reduce((sum, v) => sum + (v.value || 0), 0);
        msg = `**<:emoji_250:1366866402132099124> - عـزيـزي الـعـضـو\n\n هـل أنـت مـتـاكـد عـلـى تـسـديـد جـمـيـع مـخـالـفـاتـك الـمـجـمـوع : (${total}) ريال\n**`;
      } else if (i.customId === 'select_violations_pay') {
        selectedIndexes = i.values.map(Number);
        selectedViolations = selectedIndexes.map(idx => violations[idx]);
        total = selectedViolations.reduce((sum, v) => sum + (v.value || 0), 0);
        msg = `**<:emoji_250:1366866402132099124> - عـزيـزي الـعـضـو\n\n هـل أنـت مـتـاكـد عـلـى تـسـديـد مـخـالـفـتـك الـمـجـمـوع : (${total}) ريال\n**`;
      }

      const confirmBtn = new ButtonBuilder().setCustomId('confirm_pay').setLabel('تـأكـيـد').setStyle(ButtonStyle.Success);
      const cancelBtn = new ButtonBuilder().setCustomId('cancel_pay').setLabel('رفـض').setStyle(ButtonStyle.Danger);
      const confirmRow = new ActionRowBuilder().addComponents(confirmBtn, cancelBtn);
      await sent.edit({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(msg)], components: [confirmRow] });

      const confirmCollector = sent.createMessageComponentCollector({ filter: btn => btn.user.id === user.id && ['confirm_pay', 'cancel_pay'].includes(btn.customId), time: 60000, max: 1 });

      confirmCollector.on('collect', async btn => {
        await btn.deferUpdate();
        if (btn.customId === 'cancel_pay') {
          await sent.edit({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**تـم إلـغـاء عـمـلـيـة الـتـسـديـد .**')], components: [] });
          return;
        }

        const userDb = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!userDb || !userDb.characters || !userDb.characters[activeChar.characterIndex]) {
          await sent.edit({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**__:x: | لم يتم العثور على بيانات الشخصية .__**')], components: [] });
          return;
        }
        const charDb = userDb.characters[activeChar.characterIndex];
        if ((charDb.cash || 0) < total) {
          await sent.edit({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription('**__:x: | لا يوجد لديك رصيد كاف في الكاش .__**')], components: [] });
          return;
        }

        // خصم من المواطن
        charDb.cash -= total;
        violations = violations.filter((_, idx) => !selectedIndexes.includes(idx));
        charDb.violations = violations;
        await userDb.save();

        // إيداع في حساب وزارة الداخلية (الشخصية العسكرية 293087)
        await userBase.updateOne(
          {
            guild: message.guild.id,
            "characters.id.number": 293087
          },
          {
            $inc: { "characters.$.bank": total }
          }
        );

        await sent.edit({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(`**✅ - تـم تـسـديـد الـمـخـالـفـات بـنـجـاح** ` )], components: [] });

        try {
          // DM للعضو بنفس الصيغة اللي انت كاتبها
          await user.send({
            embeds: [
              new EmbedBuilder()
                .setColor(embedColor)
                .setDescription(
                  `**\n<:emoji_215:1366865818775851139> - عـزيـزي الـمــواطـن تـم تـسـديـد مـخـالـفـاتـك بـنـجـاح\n\n` +
                  `<:emoji_215:1366865818775851139> - الـمـواطـن : ${user}\n\n` +
                  `<:emoji_43:1367128329462874153> - الـقـيـمـة : ${total} ريال\n\n` +
                  `<:emoji_250:1366866402132099124> - الـمـخـالـفـات :\n${selectedViolations.map(v => `- ${v.name} (${v.value} ريال)`).join('\n')}\n\n` +
                  `<:emoji_215:1366865818775851139> - رقـم الـشـخـصـيـة : ${activeChar.characterIndex + 1}\n\n` +
                  `<:emoji_222:1366866131754811475> - مـع تـحـيـات وزارة الـداخـلـيـة \n\n` +
                  `<:emoji_252:1366866609414869092> - South Side System\n**`
                )
            ]
          });

          // لوق بنفس التنسيق
          const logChannelId = "1392488615111561226";
          const logChannel = message.guild.channels.cache.get(logChannelId);
          if (logChannel) {
            await logChannel.send({
              embeds: [
                new EmbedBuilder()
                  .setColor(embedColor)
                  .setTitle('لوق تسديد مخالفات عسكرية')
                  .setDescription(
                    `**\n<:emoji_215:1366865818775851139> - عـزيـزي الـمــواطـن تـم تـسـديـد مـخـالـفـاتـك\n\n` +
                    `<:emoji_215:1366865818775851139> - الـمـواطـن : ${user}\n\n` +
                    `<:emoji_43:1367128329462874153> - الـقـيـمـة : ${total} ريال\n\n` +
                    `<:emoji_250:1366866402132099124> - الـمـخـالـفـات :\n${selectedViolations.map(v => `- ${v.name} (${v.value} ريال)`).join('\n')}\n\n` +
                    `<:emoji_215:1366865818775851139> - رقـم الـشـخـصـيـة : ${activeChar.characterIndex + 1}\n\n` +
                    `<:emoji_222:1366866131754811475> - وزارة الـداخـلـيـة \n\n` +
                    `<:emoji_252:1366866609414869092> - South Side System\n**`
                  )
                  .setTimestamp()
              ]
            });
          }
        } catch (e) {
          await message.reply({ embeds: [new EmbedBuilder().setColor(embedColor).setDescription(':x: | لم أستطع إرسال رسالة خاصة لك .')] });
        }
      });
    });

    collector.on('end', async () => {
      try { await sent.edit({ components: [] }); } catch {}
    });
  }
};


