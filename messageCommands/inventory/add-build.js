const userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { logs } = require("../../configs/info.json")
    , { builds } = require("../../configs/builds.json")

module.exports = {
    name: `اضافة-عقار`,
    run: async (client, message, args, Discord) => {
        let db = await guildBase.findOne({ guild: message.guild.id })
        if (!db) {
            db = new guildBase({ guild: message.guild.id })
            await db.save()
        }

        if (!db.inv_admin) return message.reply({
            content: `**:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين الحقيبة**`
        })

        if (!message.guild.roles.cache.get(db.inv_admin)) return message.reply({
            content: `**:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر**`
        })

        if (!message.member.roles.cache.has(db.inv_admin)) return message.reply({
            content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن الحقيبة**`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `**:x: | يجب عليك منشن الشخص الذي تريد اضافة عقار له**`
        })

        let character = args[1], only = ["1", "2", "3", "4"]
        if (!character || !only.includes(character)) return message.reply({
            content: `**:x: | يجب عليك تحديد الشخصية الذي تريد اضافة عقار لها 1 / 2 / 3 / 4**`
        })

        let build_name = message.content.split(" ").splice(3).join(" ")
        if (!build_name) return message.reply({
            content: `**:x: | يجب عليك تحديد العقار الذي تريد اضافته**`
        })

        if (user.bot) return message.reply({
            content: `**:x: | لا يمكنك اضافة عقارات للبوتات**`
        })

        let build = builds.find(build => build.name.toLowerCase() == build_name.toLowerCase())
        if (!build) return message.reply({
            content: `**:x: | لا يوجد عقار بهذا الاسم لاضافته**`
        })

        let data = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if (!data) {
            data = new userBase({ guild: message.guild.id, user: user.id })
            await data.save()
        }

        data = data.characters[Number(character) - 1]

        if (!data) return message.reply({
            content: `**:x: | هذا العضو لا يمتلك هذه الشخصية**`
        })

        if (data.builds.length >= 25) return message.reply({
            content: `**:x: | لا يمكنك اضافة عقارات للعضو ${user} لان عقاراته ممتلئة**`
        })

        Object.assign(build, {
            cars: [],
            safe: [],
            privateId: Date.now().toString(10) % 100000000
        }); // إضافة كراج و خزنة للبيت وايدي للبيت

        await userBase.updateOne(
            { guild: message.guild.id, user: user.id },
            {
                $push: {
                    [`characters.${Number(character) - 1}.builds`]: build // هيضيف البيت في بيوت الشخص
                }
            }
        );

        await message.reply({
            content: `**:white_check_mark: | تم إضافة العقار بنجاح**`
        })

        // رسالة اللوق
        let log = message.guild.channels.cache.get(logs["inv"])
        if (!log) return;
        log.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_289:1364177051896254565> - تـم إضـافـة عـقـار مـن قـبـل | ${message.author}

<:emoji_215:1327583993910136917> - الـعـضـو | ${user}

<:emoji_289:1364177051896254565> - الـعـقـار | ${build.name}

South Side System .**`)]
        })
    }
};
