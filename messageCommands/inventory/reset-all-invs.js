const userBase = require('../../Database/userBase')
  , guildBase = require('../../Database/guildBase')
  , { logs } = require("../../configs/info.json");

module.exports = {
  name: `reset-all-items`,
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

    let role = message.mentions.roles.first();
    if (!role) return message.reply({
      content: `:x: | يجب عليك منشن الرتبة الذي تريد تصفير حقيبتها`
    })

    let character = args[1], only = ["1", "2", "3", "4"]
    if (!character || !only.includes(character)) return message.reply({
      content: `:x: | يجب عليك تحديد الشخصية الذي تريد تصفير اغراضها 1 / 2`
    })

    await role.guild.members.fetch();

    let row = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
            .setCustomId(`resetinv_all_confirm`)
            .setLabel("تأكيد")
            .setStyle("Success"),

        new Discord.ButtonBuilder()
            .setCustomId(`invcancel`)
            .setLabel("إلغاء")
            .setStyle("Danger")
    )

    let embed = new Discord.EmbedBuilder()
        .setColor("#660000")
        .setDescription(`> **هل أنت متأكد أنك تريد تصفير جميع حقائب الشخصية ${character} لأعضاء رتبة ${role}**`)

    let msg = await message.reply({
        embeds: [embed],
        components: [row]
    })

    const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 20000 })
    collector.on('collect', async i => {
        if (i.user.id != message.author.id) return i.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الزر`,
            flags: [64]
        })

        if (i.customId === "resetinv_all_confirm") {
            role.members.filter(c => !c.user.bot).forEach(async member => {
                await userBase.updateOne({ guild: message.guild.id, user: member.user.id },
                    {
                      $set: {
                        [`characters.${Number(character) - 1}.inv`]: []
                      }
                    }
                  );
            });

            await msg.edit({
                components: [],
                embeds: [new Discord.EmbedBuilder().setColor("#660000").setDescription(`:white_check_mark: | تم تصفير حقيبة الشخصية من أعضاء رتبة ${role} بنجاح`)]
            })

            let log = message.guild.channels.cache.get(logs["inv"])
            if (!log) return;
    
            log.send({
                embeds: [new Discord.EmbedBuilder().setColor("#660000").setDescription(`**<:GCRP:1352677154768293909> تم اعادة تعيين الحقيبة | ${role}

<:GC_MEM:1353579335965216798> - من قبل | ${message.author}

<:GCRP:1352677200868147215> - الشخصية | ${character}

GULF CROWN System .**`)]
            })
        } else if (i.customId === "invcancel") {
            i.deferUpdate();

            await msg.edit({
                content: `:white_check_mark: | تم إلغاء عملية التصفير`,
                components: [],
                embeds: []
            })
        }
    });

    collector.on('end', collect => {
        if(collect.first()) return;
        
        msg.edit({ content: "أنتهى الوقت", embeds: [], components: [] })
    });
  }
};
