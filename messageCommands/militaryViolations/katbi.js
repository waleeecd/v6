const guildBase = require('../../Database/guildBase');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'كتبي',
  aliases: ['katbi'],
  description: 'اعطاء مخالفة مرورية لمواطن (كتابي)',
  run: async (client, message, args) => {
    const allowedRoleId = '123456789012345678';   
    const allowedChannelId = '987654321098765432';   

    if (message.channel.id !== allowedChannelId) return message.reply(':x: | لا يمكنك استخدام الأمر في هذا الروم.');
    if (!message.member.roles.cache.has(allowedRoleId)) return message.reply(':x: | لا يمكنك استخدام الأمر، فقط الرتبة المسموحة.');

    const user = message.mentions.users.first();
    if (!user) return message.reply('يرجى منشن المواطن الذي تريد إعطاؤه المخالفة.');
    const rest = args.slice(1).join(' ');
    if (!rest) return message.reply('يرجى كتابة أسماء المخالفات مفصولة بفاصلة.');
    const selectedNames = rest.split(',').map(s => s.replace(/<@!?\d+>/g, '').trim()).filter(Boolean).slice(0, 5);
    let db = await guildBase.findOne({ guild: message.guild.id });
    if (!db || !db.militaryViolations || db.militaryViolations.length === 0) {
      return message.reply(':x: | لا يوجد مخالفات عسكرية مضافة.');
    }
    const found = db.militaryViolations.filter(v => selectedNames.includes(v.name));
    if (found.length === 0) return message.reply(':x: | لم يتم اختيار مخالفات صحيحة.');
    const total = found.reduce((sum, v) => sum + (v.value || 0), 0);
    const guildBaseDb = await guildBase.findOne({ guild: message.guild.id });
    let characterIndex = null;
    if (guildBaseDb && Array.isArray(guildBaseDb.joins)) {
      const join = guildBaseDb.joins.find(j => j.user === user.id);
      if (join) characterIndex = join.character;
    }
    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle('تم اعطاء مواطن مخالفة مرورية 🚨')
      .setThumbnail('https://cdn.discordapp.com/attachments/1178728266386274384/1249412828378587246/IMG_20240610_011259_066.jpg')
      .setDescription(`**__تم اعطاء مواطن مخالفة مرورية🚨__**\n\nمن قبل👮‍♂️: ${message.member}\nالمواطن: ${user}\nرقم الشخصية: ${(characterIndex !== null ? characterIndex + 1 : 'غير معروف')}\n\nالمخالفات:\n${found.map(v => `- ${v.name} (${v.value})`).join('\n')}\n\nالقيمة: ${total} ريال`)
      .setTimestamp();
    await message.channel.send({ embeds: [embed] });
  }
};
