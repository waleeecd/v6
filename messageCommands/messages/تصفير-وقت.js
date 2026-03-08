const Discord = require("discord.js");
const userBase = require("../../Database/userBase");

module.exports = {
    name: "تصفير-وقت",
    run: async (client, message, args) => {
        try {
            // تحقق من وجود منشن
            const mentioned = message.mentions.users.first();
            if (!mentioned) return message.reply("❌ | منشن الشخص أولاً!");

            // تحقق من أن الشخص منفذ الأمر عنده صلاحيات (لو عندك رول مخصص)
            if (!message.member.roles.cache.has("1365464415335612499")) {
                return message.reply("❌ | لا تملك صلاحيات لاستخدام هذا الأمر.");
            }

            // جلب بيانات المستخدم من قاعدة البيانات
            let user = await userBase.findOne({
                guild: message.guild.id,
                user: mentioned.id
            });

            if (!user) {
                // لو ما عنده سجل، ننشئ واحد
                user = new userBase({
                    guild: message.guild.id,
                    user: mentioned.id,
                    points: { start_game: 0, join_game: 0, id: 0, gmc: 0, take_ticket: 0, tf3el: 0, take_report: 0, hire: 0 },
                    lastUpgrade: new Date(0) // وقت قديم
                });
            } else {
                // نصفر الوقت
                user.lastUpgrade = new Date(0);
            }

            await user.save();

            // إرسال تأكيد
            message.reply(`✅ | تم تصفير وقت الترقية لـ ${mentioned}`);

        } catch (err) {
            console.error(err);
            message.reply("❌ | حدث خطأ أثناء تنفيذ الأمر.");
        }
    }
};
