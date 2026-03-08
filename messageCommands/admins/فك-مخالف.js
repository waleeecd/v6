const guildBase = require('../../Database/guildBase');
const Blacklisted = require('../../Database/blacklisted');

module.exports = {
  name: `ازالة-مخالف`,
  run: async (client, message, args, Discord) => {
    let db = await guildBase.findOne({ guild: message.guild.id });
    if (!db) {
      db = new guildBase({ guild: message.guild.id });
      await db.save();
    }

    if (!db.blacklist) return message.reply({ content: `**⚠️ - لم يتم تعين رتبة المسؤولين عن البلاك ليست حتى الان**` });

    let role = message.guild.roles.cache.get(db.blacklist);
    if (!role) return message.reply({ content: `**⚠️ - لا استطيع ايجاد رتبة مسؤولين البلاك ليست داخل السيرفر **` });

    const extraRole = "1365464139920703539"; // ✅ رتبة إضافية لها صلاحية فك المخالف

    // ✅ تحقق من وجود إحدى الرتبتين
    if (!message.member.roles.cache.has(role.id) && !message.member.roles.cache.has(extraRole)) {
      return message.reply({ content: `**⚠️ - هذا الامر متاح لمسؤولين بلاك ليست فقط**` });
    }

    let user = message.mentions.members.first();
    if (!user) return message.reply({ content: `**⚠️ - يجب عليك تحديد الشخص الذي تريد فك حظره**` });

    let blacklist_data = await Blacklisted.findOne({ guild: message.guild.id, user: user.user.id });
    if (!blacklist_data || user.user.bot) return message.reply({ content: `**⚠️ - ${user} لا يملك أي عقوبات**` });

    user.roles.cache.filter(role => role.name !== "@everyone").map(role => role.id).forEach(async role => {
      await user.roles.remove(role).catch(() => 0);
    });

    if (blacklist_data.blacklisted_roles && blacklist_data.blacklisted_roles.length > 0) {
      blacklist_data.blacklisted_roles.forEach(async role => {
        await user.roles.remove(role).catch(() => 0);
      });
    }

    blacklist_data.original_roles.forEach(role => {
      user.roles.add(role).catch(() => 0);
    });

    await Blacklisted.deleteMany({ guild: message.guild.id, user: user.user.id });

    await message.reply({ content: `**<:South907:1369750926465699952> -  تـم ازالـة الـمـخـالـف عـن الـشـخـص بـنـجـاح .**` });

    let embed = new Discord.EmbedBuilder()
      .setColor("#470283")
      .setThumbnail(message.guild.iconURL())
      .setTimestamp()
      .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() });

    const prv_message = embed.setDescription(`**<:emoji_211:1366863662563721347> - تـم ازالـتـك مـن الـبـلاك لـسـت .

<:emoji_215:1366865818775851139> - الـعـضـو | ${user}

<:emoji_224:1366866183781089282> -  لـقـد تـم فـك الـمـخـالـف عـنـك .

\`\` South Side System . \`\`**`);

    await user.send({ embeds: [prv_message] }).catch(() => 0);

    let log_chat = message.guild.channels.cache.get(db.ban_log);
    if (log_chat) {
      const log_chatMSG = embed.setDescription(`**<:emoji_252:1366866609414869092> - لـوق فـك الـمـخـالـف .

<:emoji_215:1366865818775851139> - الـعـضـو | ${user}

<:emoji_248:1366866328526520341> - الاداري | ${message.author}

\`\` South Side System . \`\`**`);
      
      log_chat.send({ embeds: [log_chatMSG] });
    }
  }
};

