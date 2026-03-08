const userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { roles, logs } = require('../../configs/info.json')

module.exports = {
    name: `فك-كلبشة`,
    run: async (client, message, args, Discord) => {
        if (!message.member.roles.cache.has(roles["clamb"])) return;

        let user = message.mentions.users.first()
        if (!user) return message.reply({
            content: `**:x: | يـجـب عـلـيـك ذكـر الـشـخـص الـذي تـريـد فـك كـلـبـشـتـه**`
        })

        if (user.bot || user.id === message.author.id) return message.reply({
            content: `**:x: | لا يمكنك فك كلبشة ${user}**`
        })

        let db = await guildBase.findOne({ guild: message.guild.id })
        if (!db) {
            db = new guildBase({ guild: message.guild.id })
            await db.save();
        }

        let check = db.joins.find(c => c.user === message.author.id)
        if (!check) return message.reply({
            content: `**:x: | يـجـب تـسـجـيـل دخـولـك لأسـتـخـدام هـذا الأمـر **`
        })

        let userCheck = db.joins.find(c => c.user === user.id)
        if (!userCheck) return message.reply({
            content: `**:x: | لـن تـتـمـكـن مـن فـك كـلـبـشـة${user} لأنـه غـيـر مـسـجـل دخـولـه **`
        })

        let data = await userBase.findOne({ guild: message.guild.id, user: user.id }) // داتا بيز العضو
        if (!data) {
            data = new userBase({ guild: message.guild.id, user: user.id })
            await data.save();
        }
        data = data.characters[userCheck.character] // شخصية العضو

        if (!data.clamped) return message.reply({ // لو مش مكلبش
            content: `**:x: | لا يـمـكـنـك فـك كـلـبـشـة ${user} لأنـه غـيـر مـكـلـبـش**`
        })

        await userBase.updateOne({ guild: message.guild.id, user: user.id },
            {
                $set: {
                    [`characters.${userCheck.character}.clamped`]: false, // فك الكلبشات
                    [`characters.${userCheck.character}.clamp_before`]: false
                }
            }
        );

        let mainData = await userBase.findOne({ guild: message.guild.id, user: message.author.id }) // داتا بيز صاحب الامر
        if (!mainData) {
            mainData = new userBase({ guild: message.guild.id, user: message.author.id })
            await mainData.save();
        }
        mainData = mainData.characters[check.character] // شخصية صاحب الامر

        let item = mainData.inv.find(c => c.item === "handcuffs")
        if (!item) {
            mainData.inv.push({ item: "handcuffs", count: 1 })
        } else {
            item.count += 1
        }
        mainData.inv = mainData.inv.filter(i => i.count > 0); // يفلتر الحقيبة ويشيل اللى 0

        await userBase.updateOne({ guild: message.guild.id, user: message.author.id },
            {
                $set: {
                    [`characters.${check.character}.inv`]: mainData.inv // تحديث الحقيبة لصاحب الامر
                }
            }
        );

        await message.reply({
            content: `**:white_check_mark: | تـم فـك كـلـبـشـة ${user} بـنـجـاح**`
        })

        let log = message.guild.channels.cache.get(logs["clamb"])
        if (!log) return;

        log.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`** <:OT_emoji_45:1311387105653555321> - تـم فـك كـلـبـشـة | ${user}


  <:emoji_215:1327583993910136917> - مـن قـبـل | ${message.author}

    
<:emoji_215:1327583993910136917> - الـشـخـصـيـة | ${userCheck.character + 1}
 
  \`\` North side System . \`\` **`)]
        })
    }
};
