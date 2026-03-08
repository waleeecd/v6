const guildBase = require('../../Database/guildBase');
const Blacklisted = require('../../Database/blacklisted');
const pretty = require("pretty-ms");

module.exports = {
  name: `مخالف`,
  run: async (client, message, args, Discord) => {
    let db = await guildBase.findOne({ guild: message.guild.id });
    if (!db) {
      db = new guildBase({ guild: message.guild.id });
      await db.save();
    }

    if (!db.blacklist) return message.reply({ content: `**⚠️ - لم يتم تعين رتبة المسؤولين عن البلاك ليست حتى الان**` });

    let role = message.guild.roles.cache.get(db.blacklist);
    if (!role) return message.reply({
      content: `**⚠️ - لا استطيع ايجاد رتبة مسؤولين البلاك ليست داخل السيرفر **`
    });

    const extraRole = "1365464139920703539"; // رتبة إضافية مسموح لها
    if (!message.member.roles.cache.has(role.id) && !message.member.roles.cache.has(extraRole)) {
      return message.reply({
        content: `**⚠️ - هذا الامر متاح لمسؤولين بلاك ليست فقط**`
      });
    }

    if (db.reasons.length <= 0) return message.reply({ content: `**⚠️ - لا يوجد عقوبات تمت إضافتها حتى الان**` });

    let user = message.mentions.members.first();
    if (!user) return message.reply({
      content: `**⚠️ - يجب عليك تحديد الشخص الذي تريد معاقبته**`
    });

    if (user.user.bot) return message.reply({
      content: `**⚠️ - لا يمكنك معاقبة هذا الشخص ${user} لانه بوت**`
    });

    // 🟡 إعداد معرفات الرتب المهمة
    const adminRoleId = "1365464138549297192"; // رتبة الإداريين
    const bypassRoles = ["1367616970777694219", "1365464094672420884"]; // الرتب التي يمكنها مخالفة الإداريين

    const protectedRoles = ["1365464094672420884", "1367616970777694219"]; // الرتب التي لا يمكن معاقبتها
    const ownerRoleId = "1365464080097218662"; // الرتبة الوحيدة التي يمكنها معاقبة الرتب المحمية

    const userRoles = user.roles.cache.map(r => r.id);

    // ✅ منع معاقبة الرتب المحمية إلا من صاحب الرتبة العليا
    if (protectedRoles.some(r => userRoles.includes(r)) && !message.member.roles.cache.has(ownerRoleId)) {
      return message.reply({
        content: `**⚠️ - لا يمكنك محاسبة هذا الشخص لأنه من الرتب العليا، فقط من يحمل <@&${ownerRoleId}> يمكنه ذلك**`
      });
    }

    // ✅ منع معاقبة الإداريين إلا من أصحاب الرتب المصرح لهم
    const userIsAdmin = userRoles.includes(adminRoleId);
    const authorHasBypass = bypassRoles.some(r => message.member.roles.cache.has(r));
    if (userIsAdmin && !authorHasBypass) {
      return message.reply({
        content: `**⚠️ - هذا إداري ولا يمكنك محاسبته، فقط الأونر أو أصحاب الرتب المصرح لهم يستطيعون ذلك**`
      });
    }

    // ✅ التحقق إذا كان العضو معاقب مسبقًا
    let blacklist_data = await Blacklisted.findOne({ guild: message.guild.id, user: user.user.id });
    if (blacklist_data) return message.reply({
      content: `**⚠️ - هذا الشخص معاقب بالفعل**`
    });

    // 👇 منيو اختيار العقوبات
    let row = new Discord.ActionRowBuilder()
      .addComponents(
        new Discord.StringSelectMenuBuilder()
          .setCustomId(`blacklist_reasons`)
          .setPlaceholder('حدد العقوبة!')
          .setMaxValues(db.reasons.length)
          .addOptions(db.reasons.map(reason => {
            return { label: `${reason.name}`, value: `${reason.name}`, description: `Time: ${pretty(reason.time)}` }
          }))
      );

    let msg2 = await message.reply({ components: [row] });
    const collector = msg2.createMessageComponentCollector({ componentType: Discord.ComponentType.StringSelect, time: 20000 });

    collector.on('collect', async i2 => {
      try { await i2.deferUpdate(); } catch (error) { return; }

      if (i2.user.id != message.author.id) {
        return i2.followUp({
          content: `**⚠️ - ليس لديك صلاحيات لاستخدام هذا الاختيار**`,
          ephemeral: true
        });
      }

      if (i2.customId.startsWith("blacklist_reasons")) {
        let values = i2.values;
        const user_roles = user.roles.cache.filter(role => role.name != "@everyone").map(role => role.id);

        let reasons = [];
        let maxTime = 0;
        values.forEach(value => {
          const reason = db.reasons.find(c => c.name.toLowerCase() == value.toLowerCase());
          if (!reason) return;
          reasons.push(value);
          if (reason.time > maxTime) maxTime = reason.time;
        });

        let blacklistRole = message.guild.roles.cache.get(db.blacklist);
        if (!blacklistRole) {
          return i2.followUp({ 
            content: `**⚠️ - لا استطيع ايجاد رتبة البلاك ليست داخل السيرفر**`, 
            ephemeral: true 
          });
        }

        // إزالة جميع الرتب ما عدا everyone
        for (const roleId of user_roles) {
          await user.roles.remove(roleId).catch(() => 0);
        }

        const violationRoleId = "1365464234422566982"; 
        const violationRole = message.guild.roles.cache.get(violationRoleId);
        if (!violationRole) {
          return i2.followUp({ 
            content: `**⚠️ - لا استطيع ايجاد رتبة العقوبة المحددة**`, 
            ephemeral: true 
          });
        }

        await user.roles.add(violationRole.id).catch(() => 0);

        new Blacklisted({
          guild: message.guild.id,
          user: user.user.id,
          reason: reasons,
          time: maxTime + Date.now(),
          blacklisted_roles: [violationRole.id],
          original_roles: user_roles
        }).save();

        const embed = new Discord.EmbedBuilder()
          .setColor("#470283")
          .setThumbnail(message.guild.iconURL())
          .setTimestamp()
          .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() })
          .setDescription(`**__\<:South907:1369750926465699952> - تـم مـخـالـفـة الـشـخـص بـنـجـاح\n\n<:emoji_215:1366865795644129321> - مـن قـبـل : ${message.author}\n\<:emoji_215:1366865818775851139> - الـعـضـو : ${user}\n\<:emoji_250:1366866402132099124> - الـعـقـوبـات : ${reasons.map(r => `${r}`).join(" ")}\n\<:emoji_220:1366865981632155649> - الـمـدة : ${pretty(maxTime)}\n\n<:emoji_252:1366866609414869092> - South Side System\n__**`);

        await msg2.edit({ embeds: [embed], components: [] });

        const prv_message = new Discord.EmbedBuilder()
          .setColor("#ff0000")
          .setDescription(`**<:emoji_211:1366863662563721347> - تـم مـخـالـفـتـك داخل السيرفر، يرجى التواصل مع الإدارة إذا كان لديك اعتراض.**`);
        user.send({ embeds: [prv_message] }).catch(() => 0);

        let ban_chat = message.guild.channels.cache.get(db.ban_chat_log);
        if (ban_chat) ban_chat.send({ embeds: [embed] });

        let log_chat = message.guild.channels.cache.get(db.ban_log);
        if (log_chat) log_chat.send({ embeds: [embed] });

        setTimeout(async function () {
          await user.roles.remove(violationRole.id).catch(() => 0);
          for (const roleId of user_roles) {
            await user.roles.add(roleId).catch(() => 0);
          }
          await Blacklisted.deleteMany({ guild: message.guild.id, user: user.user.id });
        }, maxTime);
      }
    });
  }
};
