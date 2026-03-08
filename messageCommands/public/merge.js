const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "دمج",
    description: "إعلان فتح باب الدمج",
    run: async (client, message, args) => {

        const allowedRole = "1365464080097218662"; // الرتبة المسموح لها استخدام الأمر

        // التحقق من امتلاك الرتبة
        if (!message.member.roles.cache.has(allowedRole)) {
            return message.reply("❌ لا يمكنك استخدام هذا الأمر، فهو مخصص للإدارة فقط.");
        }

        // الصورة داخل الإيمبد
        const imageURL = "https://cdn.discordapp.com/attachments/1365464948356157512/1443195914490744915/IMG_9185.png?ex=6928306f&is=6926deef&hm=eb6c957ece3d2b27e7717969a5a4ba76793805339fa252331e1fa7849f80854e";

        // الصورة الثانية المرسلة مباشرة بعد الإيمبد
        const secondImage = "https://cdn.discordapp.com/attachments/1323024973643776174/1369791064621322300/IMG_3092.png?ex=69281c97&is=6926cb17&hm=b09dc5bcf4595dbb359be5c95aa3a18e7c34e573f08d735a7ea515ea3bdf8a21";

        const embed = new EmbedBuilder()
            .setColor("#470283")
            .setImage(imageURL)
            .setDescription(`**<:SouthHS:1369757461065498675> - شـروط الـدمـج

1 - يـجـب يـكـون عـدد الـمـتـصـلـيـن فـوق 90

2 - يـكـون عـدد الأقـيـام فـوق 15

3 - تـحـديـد الـرتـب سـيـكـون عـلـى حـسـب تـفـاعـل سـيـرفـرك

4 - يـجـب تـسـلـيـم مـلـكـيـة سـيـرفـرك فـي حـال تـم الـدمـج

5 - سـيـتـم إقـامـة أجـتـمـاع بـيـن رؤسـاء الـسـيـرفـر

6 - أن لا يـكـون الـسـيـرفـر خـامـل أكـثـر مـن شـهـر

7 - أن يـكـون الـسـيـرفـر خـالـي مـن الـتـوكـنـات

فـي حـال لـديـك رغـبـة فـي الـدمـج فـك <#1372519099917402192> حـيـاكـم جـمـيـعـا **`);

        // إرسال الإيمبد
        await message.channel.send({
            content: "||@everyone||",
            embeds: [embed]
        });

        // إرسال الصورة الثانية بعدها مباشرة
        await message.channel.send(secondImage);
    }
};
