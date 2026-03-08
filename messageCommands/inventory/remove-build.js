const userBase = require('../../Database/userBase'),
      guildBase = require('../../Database/guildBase'),
      { logs } = require("../../configs/info.json"),
      { builds } = require("../../configs/builds.json");

module.exports = {
    name: `ازالة-عقار`,
    run: async (client, message, args, Discord) => {
        let db = await guildBase.findOne({ guild: message.guild.id });
        if (!db) {
            db = new guildBase({ guild: message.guild.id });
            await db.save();
        }

        if (!db.inv_admin) return message.reply({ content: `**:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين الحقيبة**` });
        if (!message.guild.roles.cache.get(db.inv_admin)) return message.reply({ content: `**:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر**` });
        if (!message.member.roles.cache.has(db.inv_admin)) return message.reply({ content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الامر**` });

        let user = message.mentions.users.first();
        if (!user) return message.reply({ content: `**:x: | يجب منشن الشخص الذي تريد إزالة العقار منه**` });

        let character = args[1], only = ["1", "2", "3", "4"];
        if (!character || !only.includes(character)) return message.reply({ content: `**:x: | يجب تحديد رقم الشخصية (1 / 2 / 3 / 4)**` });

        let build_name = message.content.split(" ").splice(3).join(" ");
        if (!build_name) return message.reply({ content: `**:x: | يجب تحديد اسم العقار لإزالته**` });

        if (user.bot) return message.reply({ content: `**:x: | لا يمكنك تعديل بيانات البوت**` });

        let data = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!data) return message.reply({ content: `**:x: | هذا المستخدم لا يملك أي بيانات**` });

        let char = data.characters[Number(character) - 1];
        if (!char) return message.reply({ content: `**:x: | هذا المستخدم لا يملك هذه الشخصية**` });

        let buildIndex = char.builds.findIndex(b => b.name.toLowerCase() === build_name.toLowerCase());
        if (buildIndex === -1) return message.reply({ content: `**:x: | لا يوجد عقار بهذا الاسم داخل هذه الشخصية**` });

        let removedBuild = char.builds.splice(buildIndex, 1)[0];
        await data.save();

        await message.reply({ content: `✅ | تم إزالة العقار **${removedBuild.name}** من ${user}` });

        let log = message.guild.channels.cache.get(logs["inv"]);
        if (log) {
            log.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#ff0000")
                        .setDescription(`**🏠 - تم إزالة عقار بواسطة: ${message.author}

👤 - المستخدم: ${user}

📤 - العقار: ${removedBuild.name}

South Side System.**`)
                ]
            });
        }
    }
};
