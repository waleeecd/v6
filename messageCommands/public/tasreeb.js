module.exports = {
    name: "تسريب",
    description: "إعلان تسريب",
    run: async (client, message, args) => {

        const allowedRole = "1365464080097218662"; // الرتبة المسموح لها

        // التحقق من الرتبة
        if (!message.member.roles.cache.has(allowedRole)) {
            return message.reply("❌ لا يمكنك استخدام هذا الأمر، فهو مخصص للإدارة فقط.");
        }

        // الصورة اللي تنرسل قبل الرسالة وبعدها
        const secondImage = "https://cdn.discordapp.com/attachments/1323024973643776174/1369791064621322300/IMG_3092.png?ex=69281c97&is=6926cb17&hm=b09dc5bcf4595dbb359be5c95aa3a18e7c34e573f08d735a7ea515ea3bdf8a21";

        // روابط الصور الأربعة
        const img1 = "https://cdn.discordapp.com/attachments/1365464948356157512/1446477295538667551/IMG_9236.png?ex=69342075&is=6932cef5&hm=ce03250d3c1372cee997a1417a7ae8ba5586c3269619d4dd09e4d771f2f0cb1b&";
        const img2 = "https://cdn.discordapp.com/attachments/1365464948356157512/1446477295996112946/IMG_9235.png?ex=69342075&is=6932cef5&hm=b22c94daa94b94069d58ecc1279dc09951f05aeb8d66a712d119d32f8a1279d0&";
        const img3 = "https://cdn.discordapp.com/attachments/1365464948356157512/1446477296457482241/IMG_9234.png?ex=69342075&is=6932cef5&hm=9a58080314285be2147afe6bf27284acd5825610d0561c9c97c635481a3a4a90&";
        const img4 = "https://cdn.discordapp.com/attachments/1365464948356157512/1446477296725790770/IMG_9233.png?ex=69342075&is=6932cef5&hm=06fd00724dbbccd3a36f1ebe3517fbf8f775e4bdb124fe3990dcefbdb2e26563&";

        // النص المطلوب
        const text = `** 5% من الشغل الخفي  
إنتقالة كبيرة <:South_Side:1369372298959654924> 
by : <@1260498471119486986> **

|| @everyone ||`;

        // 1️⃣ إرسال الصورة لوحدها قبل الرسالة
        await message.channel.send(secondImage);

        // 2️⃣ إرسال الرسالة الأساسية + 4 صور فقط
        await message.channel.send({
            content: text,
            files: [img1, img2, img3, img4]
        });

        // 3️⃣ إرسال الصورة لوحدها بعد الرسالة
        await message.channel.send(secondImage);
    }
};
