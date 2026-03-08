const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js')
    , userBase = require('../../Database/userBase.js')
    , { checkNumber } = require("../../configs/functions.js");

function buttons(character, userData) {
    let row = new Discord.ActionRowBuilder().addComponents(
        new Discord.StringSelectMenuBuilder()
            .setCustomId(`contactsMenu_${character}`)
            .setMaxValues(1)
            .setPlaceholder("أخـتـر مـن جـهـات الإتـصـال الـخـاصـة بـك")
            .addOptions(
                userData.contacts.map((data, i) => {
                    return { emoji: `${data.id === "911" ? "1366866799659843717" : "1366866799659843717"}`, label: `${data.name}`, value: `${data.id}` }
                })
            )
    ) // منيو بالارقام اللى الشخص مسجلها

    let row2 = new Discord.ActionRowBuilder().addComponents(
        new Discord.ButtonBuilder()
            .setCustomId(`addContact_${character}`)
            .setLabel("إضـافـة جـهـات اتـصـال")
            .setStyle("Success"),

        new Discord.ButtonBuilder()
            .setCustomId(`deleteContact_${character}`)
            .setLabel("حـذف جـهـة اتـصـال")
            .setStyle("Danger")
    )

    return [row, row2]
}

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "contacts") {
            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الامر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            if (!data) {
                data = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                await data.save();
            }

            data = data.characters[check.character]

            if (data.clamped) return interaction.reply({
                content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك اسـتـخـدام الـهـاتـف**`,
                flags: [64]
            })

            if (!data.contacts || data.contacts?.length <= 0) {
                let userDB = await userBase.findOneAndUpdate(
                    { guild: interaction.guild.id, user: interaction.user.id },
                    {
                        $push: {
                            [`characters.${check.character}.contacts`]: { id: `911`, name: `911` } // تسجيل رقم 911 اساسي
                        },
                    },
                    { returnDocument: "after" } // يرجع الداتا بعد ما يحفظ
                );

                data = userDB.characters[check.character]
            }

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setTitle("<:p_se:1371432462248316968> - South Side Phone .")
                .setDescription(`**__أخـتـر مـن جـهـات اتـصـالـك بـالـزر بـالأسـفـل <:emoji_281:1366866799659843717>__**`)

            await interaction.reply({
                embeds: [embed],
                components: buttons(check.character, data),
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("addContact")) {
            const [, characterIndex] = interaction.customId.split("_"); // رقم الشخصية في الداتا بيز

            const modal = new Discord.ModalBuilder()
                .setCustomId(`addConactModal_${characterIndex}`)
                .setTitle('إضـافـة جـهـة اتـصـال');

            let row1 = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`idNumber`)
                    .setLabel(`رقم هوية الشخص الذي تريد إضافته`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            let row2 = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`numberName`)
                    .setLabel(`الاسم الذي تريد تسجيله`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(row1, row2)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("addConactModal")) {
            const [, characterIndex] = interaction.customId.split("_") // رقم الشخصية في الداتا بيز
            let idNumber = interaction.fields.getTextInputValue('idNumber') // رقم الهوية
            let numberName = interaction.fields.getTextInputValue('numberName') // الاسم اللى هيسجله

            if (checkNumber(idNumber)) return interaction.reply({
                content: `**:x: - يجب عليك كتابة ايدي الهوية بشكل صحيح**`,
                flags: [64]
            })
            idNumber = Number(idNumber)

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) // داتا الشخص اللى بيسجل الرقم
            db = db.characters[characterIndex]

            if (db.contacts.length >= 25) return interaction.reply({
                content: `**:x: | لقد وصلت للحد الاقصى من جهات الاتصال**`,
                flags: [64]
            })

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.number": idNumber
                    }
                }
            });

            if (!result) return interaction.reply({
                content:`**:x: - لا يوجد هوية بهذا الرقم \`${idNumber}\` ، تأكد من رقم الهوية وحاول مرة آخرى**`,
                flags: [64]
            })

            if (result.user === interaction.user.id) return interaction.reply({
                content: `**:x: - لا يمكنك تسجيل نفسك**`,
                flags: [64]
            })

            if (db.contacts.find(contact => contact.id == idNumber)) return interaction.reply({
                content: `**:x: | تم إضافة هذا الرقم من قبل**`,
                flags: [64]
            })

            let updatedData = await userBase.findOneAndUpdate(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $push: {
                        [`characters.${characterIndex}.contacts`]: { id: `${idNumber}`, name: `${numberName}` } // تسجيل الرقم في الداتا
                    },
                },
                { returnDocument: "after" } // يرجع الداتا بعد ما يحفظ
            );

            updatedData = updatedData.characters[characterIndex]

            await interaction.update({
                embeds: interaction.message.embeds,
                components: buttons(characterIndex, updatedData),
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("deleteContact")) {
            const [, characterIndex] = interaction.customId.split("_"); // رقم الشخصية في الداتا بيز

            const modal = new Discord.ModalBuilder()
                .setCustomId(`deleteConactModal_${characterIndex}`)
                .setTitle('Add Contacts');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`contactName`)
                    .setLabel(`اسم الشخص المسجل الذي تريد حذفه`)
                    .setStyle("Short")
                    .setRequired(true)
            );

            modal.addComponents(row)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("deleteConactModal")) {
            const [, characterIndex] = interaction.customId.split("_") // رقم الشخصية في الداتا بيز
            let contactName = interaction.fields.getTextInputValue('contactName') // اسم الشخص المراد حذفه

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id }) // داتا الشخص اللى بيسجل الرقم
            db = db.characters[characterIndex]

            let contactCheck = db.contacts.find(contact => contact.name == contactName)
            if (!contactCheck) return interaction.reply({
                content: `**:x: - لا يوجد جهة اتصال بهذا الاسم \`${contactName}\` ، تأكد من اسم الشخص وحاول مرة آخرى**`,
                flags: [64]
            })

            if (contactName == "911") return interaction.reply({
                content: `**:x: - لا يمكنك حذف جهة الاتصال هذه**`,
                flags: [64]
            })

            let updatedData = await userBase.findOneAndUpdate(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $pull: {
                        [`characters.${characterIndex}.contacts`]: { name: `${contactName}` } // حذف جهة الاتصال بالاسم
                    }
                },
                { returnDocument: "after" } // ✅ إرجاع البيانات بعد الحذف مباشرةً
            );

            updatedData = updatedData.characters[characterIndex]

            await interaction.update({
                embeds: interaction.message.embeds,
                components: buttons(characterIndex, updatedData),
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("contactsMenu")) {
            const [, characterIndex] = interaction.customId.split("_"); // رقم الشخصية في الداتا بيز
            const choosen_contact = interaction.values[0] // جهة الاتصال اللى الشخص اختارها

            if(choosen_contact === "911") {
                return interaction.update({
                    embeds: [],
                    components: [],
                    flags: [64],
                    content: `**:x: - جهة الاتصال هذه صيانة في الوقت الحالي**`
                })
            }

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.number": Number(choosen_contact)
                    }
                }
            });

            if (!result) return interaction.reply({
                content: `**:x: - لا استطيع ايجاد صاحب جهة الاتصال هذه**`,
                flags: [64]
            })

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db.joins.find(c => c.user == result.user)) return interaction.reply({
                content: `**:x: - صاحب جهة الاتصال هذه غير مسجل دخوله في القيم**`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`messageModal_${characterIndex}_${choosen_contact}_${result.user}`)
                .setTitle('إرسـال رسـالـة');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`contactMessage`)
                    .setLabel(`الـرسـالـة الـتـي تـريـد إرسـالـهـا`)
                    .setMaxLength(1000)
                    .setStyle("Paragraph")
                    .setRequired(true)
            );

            modal.addComponents(row)
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("messageModal")) {
            const [, characterIndex, choosen_contact, userId] = interaction.customId.split("_");
            const contactMessage = interaction.fields.getTextInputValue('contactMessage')

            let member = interaction.guild.members.cache.get(userId)
            if (!member) return interaction.reply({
                content: `**:x: - لا استطيع ايجاد صاحب جهة الاتصال هذه داخل السيرفر**`,
                flags: [64]
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_211:1366863662563721347> - رسـالـة جـديـدة

<:emoji_252:1366866546793779352> - مـن | ${interaction.user}

<:emoji_220:1366866029304873010> - الـرسـالـة |
\`\`\`${contactMessage}\`\`\`**`)

            member.send({
                embeds: [embed]
            }).then(() => {
                return interaction.update({
                    content: `**<:emoji_283:1363250502694993970> - تم إرسال الرسالة لصاحب جهة الاتصال بنجاح : ${member}**`,
                    flags: [64],
                    embeds: [],
                    components: []
                })
            }).catch(() => {
                return interaction.reply({
                    content: `**<:emoji_285:1366866941947674794> - لن اتمكن من إرسال الرسالة لخاص صاحب جهة الاتصال ${member}**`,
                    flags: [64]
                })
            })
        }
    }
};
