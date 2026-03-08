const Discord = require("discord.js")
const userBase = require("../../Database/userBase")

const fieldNames = {
    number: "رقم الهوية",
    first: "الاسم الأول",
    last: "الاسم الأخير",
    date: "تاريخ الميلاد",
    gender: "الجنس",
    place: "مكان الميلاد",
    job: "الوظيفة"
};


module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (interaction.isStringSelectMenu() && interaction.customId.startsWith("edit_id_")) {
            const parts = interaction.customId.split("_");
            const targetUserId = parts[2];
            const characterIndex = parseInt(parts[3]);
            const adminId = parts[4];

            if (interaction.user.id !== adminId) {
                return interaction.reply({
                    content: `**:x: | هـذه الـقـائـمـة لـيـسـت لـك**`,
                    ephemeral: true
                });
            }

            const field = interaction.values[0];
            const fieldName = fieldNames[field];

            const modal = new Discord.ModalBuilder()
                .setCustomId(`edit_id_modal_${targetUserId}_${characterIndex}_${field}`)
                .setTitle(`تعديل ${fieldName}`);

            const input = new Discord.TextInputBuilder()
                .setCustomId("new_value")
                .setLabel(`أدخل ${fieldName} الجديد`)
                .setStyle(Discord.TextInputStyle.Short)
                .setRequired(true);

            if (field === "number") {
                input.setPlaceholder("مثال: 12345");
            } else if (field === "first" || field === "last") {
                input.setPlaceholder("مثال: محمد");
            } else if (field === "date") {
                input.setPlaceholder("مثال: 1990/01/15");
            } else if (field === "gender") {
                input.setPlaceholder("مثال: ذكر أو أنثى");
            } else if (field === "place") {
                input.setPlaceholder("مثال: الرياض");
            } else if (field === "job") {
                input.setPlaceholder("مثال: مهندس");
            }

            const row = new Discord.ActionRowBuilder().addComponents(input);
            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        if (interaction.isModalSubmit() && interaction.customId.startsWith("edit_id_modal_")) {
            const parts = interaction.customId.split("_");
            const targetUserId = parts[3];
            const characterIndex = parseInt(parts[4]);
            const field = parts[5];

            const newValue = interaction.fields.getTextInputValue("new_value");
            const fieldName = fieldNames[field];

            let userDb = await userBase.findOne({ guild: interaction.guild.id, user: targetUserId });
            if (!userDb) {
                return interaction.reply({
                    content: `**:x: | لـم يـتـم الـعـثـور عـلـى بـيـانـات الـمـسـتـخـدم**`,
                    ephemeral: true
                });
            }

            let characterData = userDb.characters[characterIndex];
            if (!characterData || !characterData.id) {
                return interaction.reply({
                    content: `**:x: | لـم يـتـم الـعـثـور عـلـى الـشـخـصـيـة**`,
                    ephemeral: true
                });
            }

            const oldValue = characterData.id[field] || "غير محدد";

            if (field === "number") {
                if (isNaN(newValue)) {
                    return interaction.reply({
                        content: `**:x: | رقـم الـهـويـة يـجـب أن يـكـون رقـمـاً**`,
                        ephemeral: true
                    });
                }

                const newNumber = Number(newValue);
                const existingUser = await userBase.findOne({
                    guild: interaction.guild.id,
                    "characters": {
                        $elemMatch: {
                            "id.number": newNumber
                        }
                    }
                });

                if (existingUser && existingUser.user !== targetUserId) {
                    let ownerCharIndex = existingUser.characters.findIndex(c => c && c.id && c.id.number === newNumber);
                    let ownerChar = existingUser.characters[ownerCharIndex];

                    return interaction.reply({
                        content: `**:x: | عـذراً، رقـم الـهـويـة \`${newNumber}\` مـسـتـخـدم مـن قـبـل شـخـص آخـر

<:emoji_215:1366865818775851139> الـمـالـك: <@${existingUser.user}>
<:emoji_215:1366865818775851139> الـشـخـصـيـة: \`${ownerCharIndex + 1}\`
<:emoji_215:1366865818775851139> الاسـم: \`${ownerChar.id.first} ${ownerChar.id.last}\`**`,
                        ephemeral: true
                    });
                }

                await userBase.updateOne(
                    { guild: interaction.guild.id, user: targetUserId },
                    { $set: { [`characters.${characterIndex}.id.number`]: newNumber } }
                );
            } else {
                await userBase.updateOne(
                    { guild: interaction.guild.id, user: targetUserId },
                    { $set: { [`characters.${characterIndex}.id.${field}`]: newValue } }
                );
            }

            const targetUser = await client.users.fetch(targetUserId);

            const embed = new Discord.EmbedBuilder()
                .setColor("#00ff00")
                .setTitle("✅ تـم تـعـديـل الـهـويـة")
                .setDescription(`**━━━━━━━━━━━━━━━━━━━━

<:emoji_215:1366865818775851139> الـمـسـتـخـدم: ${targetUser}
<:emoji_215:1366865818775851139> الـشـخـصـيـة: \`${characterIndex + 1}\`
<:emoji_215:1366865818775851139> الاسـم: \`${characterData.id.first} ${characterData.id.last}\`

━━━━━━━━━━━━━━━━━━━━

الـحـقـل: \`${fieldName}\`
<:emoji_214:1366865738094215198> الـقـيـمـة الـقـديـمـة: \`${oldValue}\`
<:emoji_214:1366865738094215198> الـقـيـمـة الـجـديـدة: \`${field === "number" ? Number(newValue) : newValue}\`

━━━━━━━━━━━━━━━━━━━━

<:emoji_226:1366866268610625558> بـواسـطـة: ${interaction.user}**`)
                .setThumbnail(targetUser.displayAvatarURL())
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

            const logChannelId = "1365464948356157512";
            const logChannel = interaction.guild.channels.cache.get(logChannelId);
            if (logChannel) {
                const logEmbed = new Discord.EmbedBuilder()
                    .setColor("#ffaa00")
                    .setTitle("📝 تـعـديـل هـويـة")
                    .addFields(
                        { name: "المستخدم", value: `${targetUser}`, inline: true },
                        { name: "الشخصية", value: `\`${characterIndex + 1}\``, inline: true },
                        { name: "الحقل", value: `\`${fieldName}\``, inline: true },
                        { name: "القيمة القديمة", value: `\`${oldValue}\``, inline: true },
                        { name: "القيمة الجديدة", value: `\`${field === "number" ? Number(newValue) : newValue}\``, inline: true },
                        { name: "بواسطة", value: `${interaction.user}`, inline: true }
                    )
                    .setTimestamp();
                logChannel.send({ embeds: [logEmbed] });
            }
        }
    }
};
