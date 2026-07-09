const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { addPoint } = require("../../configs/functions")
    , { baseUrl } = require("../../configs/info.json");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("acceptId")) {

            // الرتبة الثابتة المسموح لها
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

            // تحقق موحد
            if (!hasFixedRole && !hasIdAdminRole && !hasSlashPerm) {
                return interaction.reply({
                    content: `:x: | لا تملك الصلاحية لاستخدام هذا الزر`,
                    flags: [64]
                });
            }

            if (!data.idd || !data.idd.admin) return interaction.reply({
                content: `:x: | تعذر قبول الهوية بسبب عدم تعيين مسؤولين الهويات`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.idd.admin)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`,
                flags: [64]
            })

            if (!data.idd.role) return interaction.reply({
                content: `:x: | تعذر قبول الهوية بسبب عدم تعيين رتبة الهويات`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.idd.role)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة الهويات داخل السيرفر`,
                flags: [64]
            })

            const userId = interaction.customId.split("_")[1]
            const characterIndex = parseInt(interaction.customId.split("_")[2])

            let db = await userBase.findOne({ guild: interaction.guild.id, user: userId })
            let characterData = db.characters[characterIndex]

            const row = Discord.ActionRowBuilder.from(interaction.message.components[0]);
            row.components.forEach(button => button.setDisabled(true));

            let id_number = Date.now().toString(10) % 1000000
            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.imgur.com/h5vgjGc.png")
                .setDescription(`**<:South907:1369750926465699952> - تـم قـبـول هـويـتـك 

<:emoji_215:1366865818775851139> - Character Number | ${characterIndex + 1}

<:emoji_215:1366865818775851139> - First Name | ${characterData.id.first}

<:emoji_215:1366865818775851139> - Last Name | ${characterData.id.last}

<:emoji_215:1366865818775851139> - Birthday | ${characterData.id.date}

<:emoji_215:1366865818775851139> - Gender | ${characterData.id.gender}

<:emoji_215:1366865818775851139> - Birth Place | ${characterData.id.place}

<:emoji_214:1366865738094215198> - ID Number | ${id_number}

<:emoji_215:1366865818775851139> - تـم إنـشـاء جـوالـك الـخـاص — افـتـحـه مـن الـزر تـحـت 📱**`);

            let row2 = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1365465133039489035")
                    .setEmoji("<:South_Side:1369372298959654924>")
                    .setLabel("play"),

                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1446604122240450710")
                    .setEmoji("<:South_Side:1369372298959654924>")
                    .setLabel("Rules"),

                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL(`${baseUrl}/phone/${characterIndex + 1}`)
                    .setEmoji("📱")
                    .setLabel(`هاتف الشخصية ${characterIndex + 1}`)
            )

            characterData.id.accepted = true
            characterData.id.number = id_number
            db.characters[characterIndex] = characterData
            await db.save();

            let member = interaction.guild.members.cache.get(userId)
            if (!member) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد هذا العضو داخل السيرفر`
            })

            member.send({ components: [row2], embeds: [embed] }).catch(() => 0)
            member.roles.add(data.idd.role).catch(() => 0)

            interaction.message.edit({ components: [row] })

            await interaction.reply({
                content: `**<:South907:1369750926465699952> | تـم قـبـول الـهـويـة و إضـافـة 1 نـقـطـة لـك **`,
                flags: [64]
            })

            addPoint(interaction.guild.id, interaction.user.id, "id", 1)

            if (!data.idd.log) return;
            let ch = interaction.guild.channels.cache.get(data.idd.log)
            if (!ch) return;

            ch.send({
                embeds: [new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:South907:1369750926465699952> - تـم قـبـول هـويـة | ${member}
<:emoji_215:1366865818775851139> - رقـم الـشـخـصـيـة | ${characterIndex + 1}

<:emoji_248:1366866328526520341> - الإداري الـمـسـؤول | ${interaction.user}
South Side System .**`)
                ]
            })
        }
    }
};
