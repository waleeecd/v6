const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName, checkNumber } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("weedSafeTake")) {
            const [, choosen_headquarter] = interaction.customId.split("_") // المقر المختار

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.inv.length >= 25) return interaction.reply({
                content: `**:x: | لا يمكنك سحب اغراض من خزنة المقر لان حقيبتك ممتلئة**`,
                flags: [64]
            })

            let checkItem1 = data.inv.find(item => item.item === "حشيش")
            if(checkItem1 && checkItem1.count >= 50) return interaction.reply({
                content: `**:x: | لديك 50 حشيش في حقيبتك ، لا يمكنك سحب أكثر من ذلك**`,
                flags: [64]
            })

            const headquarter = data.headquarters.find(headquarter => headquarter.privateId == choosen_headquarter) // بيانات المقر من داتا بيز الشخص
            if (!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `**:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه**`
            })

            if (!Array.isArray(headquarter.safe)) {
                headquarter.safe = [];
            }

            let checkItem2 = headquarter.safe.find(item => item.item === "حشيش")
            if (!checkItem2) return interaction.reply({
                content: `**:x: | ليس لديك حشيش في خزنة المقر لسحبها**`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`weedTakeModal_${choosen_headquarter}`)
                .setTitle('خـزيـنـة الـحـشـيـش');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`weedCount`)
                    .setLabel(`كمية الحشيش الذي تريد سحبها من الحقيبة`)
                    .setPlaceholder(`لديك | ( ${checkItem2.count} )`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(row)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("weedTakeModal")) {
            const [, choosen_headquarter] = interaction.customId.split("_") // المقر اللى اختاره

            let weedCount = interaction.fields.getTextInputValue('weedCount');
            if(checkNumber(weedCount)) return interaction.reply({
                content: `**:x: | كمية الحشيش التي قمت بارفاقها غير صحيحة**`,
                flags: [64]
            })
            weedCount = Number(weedCount)

            if(weedCount > 50) return interaction.reply({
                content: `**:x: | لا يمكنك سحب اكثر من 50 حشيش في الحقيبة**`,
                flags: [64]
            }) // لو كتب كمية اكبر من 50

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.update({
                content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام الاوامر**`,
                flags: [64],
                components: [],
                embeds: []
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userData = db.characters[check.character]; // شخصية الشخص

            let headquarter = userData.headquarters.find(headquarter => headquarter.privateId == choosen_headquarter) // بيانات المقر في داتا بيز العضو
            if(!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `**:x: | لا أستطيع إيجاد هذا المقر في بياناتك**`
            })

            const item = headquarter.safe.find(item => item.item === "حشيش") // الحشيش اللي في الخزنة
            if(!item || item.count < weedCount) return interaction.reply({
                content: `**:x: | كمية الحشيش التي تملكها في الخزنة أقل من الكمية الذي قمت بإدخالها**`,
                flags: [64]
            })

            item.count -= weedCount // يخصم العدد من اللى في الخزنة
            headquarter.safe = headquarter.safe.filter(i => i.count > 0); // يفلتر الحشيش لو 0 يشيله

            let invItem = userData.inv.find(item => item.item === "حشيش") // الحشيش اللي في الحقيبة
            if(!invItem) { // لو مفيش يضيفه
                userData.inv.push({ item: "weed", count: weedCount })
            } else { // لو في يزود عدده
                invItem.count += weedCount
            }

            invItem = userData.inv.find(item => item.item === "حشيش")

            if(invItem.count > 50) return interaction.reply({
                content: `**:x: | لا يمكنك سحب أكثر من 50 حشيش في حقيبتك**`,
                flags: [64]
            }) // لو بعد ما يزود العدد اكبر من 50 في الحقيبة يرفض

            db.characters[check.character] = userData;
            await db.save(); // حفظ التعديلات والتحديثات


            await interaction.reply({
                content: `**:white_check_mark: - تم سحب الحشيش من الخزنة بنجاح**`,
                flags: [64],
                components: [],
                files: [],
                embeds: []
            })
        }
    }
};
