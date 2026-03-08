const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { logs } = require("../../configs/info.json")
    , { itemName } = require("../../configs/functions")

let weapons = require("../../configs/weapons.json")
weapons = Object.values(weapons).flat()

function formatName(name) {
    return name
        .replace(/\./g, "_") // يشيل النقط ويخليها _
        .replace(/\s+/g, "_") // يشيل مسافة ويخليها _
        .toLowerCase(); // يصغر الكلام
}


module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("weaponConfirm")) {
            let [, choice, chosen_weapon] = interaction.customId.split("**")
            /*
            - choice : نوع الشوب Mafia / Money
            - chosen_weapon : السلاح اللى اختاره
            */

            let data = await guildBase.findOne({ guild: interaction.guild.id })
            let check = data.joins.find(data => data.user === interaction.user.id)
            if (!check) return interaction.reply({
                flags: [64],
                content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام المتجر**`
            })

            let weapon = weapons.find(i => i.name === chosen_weapon)

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.clamped) return interaction.reply({
                content: `**:x: - لا يمكنك استخدام الحقيبة لانك مكلبش**`,
                flags: [64]
            })

            if (db.inv.length >= 25) return interaction.reply({
                flags: [64],
                content: `**:x: - حقيبتك ممتلئة لا يمكنك حمل اكثر من 25 غرض**`
            }) // لو الحقيبة فيها 25 أو اكتر من غرض

            if (choice === "money") { // لو كان اختار فلوس
                if (db.cash < weapon.money) return interaction.reply({
                    content: `:x: - رصيدك الكاش الحالي اقل من المبلغ المراد دفعه`,
                    flags: [64]
                })

                db.cash -= weapon.money // خصم سعر السلاح بالفلوس من حسابه الكاش
            } else { // لو كان اختار مافيا كوين
                let mafiaCoin = db.inv.find(i => i.item === "mafia_coin")
                if (!mafiaCoin || mafiaCoin?.count < weapon.mafia) return interaction.reply({
                    content: `**:x: - رصيد المافيا كوين الحالي اقل من المبلغ المراد دفعه**`,
                    flags: [64]
                })

                mafiaCoin.count -= weapon.mafia // خصم سعر السلاح بالمافيا كوين من حقيبته
            }

            let formattedName = formatName(weapon.name)

            let item = db.inv.find(i => i.item === formattedName);
            if (item) { // لو السلاح موجود ف الحقيبة يزود واحد
                item.count += 1;
            } else { // لو مش موجود ينشئ غرض جديد بأسم السلاح والعدد 1
                db.inv.push({ item: formattedName, count: 1 });
            }

            // حفظ التغيرات
            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $set: { [`characters.${check.character}`]: db }, // الحقيبة
                }
            );

            await interaction.update({
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`> **<:South907:1369750926465699952> - تـمـت عـمـلـيـة الـشـراء بـنـجـاح**`)],
                components: [],
                content: null
            });

            // رسالة اللوق
            let ch = await interaction.guild.channels.cache.get(logs["inv"])
            if (!ch) return;

            ch.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`<:emoji_252:1366866546793779352> - عـمـلـيـة شـراء سـلاح جـديـد

<:emoji_215:1366865818775851139> الـعـضـو - ${interaction.user}

<:emoji_43:1367128329462874153> الـمـبـلـغ - ${choice === "money" ? `${weapon.money}$` : `${weapon.mafia} Mafia coin/s`}

${weapon.emoji} الـسـلاح - ${weapon.name}`)]
            })
        }
    }
}
