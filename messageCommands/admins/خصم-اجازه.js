const Discord = require("discord.js");
const userBase = require("../../Database/userBase"); // عدل المسار حسب مشروعك

// الرتب المسموح لهم باستخدام الأمر
const allowedRoles = [
    "1365464094672420884",
    "1367616970777694219"
];

module.exports = {
    name: "خصم-اجازه",
    description: "خصم عدد أيام من كول داون الإجازة لشخص محدد",
    run: async (client, message, args) => {
        // تحقق من الصلاحية
        if (!message.member.roles.cache.some(r => allowedRoles.includes(r.id))) {
            return message.reply("❌ ليس لديك صلاحية استخدام هذا الأمر.");
        }

        // تحقق من الشخص المستهدف
        const user = message.mentions.members.first();
        if (!user) return message.reply("❌ الرجاء منشن الشخص الصحيح.");

        // تحقق من عدد الأيام (بعد المنشن مباشرة)
        const daysArg = args[1]; // الرقم بعد المنشن
        const daysToReduce = parseInt(daysArg.replace(/\D/g, ''), 10); // يستخرج الرقم فقط
        if (isNaN(daysToReduce) || daysToReduce <= 0) {
            return message.reply("❌ الرجاء إدخال عدد أيام صحيح.");
        }

        // جلب بيانات المستخدم من قاعدة البيانات
        let userDoc = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!userDoc || !userDoc.vacation || !userDoc.vacation.cooldown) {
            return message.reply("❌ لا يوجد كول داون إجازة لهذا المستخدم.");
        }

        // خصم الأيام من الكول داون
        userDoc.vacation.cooldown -= daysToReduce * 86400000; // يوم بالميلي ثانية
        if (userDoc.vacation.cooldown < Date.now()) userDoc.vacation.cooldown = Date.now(); // لا يكون أقل من الوقت الحالي

        await userDoc.save();

        message.channel.send(`✅ تم خصم ${daysToReduce} يوم من كول داون الإجازة للشخص: <@${user.id}>`);
    }
};
