const Discord = require('discord.js');
const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("mdt_police")) {
            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id });
                await db.save();
            }

            let check = db.policejoins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الزر**`,
                flags: [64]
            });

            const modal = new Discord.ModalBuilder()
                .setCustomId(`mdtModel`)
                .setTitle('كـشـف مـعـلـومـات الـمـواطـنـيـن');

            const idNumber = new Discord.TextInputBuilder()
                .setCustomId('id_number')
                .setLabel("اكتب رقم هوية الشخص الذي تريد كشف معلوماته")
                .setRequired(true)
                .setStyle("Short");

            modal.addComponents(new Discord.ActionRowBuilder().addComponents(idNumber));
            await interaction.showModal(modal);
        }

        if (interaction.customId === "mdtModel") {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            const idNumber = Number(interaction.fields.getTextInputValue('id_number'));

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": { $elemMatch: { "id.number": idNumber } }
            });

            if (!result) return interaction.reply({
                content: `:x: - لا يوجد هوية بهذا الرقم \`${idNumber}\``,
                flags: [64]
            });

            if (result.user === interaction.user.id) return interaction.reply({
                content: `**:x: - لا يمكنك الكشف عن هوية نفسك**`,
                flags: [64]
            });

            const userCharacter = result.characters.findIndex(cha => cha.id.number === idNumber);
            const db = result.characters[userCharacter];

            if (!data.joins.find(c => c.user === result.user)) return interaction.reply({
                content: `**:x: - لا يمكنك الكشف عن هوية هذا الشخص لأنه غير مسجل دخول**`,
                flags: [64]
            });

            const row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`addmdt_${result.user}_${userCharacter}`)
                    .setLabel("إضـافـة سـوابـق")
                    .setStyle("Secondary"),
                new Discord.ButtonBuilder()
                    .setCustomId(`removemdt_${result.user}_${userCharacter}`)
                    .setLabel("إزالـة سـوابـق")
                    .setStyle("Danger")
            );

            const embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "سـجـلات الـمـواطـنـيـن" })
                .setDescription(`**<:emoji_215:1366865818775851139> - رقم الشخصية | ${userCharacter + 1}

<:emoji_215:1366865818775851139> - الاسم الأول | ${db.id.first}

<:emoji_215:1366865818775851139> - الاسم الأخير | ${db.id.last}

<:emoji_215:1366865818775851139> - تاريخ الميلاد | ${db.id.date}

<:emoji_215:1366865818775851139> - الجنس | ${db.id.gender}

<:emoji_215:1366865818775851139> - مكان الميلاد | ${db.id.place}

<:emoji_215:1366865818775851139> - رقم الهوية | ${db.id.number}

<:emoji_214:1366865738094215198> - السوابق | \`${db.id.mdt?.join(" - ") || "لا يـوجـد"}\`**`);

            await interaction.reply({
                flags: [64],
                embeds: [embed],
                components: [row]
            });
        }

        // إضافة سابقة
        if (interaction.customId.startsWith("addmdt_")) {
            const data = interaction.customId.split("addmdt_")[1];
            const modal = new Discord.ModalBuilder()
                .setCustomId(`mdtInfo_${data}`)
                .setTitle('إضـافـة سـوابـق');

            const mdtInfo = new Discord.TextInputBuilder()
                .setCustomId('mdt')
                .setLabel("أكـتـب الـتـهـمـة الـتـي تـريـد إضـافـتـهـا")
                .setRequired(true)
                .setStyle("Short");

            modal.addComponents(new Discord.ActionRowBuilder().addComponents(mdtInfo));
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("mdtInfo_")) {
            const [, userId, character] = interaction.customId.split("_");
            const mdtInfo = interaction.fields.getTextInputValue('mdt');

            let db = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            if (!Array.isArray(db.characters[character].id.mdt)) {
                db.characters[character].id.mdt = [];
            }

            db.characters[character].id.mdt.push(mdtInfo);
            db.markModified(`characters.${character}.id.mdt`);
            await db.save();

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**✅ تـم إضـافـة الـسـابـقـة بـنـجـاح**`)],
                components: [],
                flags: [64]
            });

            // إرسال لوق
            const logChannel = interaction.guild.channels.cache.get("1398811608972529765");
            if (logChannel) {
                logChannel.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setTitle("<:South907:1369750926465699952> - تـم إضـافـة سـابـقـة")
                            .setDescription(`**<:emoji_222:1366866131754811475> - الـعـسـكـري :** ${interaction.user}\n**<:emoji_215:1366865818775851139> - الـمـواطـن :** <@${userId}>\n**<:emoji_214:1366865738094215198> - الـتـهـمـة :** \`${mdtInfo}\``)
                    ]
                });
            }
        }

        // إزالة سابقة
        if (interaction.customId.startsWith("removemdt_")) {
            const [, userId, character] = interaction.customId.split("_");

            let db = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            const mdtList = db.characters[character].id.mdt;
            if (!Array.isArray(mdtList) || mdtList.length === 0) {
                return interaction.reply({ content: `**:x: لا توجد سوابق لإزالتها .**`, ephemeral: true });
            }

            const menu = new Discord.StringSelectMenuBuilder()
                .setCustomId(`deletemdt_${userId}_${character}`)
                .setPlaceholder("أخـتـر الـسـابـقـة لإزالـتـهـا")
                .addOptions(mdtList.map((mdt, i) => ({
                    label: `سـابـقـة ${i + 1}`,
                    value: String(i),
                    description: mdt.slice(0, 80)
                })));

            const row = new Discord.ActionRowBuilder().addComponents(menu);
            await interaction.reply({ content: "**أخـتـر الـسـابـقـة الـتـي تـريـد إزالـتـهـا :**", components: [row], ephemeral: true });
        }

        // تنفيذ حذف السابقة
        if (interaction.customId.startsWith("deletemdt_")) {
            const [, userId, character] = interaction.customId.split("_");
            const noteIndex = Number(interaction.values[0]);

            const db = await userBase.findOne({ guild: interaction.guild.id, user: userId });
            const list = db.characters[character].id.mdt;
            if (!list || !list[noteIndex]) {
                return interaction.reply({ content: `:x: السابقة غير موجودة.`, ephemeral: true });
            }

            const removed = list.splice(noteIndex, 1)[0];
            db.markModified(`characters.${character}.id.mdt`);
            await db.save();

            await interaction.reply({
                content: `✅ تم إزالة السابقة: \`${removed}\``,
                ephemeral: true
            });

            // إرسال لوق
            const logChannel = interaction.guild.channels.cache.get("1398811608972529765");
            if (logChannel) {
                logChannel.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setTitle("<:South907:1369750926465699952> - تـم إزالـة سـابـقـة")
                            .setDescription(`**<:emoji_222:1366866131754811475> - الـعـسـكـري :** ${interaction.user}\n**<:emoji_215:1366865818775851139> - الـمـواطـن :** <@${userId}>\n**<:emoji_214:1366865738094215198> - الـسـابـقـة الـمـحـذوفـة :** \`${removed}\``)
                    ]
                });
            }
        }
    }
};
