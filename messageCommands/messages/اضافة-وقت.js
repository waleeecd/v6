const Discord = require("discord.js");
const userBase = require("../../Database/userBase");

module.exports = {
    name: "اضافة-وقت",
    run: async (client, message, args) => {
        try {
            // تحقق من وجود منشن
            const mentioned = message.mentions.users.first();
            if (!mentioned) return message.reply("❌ | منشن الشخص أولاً!");

            // تحقق من الصلاحيات
            if (!message.member.roles.cache.has("1365464415335612499")) {
                return message.reply("❌ | لا تملك صلاحيات لاستخدام هذا الأمر.");
            }

            // الوقت المطلوب إضافته
            const timeArg = args[1]; // بعد المنشن
            if (!timeArg) return message.reply("❌ | اكتب الوقت مثلاً: `1d` أو `2h` أو `30m`");

            // تحويل الوقت إلى ميللي ثانية
            let timeMs;
            const timeValue = parseInt(timeArg);
            if (timeArg.endsWith("d")) {
                timeMs = timeValue * 24 * 60 * 60 * 1000;
            } else if (timeArg.endsWith("h")) {
                timeMs = timeValue * 60 * 60 * 1000;
            } else if (timeArg.endsWith("m")) {
                timeMs = timeValue * 60 * 1000;
            } else {
                return message.reply("❌ | صيغة الوقت غير صحيحة! استعمل `d` (أيام) أو `h` (ساعات) أو `m` (دقائق).");
            }

            // جلب بيانات المستخدم
            let user = await userBase.findOne({
                guild: message.guild.id,
                user: mentioned.id
            });

            if (!user) {
                // لو ما عنده سجل
                user = new userBase({
                    guild: message.guild.id,
                    user: mentioned.id,
                    points: { start_game: 0, join_game: 0, id: 0, gmc: 0, take_ticket: 0, tf3el: 0, take_report: 0, hire: 0 },
                    lastUpgrade: new Date(Date.now() + timeMs)
                });
            } else {
                // نضيف الوقت
                user.lastUpgrade = new Date(Date.now() + timeMs);
            }

            await user.save();

            // إرسال تأكيد
            message.reply(`✅ | تم إضافة ${timeArg} إلى وقت الترقية لـ ${mentioned}`);

        } catch (err) {
            console.error(err);
            message.reply("❌ | حدث خطأ أثناء تنفيذ الأمر.");
        }
    }
};
