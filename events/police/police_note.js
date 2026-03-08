const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId === "police_note") {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data || !data.police_high || !interaction.guild.roles.cache.get(data.police_high)) {
                return interaction.reply({ content: `:x: | إعدادات الشرطة غير مكتملة.`, ephemeral: true });
            }

            if (!interaction.member.roles.cache.has(data.police_high)) {
                return interaction.reply({ content: `:x: | هذا الزر لمسؤولي الشرطة فقط.`, ephemeral: true });
            }

            let check = data.policejoins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في المباشرين لاستخدام الزر.`,
                ephemeral: true
            });

           const row = new Discord.ActionRowBuilder().addComponents(
    new Discord.ButtonBuilder()
        .setCustomId("add_note")
        .setLabel("إضـافـة مـلاحـظـة")
        .setEmoji("1367113171801870420") // إيموجي متحرك أو ثابت ID فقط
        .setStyle(Discord.ButtonStyle.Success),

    new Discord.ButtonBuilder()
        .setCustomId("remove_note")
        .setLabel("إزالـة مـلاحـظـة")
        .setEmoji("1367113204391608421") // إيموجي عادي (نص)
        .setStyle(Discord.ButtonStyle.Danger)
);

            await interaction.reply({ content: "**أخـتـر الـزر الـذي تـريـده :**", components: [row], ephemeral: true });
        }

        if (interaction.customId === "add_note") {
            const modal = new Discord.ModalBuilder()
                .setCustomId("note_add_modal")
                .setTitle("إضـافـة مـلاحـظـة عـسـكـريـة");

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('code_number')
                .setLabel("مـاهو الـكـود الـعـسـكـري لـلـشـخـص ؟")
                .setStyle("Short");

            const note = new Discord.TextInputBuilder()
                .setCustomId('note')
                .setLabel("مـاهـي الـمـلاحـظـة ؟")
                .setStyle("Short");

            modal.addComponents(
                new Discord.ActionRowBuilder().addComponents(playerID),
                new Discord.ActionRowBuilder().addComponents(note)
            );

            await interaction.showModal(modal);
        }

        if (interaction.customId === "remove_note") {
            const modal = new Discord.ModalBuilder()
                .setCustomId("note_remove_modal")
                .setTitle("إزالـة مـلاحـظـة مـن عـسـكـري");

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('code_number')
                .setLabel("مـاهو الـكـود الـعـسـكـري لـلـشـخـص ؟")
                .setStyle("Short");

            modal.addComponents(new Discord.ActionRowBuilder().addComponents(playerID));
            await interaction.showModal(modal);
        }

        if (interaction.customId === "note_add_modal") {
            const codeNumber = Number(interaction.fields.getTextInputValue('code_number'));
            const note = interaction.fields.getTextInputValue('note');

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters.id.police_data.code": codeNumber
            });

            if (!result) return interaction.reply({
                content: `:x: لا يوجد عسكري بهذا الكود.`,
                ephemeral: true
            });

            const index = result.characters.findIndex(c => c.id?.police_data?.code === codeNumber);
            if (index === -1) return interaction.reply({ content: `:x: تعذر العثور على الشخصية.`, ephemeral: true });

            const char = result.characters[index];

            if (!Array.isArray(char.id.police_data.notes)) {
                char.id.police_data.notes = [];
            }

            char.id.police_data.notes.push(note);
            result.markModified(`characters.${index}.id.police_data.notes`);
            await result.save();

            await interaction.reply({
                content: `**✅ - تـم إضـافـة الـمـلاحـظـة .**`,
                ephemeral: true
            });

            let data = await guildBase.findOne({ guild: interaction.guild.id });
            let ch = interaction.guild.channels.cache.get(data?.police_log);
            if (ch) {
                ch.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("#00cc66")
                            .setAuthor({ name: "Police Management" })
                            .setDescription(`**✅- تـمـت إضـافـة مـلاحـظـة عــلى الـعـسـكـري**

الـعـسـكـري : <@${result.user}>
الـمـلاحـظـة : \`${note}\`
الـمـسـؤول : ${interaction.user}**`)
                    ]
                });
            }
        }

        if (interaction.customId === "note_remove_modal") {
            const codeNumber = Number(interaction.fields.getTextInputValue('code_number'));

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters.id.police_data.code": codeNumber
            });

            if (!result) return interaction.reply({
                content: `:x: لا يوجد عسكري بهذا الكود.`,
                ephemeral: true
            });

            const index = result.characters.findIndex(c => c.id?.police_data?.code === codeNumber);
            const character = result.characters[index];

            if (!Array.isArray(character.id.police_data.notes) || character.id.police_data.notes.length === 0) {
                return interaction.reply({ content: `:x: هذا العسكري لا يحتوي على أي ملاحظات.`, ephemeral: true });
            }

            const payload = Buffer.from(JSON.stringify({ user: result.user, index })).toString("base64");

            const menu = new Discord.StringSelectMenuBuilder()
                .setCustomId(`note_delete_menu_${payload}`)
                .setPlaceholder("أخـتـر الـمـلاحـظـة لإزالـتـهـا")
                .addOptions(character.id.police_data.notes.map((n, i) => ({
                    label: `مـلاحـظـة ${i + 1}`,
                    value: String(i),
                    description: n.slice(0, 80)
                })));

            const row = new Discord.ActionRowBuilder().addComponents(menu);
            await interaction.reply({ content: "**أخـتـر الـمـلاحـظـة الـتـي تـريـد إزالـتـهـا :**", components: [row], ephemeral: true });
        }

        if (interaction.isStringSelectMenu() && interaction.customId.startsWith("note_delete_menu_")) {
            const encoded = interaction.customId.replace("note_delete_menu_", "");
            const { user, index } = JSON.parse(Buffer.from(encoded, 'base64').toString());
            const noteIndex = Number(interaction.values[0]);

            const db = await userBase.findOne({ guild: interaction.guild.id, user });
            if (!db || !db.characters[index]) {
                return interaction.reply({ content: `:x: لم يتم العثور على بيانات العسكري.`, ephemeral: true });
            }

            const notes = db.characters[index].id.police_data?.notes;
            if (!notes || !notes[noteIndex]) {
                return interaction.reply({ content: `:x: الملاحظة غير موجودة.`, ephemeral: true });
            }

            const removedNote = notes.splice(noteIndex, 1)[0];
            db.markModified(`characters.${index}.id.police_data.notes`);
            await db.save();

            await interaction.reply({ content: `**✅ - تـم حـذف الـمـلاحـظـة بـنـجـاح .**`, ephemeral: true });

            let data = await guildBase.findOne({ guild: interaction.guild.id });
            let ch = interaction.guild.channels.cache.get(data?.police_log);
            if (ch) {
                ch.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setAuthor({ name: "الـنـظـام الـعـسـكـري" })
                            .setDescription(`**✅ - تـمـت إزالـة مـلاحـظـة مـن عـسـكـري**

الـعـسـكـري : <@${user}>
الـمـلاحـظـة الـمـحـذوفـة : \`${removedNote}\`
الـمـسـؤول : ${interaction.user}**`)
                    ]
                });
            }
        }
    }
};
