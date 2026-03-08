const userBase = require('../../Database/userBase')
  , guildBase = require('../../Database/guildBase')
  , { logs } = require("../../configs/info.json");

module.exports = {
  name: `ازالة-غرض`,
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
      content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن الحقيبة**`
    })

    let user = message.mentions.users.first();
    if (!user) return message.reply({
      content: `**:x: | يجب عليك منشن الشخص الذي تريد ازالة اغراض منها**`
    })

    let character = args[1], only = ["1", "2", "3", "4"]
    if (!character || !only.includes(character)) return message.reply({
      content: `**:x: | يجب عليك تحديد الشخصية الذي تريد ازالة اغراض منها 1 / 2**`
    })

    let amount = args[2]
    if (!amount || isNaN(amount)) return message.reply({
      content: `**:x: | يجب عليك تحديد كمية الغرض التي تريد ازالتها من الشخص**`
    })

    let type = message.content.split(" ").splice(4).join(" ")
    if (!type) return message.reply({
      content: `**:x: | يجب عليك تحديد الغرض الذي تريد ازالته**`
    })

    if (user.bot) return message.reply({
      content: `**:x: | لا يمكنك ازالة اغراض من بوتات**`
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

    let index = data.inv.findIndex(c => c.item.toLowerCase() == type.toLowerCase())
    if (index == -1) return message.reply({
      content: `**:x: | لا أستطيع ايجاد غرض بهذا الاسم**`
    })

    if (data.inv[index].count <= Number(amount)) {
      data.inv.splice(index, 1)
    } else {
      data.inv[index] = { item: data.inv[index].item, count: parseInt(Number(data.inv[index].count) - Number(amount)) }
    }

    await userBase.updateOne({ guild: message.guild.id, user: user.id },
      {
        $set: {
          [`characters.${Number(character) - 1}.inv`]: data.inv
        }
      }
    );

    await message.reply({
      content: `**:white_check_mark: | تم إزالة الاغراض بنجاح**`
    })

    let log = message.guild.channels.cache.get(logs["inv"])
    if (!log) return;
    log.send({
      embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_211:1366863662563721347> - تـم إزالـة مـنـتـج مـن قـبـل | ${message.author}

<:emoji_215:1366865818775851139> - الـعـضـو | ${user}

<:emoji_220:1366866029304873010> - الـمـنـتـج | ${type}

South Side System .**`)]
    })
  }
};
