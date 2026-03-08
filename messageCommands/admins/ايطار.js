const { createCanvas, loadImage } = require("canvas");
const { AttachmentBuilder } = require("discord.js");
const path = require("path");

const ALLOWED_ROLE = "1367616970777694219";
const CANVAS_SIZE = 512;
const FRAME_PADDING = 10; // حجم الحواف (غير الرقم إذا حبيت)

module.exports = {
  name: "ايطار",
  run: async (client, message, args) => {
    try {
      // ===== السماحية =====
      if (!message.member.roles.cache.has(ALLOWED_ROLE)) {
        return message.reply("❌ لا تملك الصلاحية لاستخدام هذا الأمر");
      }

      // المستخدم المنشن أو صاحب الأمر
      const user = message.mentions.users.first() || message.author;

      // رابط الافتار
      const avatarURL = user.displayAvatarURL({
        extension: "png",
        size: CANVAS_SIZE,
        forceStatic: true,
      });

      // إنشاء الكانفس
      const canvas = createCanvas(CANVAS_SIZE, CANVAS_SIZE);
      const ctx = canvas.getContext("2d");

      // مسار الإطار
      const framePath = path.join(process.cwd(), "assets", "frame.png");

      // تحميل الصور
      const avatar = await loadImage(avatarURL);
      const frame = await loadImage(framePath);

      // رسم الافتار كامل
      ctx.drawImage(avatar, 0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // رسم الإطار أصغر (لإظهار الحواف)
      ctx.drawImage(
        frame,
        FRAME_PADDING,
        FRAME_PADDING,
        CANVAS_SIZE - (FRAME_PADDING * 2),
        CANVAS_SIZE - (FRAME_PADDING * 2)
      );

      // إنشاء الصورة النهائية
      const attachment = new AttachmentBuilder(
        canvas.toBuffer("image/png"),
        { name: "avatar-frame.png" }
      );

      // إرسال الرد (مرة وحدة)
      return message.reply({
        content: `🖼️ تم تركيب الإطار على صورة ${user.username}`,
        files: [attachment],
      });

    } catch (err) {
      console.error("FRAME COMMAND ERROR:", err);
      return message.reply(
        "❌ حصل خطأ.\nتأكد من:\n- وجود frame.png داخل مجلد assets\n- صلاحيات البوت لإرسال الصور"
      );
    }
  },
};
