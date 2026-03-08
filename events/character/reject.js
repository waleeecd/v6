const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase'),
    { addPoint } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {

        // ========================
        // زر الرفض
        // ========================
        if (interaction.isButton()) {
            if (interaction.customId.startsWith("rejectId")) {

                // الرتبة الثابتة
                const allowedRole = "1365464119314088047";

                let data = await guildBase.findOne({ guild: interaction.guild.id })
                if (!data) {
                    data = new guildBase({ guild: interaction.guild.id })
                    await data.save();
                }

                const hasFixedRole = interaction.member.roles.cache.has(allowedRole);
                const hasIdAdminRole = data.idd?.admin && interaction.member.roles.cache.has(data.idd.admin);
                const hasSlashPerm =
                    interaction.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator) ||
                    interaction.member.permissions.has(Discord.PermissionsBitField.Flags.ManageGuild);

                if (!hasFixedRole && !hasIdAdminRole && !hasSlashPerm) {
                    return interaction.reply({
                        content: `:x: | لا تملك الصلاحية لاستخدام هذا الزر`,
                        flags: [64]
                    });
                }

                if (!data.idd || !data.idd.admin) return interaction.reply({
                    content: `:x: | تعذر رفض الهوية بسبب عدم تعيين مسؤولين الهويات`,
                    flags: [64]
                })

                if (!interaction.guild.roles.cache.get(data.idd.admin)) return interaction.reply({
                    content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`,
                    flags: [64]
                })

                const modal = new Discord.ModalBuilder()
                    .setCustomId(`rejectModal_${interaction.customId.split("_")[1]}_${interaction.customId.split("_")[2]}`)
                    .setTitle("سـبـب رفـض الـهـويـة");

                const reasonInput = new Discord.TextInputBuilder()
                    .setCustomId("reason")
                    .setLabel("مـا هـو سـبـب الـرفـض ؟")
                    .setStyle(Discord.TextInputStyle.Paragraph)
                    .setRequired(true);

                modal.addComponents(
                    new Discord.ActionRowBuilder().addComponents(reasonInput)
                );

                return interaction.showModal(modal);
            }
        }

        // ========================
        // استقبال المودال
        // ========================
        if (interaction.isModalSubmit() && interaction.customId.startsWith("rejectModal")) {

            const allowedRole = "1365464119314088047";

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            const hasFixedRole = interaction.member.roles.cache.has(allowedRole);
            const hasIdAdminRole = data.idd?.admin && interaction.member.roles.cache.has(data.idd.admin);
            const hasSlashPerm =
                interaction.member.permissions.has(Discord.PermissionsBitField.Flags.Administrator) ||
                interaction.member.permissions.has(Discord.PermissionsBitField.Flags.ManageGuild);

            if (!hasFixedRole && !hasIdAdminRole && !hasSlashPerm) {
                return interaction.reply({
                    content: `:x: | لا تملك الصلاحية لتنفيذ هذا الإجراء`,
                    flags: [64]
                });
            }

            const [, userId, characterIndex] = interaction.customId.split("_");

            let db = await userBase.findOne({ guild: interaction.guild.id, user: userId })

            const reason = interaction.fields.getTextInputValue("reason");

            const row = Discord.ActionRowBuilder.from(interaction.message.components[0]);
            row.components.forEach(button => button.setDisabled(true));

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.imgur.com/CiuZFiO.png")
                .setDescription(`**<:emoji_285:1366866941947674794> - تـم رفـض هـويـتـك

<:emoji_220:1366866029304873010> - سـبـب الـرفـض : \`${reason}\`

يـرجـى قـراءة الـقـوانـيـن بـشـكـل جـيـد و إعـادة الـتـقـديـم مـرة أخـرى**`);

            let row2 = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1464023315218694206")
                    .setEmoji("<:emoji_214:1366865738094215198>")
                    .setLabel("character Rules")
            )

            await db.set({
                [`characters.${characterIndex}`]: undefined
            }).save();

            let member = interaction.guild.members.cache.get(userId)
            if (member) {
                member.send({
                    components: [row2],
                    embeds: [embed]
                }).catch(() => { });
            }

            interaction.message.edit({
                components: [row]
            })

            await interaction.reply({
                content: `**:white_check_mark: | تـم رفـض الـهـويـة بـسـبـب: \`${reason}\` و إضـافـة 1 نـقـطـة لـك**`,
                flags: [64]
            })

            // ✅ إضافة نقطة عند رفض الهوية
            addPoint(interaction.guild.id, interaction.user.id, "id", 1)

            if (data.idd.log) {
                let ch = interaction.guild.channels.cache.get(data.idd.log)
                if (ch) {
                    ch.send({
                        embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`** <:emoji_285:1366866941947674794> - تـم رفـض هـويـة | ${member}

<:emoji_215:1366865818775851139> - رقـم الـشـخـصـيـة | ${parseInt(characterIndex) + 1}

<:emoji_248:1366866328526520341> - سـبـب الـرفـض | ${reason}

<:emoji_248:1366866328526520341> - الإداري الـمـسـؤول | ${interaction.user}

South Side System . **`)]
                    })
                }
            }
        }
    }
};
