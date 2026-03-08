const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        /* =======================
           إنشاء شخصية
        ======================= */
        if (interaction.customId === "character") {
            if (interaction.values[0] === "character_create") {
                interaction.message.edit({ components: interaction.message.components });

                // تحقق رول المعدوم
                const deadRoleId = "1365464218282758254";
                if (interaction.member.roles.cache.has(deadRoleId)) {
                    return interaction.reply({
                        content: `:x: | عذراً، انت معدوم. بعد أسبوع تقدر تسوي شخصية جديدة.`,
                        flags: [64]
                    });
                }

                let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
                if (!db) {
                    db = new userBase({ guild: interaction.guild.id, user: interaction.user.id });
                    await db.save();
                }

                let options = [
                    { label: `الـشـخـصـيـة الأولـى`, value: `0`, emoji: "<:emoji_215:1366865818775851139>" },
                ];

                if (db.another_character) {
                    options.push({
                        label: `الـشـخـصـيـة الـرابـعـة`,
                        value: `3`,
                        emoji: "<:emoji_215:1366865818775851139>"
                    });
                }

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setAuthor({ name: "Character Managment" })
                    .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394419759038201898/2.png")
                    .setDescription(`**<:emoji_215:1366865818775851139> - Choose The Character You Want To Create . **`);

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId("character_choose")
                        .setMaxValues(1)
                        .setPlaceholder("Choose a character you want to create .")
                        .addOptions(options)
                );

                await interaction.reply({
                    embeds: [embed],
                    components: [row],
                    flags: [64]
                });
            }
        }

        /* =======================
           اختيار الشخصية
        ======================= */
        if (interaction.customId === "character_choose") {
            let characterIndex = parseInt(interaction.values[0]);
            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            let character = db.characters[characterIndex];

            if (character) {
                if (character.id?.accepted) {
                    return interaction.reply({ flags: [64], content: ":x: - لديك هوية بالفعل لهذه الشخصية" });
                }

                if (character.id?.first && !character.id.accepted) {
                    return interaction.reply({ flags: [64], content: ":x: - لديك هوية قيد المراجعة لهذه الشخصية" });
                }
            }

            while (db.characters.length <= 3) {
                db.characters.push(undefined);
            }

            db.characters[characterIndex] = {};
            await db.save();

            const modal = new Discord.ModalBuilder()
                .setCustomId(`createId_${characterIndex}`)
                .setTitle('Create a new Id');

            const firstName = new Discord.TextInputBuilder()
                .setCustomId('first_name')
                .setLabel("What's your first name")
                .setStyle("Short");

            const lastName = new Discord.TextInputBuilder()
                .setCustomId('last_name')
                .setLabel("What's your last name")
                .setStyle("Short");

            const brithDay = new Discord.TextInputBuilder()
                .setCustomId('birthday')
                .setLabel("What's your birthday")
                .setPlaceholder("Ex : 08/03/1999")
                .setStyle("Short");

            const brithPlace = new Discord.TextInputBuilder()
                .setCustomId('birthplace')
                .setLabel("What's your brith place")
                .setStyle("Short");

            const gender = new Discord.TextInputBuilder()
                .setCustomId('gender')
                .setLabel("What's your gender")
                .setPlaceholder("Ex : Male / Female")
                .setStyle("Short");

            modal.addComponents(
                new Discord.ActionRowBuilder().addComponents(firstName),
                new Discord.ActionRowBuilder().addComponents(lastName),
                new Discord.ActionRowBuilder().addComponents(brithDay),
                new Discord.ActionRowBuilder().addComponents(brithPlace),
                new Discord.ActionRowBuilder().addComponents(gender)
            );

            await interaction.showModal(modal);
        }

        /* =======================
           إرسال التقديم
        ======================= */
        if (interaction.customId.startsWith("createId")) {
            // ✅ الحل هنا
            await interaction.deferReply({ flags: [64] });

            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id });
                await data.save();
            }

            if (!data.idd?.channel || !data.idd?.role) {
                return interaction.editReply({
                    content: `:x: | تعذر التقديم على هوية بسبب عدم تعيين اعدادات الهويات`
                });
            }

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const characterIndex = parseInt(interaction.customId.split("_")[1]);

            const first_name = interaction.fields.getTextInputValue('first_name').trim();
            const last_name = interaction.fields.getTextInputValue('last_name').trim();
            const birthday = interaction.fields.getTextInputValue('birthday').trim();
            const birthplace = interaction.fields.getTextInputValue('birthplace').trim();
            const gender = interaction.fields.getTextInputValue('gender').trim();

            const englishRegex = /^[A-Za-z\s]+$/;

            if (
                !englishRegex.test(first_name) ||
                !englishRegex.test(last_name) ||
                !englishRegex.test(birthplace) ||
                !englishRegex.test(gender)
            ) {
                return interaction.editReply({
                    content: `**:x: | يجب كتابة جميع المعلومات باللغة الإنجليزية فقط، مثال:
Name: Ahmed
Place: Medina
Gender: Male**`
                });
            }

            const allowedBirthplaces = ["Los santos", "Sandy", "Polito"];
            if (!allowedBirthplaces.includes(birthplace)) {
                return interaction.editReply({
                    content: `**:x: | مـكـان الـمـيـلاد يـجـب يـكـون Polito - Sandy - Los santos**`
                });
            }

            if (!birthday.includes("/")) {
                return interaction.editReply({
                    content: `**:x: | تاريخ الميلاد يجب أن يكون مثل 19/03/1999**`
                });
            }

            if (gender !== "Male" && gender !== "Female") {
                return interaction.editReply({
                    content: `**:x: | الجنس يجب أن يكون Male أو Female فقط**`
                });
            }

            const existing = await userBase.findOne({
                guild: interaction.guild.id,
                "characters.id.first": first_name,
                "characters.id.last": last_name,
                "characters.id.accepted": true
            });

            if (existing) {
                return interaction.editReply({
                    content: `**:x: | يوجد شخصية بهذا الاسم غير الاسم**`
                });
            }

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.imgur.com/NN8QLhg.png")
                .setDescription(`**<:emoji_214:1366865738094215198> - الـتـقـديـمـات

<:emoji_215:1366865818775851139> - First Name | ${first_name}

<:emoji_215:1366865818775851139> - Last Name | ${last_name}

<:emoji_215:1366865818775851139> - Birthday| ${birthday}

<:emoji_215:1366865818775851139> - Brith Place | ${birthplace} 

<:emoji_215:1366865818775851139> - Gender | ${gender}

<:emoji_215:1366865818775851139> - Character Number | ${characterIndex + 1}**`);

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`acceptId_${interaction.user.id}_${characterIndex}`)
                    .setLabel("Accept")
                    .setStyle("Success"),
                new Discord.ButtonBuilder()
                    .setCustomId(`rejectId_${interaction.user.id}_${characterIndex}`)
                    .setLabel("Reject")
                    .setStyle("Danger")
            );

            let ch = interaction.guild.channels.cache.get(data.idd.channel);
            if (!ch) {
                return interaction.editReply({
                    content: `:x: | تعذر العثور على روم التقديمات`
                });
            }

            ch.send({
                embeds: [embed],
                content: `${interaction.user}`,
                components: [row]
            });

            db.characters[characterIndex].id = {
                first: first_name,
                last: last_name,
                date: birthday,
                place: birthplace,
                gender: gender,
                job: "citizen",
                accepted: false
            };

            await db.save();

            await interaction.editReply({
                content: `**:white_check_mark: | تـم إرسـال هـويـتـك لـلـمـراجـعـة**`
            });
        }
    }
};
