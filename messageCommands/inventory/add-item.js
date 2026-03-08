const userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { logs } = require("../../configs/info.json")
    , items = require("../../configs/emojis.json")
    , weapons = require("../../configs/weapons.json")
    , { lowerItemName } = require("../../configs/functions")


const weaponNames = [
    "pistol",
    "pistol_mk2",
    "sns_pistol",
    "heavy_pistol",
    "vintage_pistol",
    "combat_pistol",
    "pistol_50"
];


function isWeaponItem(itemName) {
    const lowerName = itemName.toLowerCase().replace(/[\s.]+/g, '_');
    return weaponNames.includes(lowerName);
}


function getWeaponEmoji(itemName) {
    const lowerName = itemName.toLowerCase().replace(/[\s.]+/g, '_');
    const emojiId = items[lowerName];
    if (emojiId) {
        return `<:${lowerName}:${emojiId}>`;
    }
    return "🔫";
}

module.exports = {
    name: `اضافة-غرض`,
    run: async (client, message, args, Discord) => {
        let db = await guildBase.findOne({ guild: message.guild.id })
        if (!db) {
            db = new guildBase({ guild: message.guild.id })
            await db.save()
        }

        if (!db.inv_admin) return message.reply({
            content: `:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين الحقيبة`
        })

        if (!message.guild.roles.cache.get(db.inv_admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`
        })

        if (!message.member.roles.cache.has(db.inv_admin)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن الحقيبة`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `:x: | يجب عليك منشن الشخص الذي تريد اضافة اغراض له`
        })

        let character = args[1], only = ["1", "2", "3", "4"]
        if (!character || !only.includes(character)) return message.reply({
            content: `:x: | يجب عليك تحديد الشخصية الذي تريد اضافة اغراض لها 1 / 2 / 3 / 4`
        })

        let amount = args[2]
        if (!amount || isNaN(amount)) return message.reply({
            content: `:x: | يجب عليك تحديد كمية الغرض التي تريد اضافتها للشخص`
        })

        let type = message.content.split(" ").splice(4).join(" ")
        if (!type) return message.reply({
            content: `:x: | يجب عليك تحديد الغرض الذي تريد اضافته`
        })

        if (user.bot) return message.reply({
            content: `:x: | لا يمكنك اضافة اغراض للبوتات`
        })

        function check(item) {
            item = lowerItemName(item)
            return items[item] ? item : null;
        }

        let item = check(type)
        if (!item) return message.reply({
            content: `:x: | لا يوجد غرض بهذا الاسم لاضافته`
        })

        let userData = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if (!userData) {
            userData = new userBase({ guild: message.guild.id, user: user.id })
            await userData.save()
        }

        let data = userData.characters[Number(character) - 1]

        if (!data) return message.reply({
            content: `:x: | هذا العضو لا يمتلك هذه الشخصية`
        })

        if (data.inv.length >= 24) return message.reply({
            content: `:x: | لا يمكنك اضافة اغراض للعضو ${user} لان حقيبته ممتلئة`
        })

      
        if (isWeaponItem(item)) {
            
            const weaponEmoji = getWeaponEmoji(item);

       
            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**${weaponEmoji} إضـافـة سـلاح

<:emoji_215:1366865818775851139> - الـعـضـو: ${user}
${weaponEmoji} - الـسـلاح: \`${item}\`
<:emoji_252:1366866609414869092> - الـكـمـيـة: \`${amount}\`

━━━━━━━━━━━━━━━━━━━━

⏰ حـدد مـدة صـلاحـيـة الـسـلاح:**`)

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`addWeaponExpiry|${user.id}|${character}|${item}|${amount}`)
                    .setPlaceholder('⏰ اخـتـر الـمـدة')
                    .addOptions([
                        { label: '1 يوم', value: '1', description: 'صلاحية يوم واحد', emoji: '1️⃣' },
                        { label: '3 أيام', value: '3', description: 'صلاحية 3 أيام', emoji: '3️⃣' },
                        { label: '5 أيام', value: '5', description: 'صلاحية 5 أيام', emoji: '5️⃣' },
                        { label: '7 أيام', value: '7', description: 'صلاحية أسبوع كامل', emoji: '7️⃣' },
                        { label: 'دائم', value: '0', description: 'بدون انتهاء صلاحية', emoji: '♾️' }
                    ])
            )

            return message.reply({ embeds: [embed], components: [row] });
        }

        let index = data.inv.findIndex(c => c.item.toLowerCase() == item.toLowerCase())
        if (index == -1) {
            data.inv.push({ item: item, count: parseInt(amount) })
        } else {
            data.inv[index] = { item: data.inv[index].item, count: parseInt(Number(data.inv[index].count) + Number(amount)) }
        }

        await userBase.updateOne({ guild: message.guild.id, user: user.id },
            {
                $set: {
                    [`characters.${Number(character) - 1}.inv`]: data.inv
                }
            }
        );

        await message.reply({
            content: `:white_check_mark: | تم إضافة الاغراض بنجاح`
        })

      
        let log = message.guild.channels.cache.get(logs["inv"])
        if (!log) return;
        log.send({
            embeds: [new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_211:1366863662563721347> - تـم إضـافـة مـنـتـج مـن قـبـل | ${message.author}

<:emoji_215:1366865818775851139> - الـعـضـو | ${user}

<:emoji_252:1366866546793779352> - الـمـنـتـج | ${type} × ${amount}

South Side System .**`)]
        })
    }
};
