const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { checkNumber } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("weedSafeAdd")) {
            const [, choosen_headquarter] = interaction.customId.split("_") // المقر المختار

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            let checkItem1 = data.inv.find(item => item.item === "حشيش")
            if (!checkItem1) return interaction.reply({
                content: `**:x: | لا يمكنك استخدام هذا الزر لانك لا تملك حشيش في حقيبتك**`,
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
            if (checkItem2 && checkItem2.count >= headquarter.storage) return interaction.reply({
                content: `**:x: | لا يمكنك إضافة حشيش إلي خزنة المقر لان الخزنة ممتلئة**`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`weedAddModal_${choosen_headquarter}`)
                .setTitle('خـزنـة الـمـقـر');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`weedCount`)
                    .setLabel(`كمية الحشيش الذي تريد وضعها في الخزنة`)
                    .setPlaceholder(`لـديـك | ( ${checkItem1.count} )`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(row)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("weedAddModal")) {
            const [, choosen_headquarter] = interaction.customId.split("_") // المقر اللى اختاره

            let weedCount = interaction.fields.getTextInputValue('weedCount');
            if (checkNumber(weedCount)) return interaction.reply({
                content: `:x: | كمية الحشيش التي قمت بارفاقها غير صحيحة`,
                flags: [64]
            })
            weedCount = Number(weedCount)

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
            if (!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا المقر في بياناتك`
            })

            if (weedCount > headquarter.storage) return interaction.reply({
                content: `**:x: | لا يمكنك وضع اكثر من ${headquarter.storage} حشيش في الخزنة**`,
                flags: [64]
            }) // لو كتب كمية اكبر من حجم الخزنة

            const invItem = userData.inv.find(item => item.item === "حشيش") // الحشيش اللي في الحقيبة
            if (!invItem || invItem.count < weedCount) return interaction.reply({
                content: `**:x: | كمية الحشيش التي تملكها في الحقيبة أقل من الكمية الذي قمت بإدخالها**`,
                flags: [64]
            })

            invItem.count -= weedCount // يخصم العدد من اللى في الحقيبة
            userData.inv = userData.inv.filter(i => i.count > 0); // يفلتر الحقيبة لو 0 يشيله

            let item = headquarter.safe.find(item => item.item === "حشيش") // الحشيش اللي في الخزنة
            if (!item) {
                headquarter.safe.push({ item: "حشيش", count: weedCount })
            } else {
                item.count += weedCount
            }

            item = headquarter.safe.find(item => item.item === "حشيش")

            if (item.count > headquarter.storage) return interaction.reply({
                content: `**:x: | لا يمكنك وضع اكثر من ${headquarter.storage} حشيش في الخزنة**`,
                flags: [64]
            }) // لو بعد ما يزود العدد اكبر من 50 في الحقيبة يرفض

            db.characters[check.character] = userData;
            await db.save(); // حفظ التعديلات والتحديثات

            await interaction.reply({
                content: `**:white_check_mark: - تم وضع الحشيش في الخزنة بنجاح**`,
                flags: [64],
                components: [],
                files: [],
                embeds: []
            })
        }
    }
};
