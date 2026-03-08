const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName, checkNumber } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("houseSafeAdd")) {
            const [, choosen_build] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.inv.length <= 0) return interaction.reply({
                content: `**:x: | ليس لديك أغراض في الحقيبة لتخزينها**`,
                flags: [64]
            })

            const build = data.builds.find(build => build.privateId == choosen_build) // بيانات البيت من داتا بيز الشخص
            if(!build) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه`
            })

            if (build.safe.length >= build.storage) return interaction.reply({
                content: `:x: | وصلت للحد الاقصى لسعة المخزن الخاص بمنزلك`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`addselectInv_${choosen_build}`)
                    .setMaxValues(data.inv.length < 5 ? data.inv.length : 5)
                    .setPlaceholder("أخـتـر الـغـرض الـذي تـريـد وضـعـه")
                    .addOptions(
                        data.inv.map(item => {
                            return { label: `${itemName(item.item)}`, value: `${item.item}`, description: `Count: ${item.count}` }
                        })
                    )
            ) // منيو بالاغراض اللي في حقيبة الشخص اخره 5 في المرة الواحدة عشان استبيان الكميات

            await interaction.reply({
                components: [row],
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("addselectInv")) {
            const values = interaction.values; // الاغراض اللى اختارها من الحقيبة
            const choosen_build = interaction.customId.split("_")[1]; // البيت اللى الشخص مختاره يعدل فيه

            // استبيان كمية الاغراض
            const modal = new Discord.ModalBuilder()
                .setCustomId(`addSafeCountModal_${choosen_build}`)
                .setTitle('خـزيـنـة الـمـنـزل');

            const actionRows = values.map((value, index) => {
                return new Discord.ActionRowBuilder().addComponents(
                    new Discord.TextInputBuilder()
                        .setCustomId(`${value}`)
                        .setLabel(`كـمـيـة الـغـرض ( ${itemName(value)} )`)
                        .setStyle("Short")
                        .setRequired(true)
                );
            });

            actionRows.forEach((row) => modal.addComponents(row));
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("addSafeCountModal")) {
            const [, choosen_build] = interaction.customId.split("_")

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.update({
                content: `:x: - يجب تسجيل دخولك حتى تتمكن من استخدام الاوامر`,
                flags: [64],
                components: [],
                embeds: []
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userData = db.characters[check.character];

            const responses = {};
            interaction.fields.fields.forEach((field) => {
                const question = field.customId
                responses[question] = field.value;
            });

            const errors = [];
            for (let [itemName, count] of Object.entries(responses)) { // فحص الكميات والاغراض
                const inventoryItem = userData.inv.find((i) => i.item === itemName);
                if (count > inventoryItem.count) {
                    errors.push(`:x: - كمية الغرض \`${itemName}\` التي ارفقتها أكبر من الكمية التي تمتلكها\nلديك : **${inventoryItem.count}**`);
                } else if (checkNumber(count)) {
                    errors.push(`:x: - كمية الغرض التي قمت بإضافتها للغرض \`${itemName}\` غير صحيحة`)
                }
            }

            if (errors.length > 0) return interaction.reply({
                content: `${errors.map(c => c).join("\n\n")}`,
                flags: [64]
            }) // لو في خطأ في الكميات

            const inventoryMap = new Map(userData.inv.map(item => [item.item, item])); // حقيبة الشخص الرئيسية
            const safeMap = new Map(userData.builds.find(b => b.privateId == choosen_build)?.safe.map(item => [item.item, item])); // خزنة البيت اللى اختاره الشخص

            for (let [itemName, count] of Object.entries(responses)) {
                count = Number(count);

                // يشيل عدد الاغراض من الحقيبة
                if (inventoryMap.has(itemName)) {
                    inventoryMap.get(itemName).count -= count;
                }

                // يضيف الاغراض في خزنة البيت
                if (safeMap.has(itemName)) {
                    safeMap.get(itemName).count += count;
                } else {
                    safeMap.set(itemName, { item: itemName, count });
                }
            }

            userData.inv = [...inventoryMap.values()].filter(i => i.count > 0); // تحديث الحقيبة
            userData.builds.find(b => b.privateId == choosen_build).safe = [...safeMap.values()];

            let build = userData.builds.find(build => build.privateId == choosen_build) // بيانات البيت بعد تحديث الاغراض
            if(!build) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه`
            })

            if(build.safe.length > build.storage) return interaction.update({
                content: `:x: - الخزنة غير كافية لا يمكنك إضافة هذا الكم من الاغراض`,
                components: [],
                flags: [64]
            })

            db.characters[check.character] = userData;
            await db.save(); // حفظ التعديلات والتحديثات


            await interaction.update({
                content: `**:white_check_mark: - تم تخزين الاغراض بنجاح**`,
                flags: [64],
                components: [],
                files: [],
                embeds: []
            })
        }
    }
};
