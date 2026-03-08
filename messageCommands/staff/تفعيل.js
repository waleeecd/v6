const userBase = require('../../Database/userBase')
const guildBase = require('../../Database/guildBase')
    , { addPoint } = require("../../configs/functions")
module.exports = {
    name: `تفعيل`,
    run: async (client, message, args, Discord) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.staff_role) return message.reply({
            content: `:x: | تعذر التفعيل بسبب عدم تعيين رتبة الادارة`
        })

        if (!message.guild.roles.cache.get(data.staff_role)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.staff_role)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك لست اداري`
        })

        if (!data.tf3el) return message.reply({
            content: `:x: | تعذر التفعيل بسبب عدم تعيين رتب التفعيل`
        })

        if (data.tf3el.add.length <= 0 || data.tf3el.remove.length <= 0) return message.reply({
            content: `:x: | تعذر التفعيل بسبب عدم تعيين رتب ${data.tf3el.add.length <= 0 ? "الاضافة" : "الحذف"} للتفعيل`
        })

        let user = message.mentions.members.first()
        if (!user) return message.reply({
            content: `**:x: | يجب عليك منشن الشخص الذي تريد تفعيله**`
        })
        if (user.user.id === message.author.id || user.user.bot) return message.reply({
            content: `**:x: | لا يمكنك تفعيل هذا الشخص**`
        })

        const check = data.tf3el.add.every(roleId => user.roles.cache.has(roleId));
        if (check) return message.reply({
            content: `**:x: | تم تفعيل هذا العضو من قبل**`
        })

        let id = message.content.split(" ").slice(2).join(" ")
        if (!id) return message.reply({
            content: `**:x: | يجب عليك ذكر الايدي العضو الذي تريد تعينه**`
        })

        let done = [], error = [], changed = false, sent = false
        for (let r of data.tf3el.add) {
            let role = message.guild.roles.cache.get(r)
            if (!role) {
                error.push(r)
                continue
            }
            await user.roles.add(role).then(() => done.push(r)).catch(() => error.push(r))
        }

        for (let r of data.tf3el.remove) {
            let role = message.guild.roles.cache.get(r)
            if (!role) {
                error.push(r)
                continue
            }

            await user.roles.remove(role).then(() => done.push(r)).catch(() => error.push(r))
        }

        await user.setNickname(`${id}`).then(() => changed = true).catch(() => changed = false)

        await user.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1369765598887940107/banner_copy.png?ex=681d0d1f&is=681bbb9f&hm=5651ac901a06382619b4a0188740e0ee19d9a79aca5c5dfffad4f42a1a947df9&").setDescription(`**<:emoji_252:1366866609414869092> - South Side System .

<:emoji_215:1366865818775851139> - عـزيـزي الـلاعـب | ${user}

<:emoji_252:1366866546793779352> - تـم تـفـعـيـلـك مـن قـبـل الإداري | ${message.author}

<:emoji_224:1366866183781089282> - يـرجـى قـراءة الـقـوانـيـن و إنـشـاء هـويـتـك مـن خـلال الـضـغـط عـلـى الـزر فـي الأسـفـل

<a:AnimEmoteLoveRed:1367113045729345538> - مـتـمـنـيـن لـك الـتـوفـيـق **`)],

            components: [new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1365464972187926618")
                    .setEmoji("<:South_Side:1369372298959654924>")
                    .setLabel("قـوانـيـن الـسـيـرفـر"),

                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1365465620325339216")
                    .setEmoji("<:South_Side:1369372298959654924>")
                    .setLabel("إنـشـاء شـخـصـيـة")
            )]
        }).then(() => sent = true).catch(() => sent = false)

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setThumbnail(message.guild.iconURL())
            .setTimestamp()
            .setDescription(`**<:emoji_252:1366866609414869092> - South Side System . 

<:emoji_252:1366866546793779352> - تـم تـفـعـيـل الـعـضـو | ${user} بـنـجـاح 

<:emoji_215:1366865795644129321> - مـن قـبـل الإدراي | ${message.author}

<:South_Side:1369372298959654924> - تم اضافة 1 نـقـطـة إداريـة لـك 

<:South907:1369750926465699952> - مـتـمـنـيـن لـك الـتـوفـيـق**`)

        await message.reply({
            embeds: [embed]
        })

        addPoint(message.guild.id, message.author.id, "tf3el", 1)

        let ch = message.guild.channels.cache.get(data.tf3el.log)
        if (!ch) return;

        ch.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setTimestamp().setThumbnail(message.guild.iconURL())
             .setDescription(`**<:emoji_252:1330260253966598275>  - لـوق الـتـفـعـيـل

<:emoji_252:1366866546793779352> - تـم تـفـعـيـل الـعـضـو | ${user}

<:emoji_215:1366865795644129321> - الإداري الـمـسـؤول | ${message.author}

${done.length < data.tf3el.add.length && done.length < data.tf3el.remove.length ? "<:emoji_285:1366866941947674794> - فشل تغيير رتب العضو" : "<:emoji_283:1366866752348360806> - تم تغيير رتب العضو بنجاح"}
<:South907:1369750926465699952>
${changed ? "<:South907:1369750926465699952> - تم تغيير اسم العضو بنجاح" : "<:emoji_285:1366866941947674794> - فشل  تغيير اسم العضو"}

${sent ? "<:South907:1369750926465699952> - نجح ارسال الرسالة للعضو في الخاص" : "<:emoji_285:1366866941947674794> - فشل ارسال الرسالة في الخاص "}

<:emoji_252:1366866609414869092> - South Side System**`)]
        })
    }
};


