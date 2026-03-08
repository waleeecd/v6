const Discord = require('discord.js');
const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');
const { itemName } = require("../../configs/functions");

module.exports = {
    name: 'مصادرة',
    aliases: ['-مصادرة'],
    run: async (client, message, args) => {
        const officer = message.member;

        // تحقق من الصلاحيات
        if (!officer.roles.cache.has("1365464415335612499"))
            return message.reply("**:x: - ليس لديك الصلاحية لاستخدام هذا الأمر.**");

        // تحقق من منشن الشخص المستهدف
        const target = message.mentions.members.first();
        if (!target)
            return message.reply("**:x: - منشن الشخص الذي تريد مصادرة غرض منه.**");

        // جلب بيانات السيرفر
        const guildData = await guildBase.findOne({ guild: message.guild.id });
        if (!guildData)
            return message.reply("**:x: - لا توجد بيانات للسيرفر.**");

        // تحقق من تسجيل دخول العسكري في الشخصية الأولى
        const officerJoin = guildData.joins.find(j => j.user === officer.id);
        if (!officerJoin || officerJoin.character !== 0)
            return message.reply("**:x: - يجب أن تكون مسجل دخول في الشخصية الأولى.**");

        // تحقق من أن الهدف مسجل دخول
        const targetJoin = guildData.joins.find(j => j.user === target.id);
        if (!targetJoin)
            return message.reply("**:x: - الشخص الذي تريد مصادرة أغراضه غير مسجل دخول.**");

        // جلب بيانات الحقيبة للمستهدف
        const targetDataDoc = await userBase.findOne({ guild: message.guild.id, user: target.id });
        if (!targetDataDoc || !targetDataDoc.characters || !targetDataDoc.characters[targetJoin.character])
            return message.reply("**:x: - لا يمكن جلب بيانات الحقيبة الخاصة بهذا الشخص.**");

        const targetData = targetDataDoc.characters[targetJoin.character];

        // تحقق من وجود أغراض
        if (!targetData.inv || targetData.inv.length === 0)
            return message.reply("**:x: - هذا الشخص لا يملك أي أغراض في الحقيبة.**");

        // تجهيز الخيارات للمنيو
        const options = targetData.inv.map(item => ({
            label: itemName(item.item) || item.item,
            value: item.item,
            description: `الـكـمـيـة : ${item.count}`
        })).slice(0, 25); // الحد الأعلى من Discord

        // تنبيه إذا تم الاقتصاص
        if (targetData.inv.length > 25) {
            message.channel.send("**⚠️ تم عرض أول 25 غرض فقط بسبب حدود Discord.**");
        }

        // إنشاء المنيو
        const row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId(`confiscateSelect_${target.id}_${targetJoin.character}_${officer.id}`)
                .setMaxValues(1)
                .setPlaceholder("أخـتـر الـغـرض الـذي تـريـد مـصـادرتـه")
                .addOptions(options)
        );

        // إرسال الرسالة
        await message.reply({
            content: `**<:emoji_252:1366866546793779352> - أخـتـر الـغـرض الـذي تـريـد مـصـادرتـه مـن ${target}**`,
            components: [row]
        });
    }
};
