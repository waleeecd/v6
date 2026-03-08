const userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { roles, logs } = require('../../configs/info.json')

module.exports = {
    name: `كلبشة`,
    run: async (client, message, args, Discord) => {
        if (!message.member.roles.cache.has(roles["clamb"])) return;

        let user = message.mentions.users.first()
        if (!user) return message.reply({
            content: `**:x: | يـجـب عـلـيـك ذكـر الـشـخـص الـذي تـريـد كـلـبـشـتـه**`
        })

        if(user.bot || user.id === message.author.id) return message.reply({
            content: `**:x: | لا يمكنك كلبشة ${user}**`
        })

        let db = await guildBase.findOne({ guild: message.guild.id })
        if (!db) {
            db = new guildBase({ guild: message.guild.id })
            await db.save();
        }

        let check = db.joins.find(c => c.user === message.author.id)
        if (!check) return message.reply({
            content: `**:x: | يـجـب تـسـجـيـل دخـولـك لأسـتـخـدام هـذا الأمـر**`
        })

        let userCheck = db.joins.find(c => c.user === user.id)
        if (!userCheck) return message.reply({
            content: `**:x: | لـن تـتـمـكـن مـن كـلـبـشـة ${user} لأنـه غـيـر مـسـجـل دخـولـه **`
        })

        let userData = await userBase.findOne({ guild: message.guild.id, user: user.id }) // داتا بيز الشخص المراد كلبشته
        if (!userData) {
            userData = new userBase({ guild: message.guild.id, user: user.id })
            await userData.save();
        }
        userData = userData.characters[userCheck.character] // شخصية المراد كلبشته

        if(userData.clamped) return message.reply({
            content: `**:x: | تـم كـلـبـشـة ${user} بـنـجـاح **`
        })

        let mainData = await userBase.findOne({ guild: message.guild.id, user: message.author.id }) // داتا بيز صاحب الكلبشة
        if (!mainData) {
            mainData = new userBase({ guild: message.guild.id, user: message.author.id })
            await mainData.save();
        }
        mainData = mainData.characters[check.character] // شخصية صاحب الكلبشة

        let item = mainData.inv.find(i => i.item === "كلبشة")
        if (!item) return message.reply({ // لو معهوش كلبشات يرفض
            content: `**:x: | لا يـمـكـنـك كـلـبـشـة ${user} لأنـك لا تـمـلـك كـلـبـشـات داخـل حـقـيـبـة الـشـخـصـيـة**`
        })

        item.count -= 1 // يخصم 1 من الكلبشات
        mainData.inv = mainData.inv.filter(i => i.count > 0); // يفلتر الحقيبة ويشيل اللى 0

        await userBase.updateOne({ guild: message.guild.id, user: message.author.id },
            {
                $set: {
                    [`characters.${check.character}.inv`]: mainData.inv // تحديث الحقيبة
                }
            }
        );

        await userBase.updateOne({ guild: message.guild.id, user: user.id },
            {
                $set: {
                    [`characters.${userCheck.character}.clamped`]: true // كلبشة العضو
                }
            }
        );

        user.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:OT_emoji_45:1367117681442160711> - تـم كـلـبـشـتـك مـن قـبـل | ${message.author}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${userCheck.character + 1}

\`\` South Side System . \`\`**`)]
        })

        await message.reply({
            content: `**:white_check_mark: | تـم كـلـبـشـة ${user} بـنـجـاح**` 
        })

        let log = message.guild.channels.cache.get(logs["clamb"])
        if(!log) return;

        log.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:OT_emoji_45:1367117681442160711> - تـم كـلـبـشـة | ${user}

<:emoji_215:1366865818775851139> - مـن قـبـل | ${message.author}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${userCheck.character + 1}

\`\` South Side System  . \`\` **`)]
        })
    }
};
