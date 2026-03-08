const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const { itemName } = require('../../configs/functions');
const userBase = require("../../Database/userBase");

const wings = [
    "Airship"
]

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("paramedic_wing")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.paramedic_admin) return interaction.reply({
                content: `:x: | تعذر استخدام الامر بسبب عدم تعيين مسؤول المسعفين`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.paramedic_admin)) return interaction.reply({
                content: `:x: | تعذر استخدام الزر بسبب عدم إيجاد رتبة مسؤولين المسعفين داخل السيرفر`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has(data.paramedic_admin)) return interaction.reply({
                content: `:x: | هذا الزر لمسؤولين المسعفين فقط`,
                flags: [64]
            })

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في الرحلة حتى تتمكن من استخدام الزر`,
                flags: [64]
            })

            let modal = new Discord.ModalBuilder()
                .setCustomId(`wingModal`)
                .setTitle('Wing a paramedic man');

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('code_number')
                .setLabel("What is his paramedic code")
                .setPlaceholder("Ex: 123456")
                .setStyle("Short");

            const row = new Discord.ActionRowBuilder().addComponents(playerID);

            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("wingModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            const codeNumber = Number(interaction.fields.getTextInputValue('code_number'));

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.paramedic_data.code": codeNumber
                    }
                }
            });
            if (!result) return interaction.reply({
                content: `:x: - لا يوجد مسعف بهذا الرقم \`${codeNumber}\` ، تأكد من رقم المسعف وحاول مرة آخرى`,
                flags: [64]
            })

            if (result.user === interaction.user.id) return interaction.reply({
                content: `:x: - لا يمكنك كتابة رقمك`,
                flags: [64]
            })

            let characterIndex = result.characters.findIndex(cha => cha && cha.id.paramedic_data?.code === codeNumber)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`paramedicMenuWings_${result.user}_${characterIndex}`)
                    .addOptions(
                        wings.map(wing => {
                            return { label: `${itemName(wing)}`, value: `${wing}` }
                        })
                    )
                    .setMaxValues(1)
            )

            await interaction.reply({
                content: `**اختر الجناح الذي تريد تعينه للمسعف**`,
                components: [row],
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("paramedicMenuWings_")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            const [, user, character] = interaction.customId.split("_")

            let db = await userBase.findOne({ guild: interaction.guild.id, user: user })
            const newData = db.characters[character]

            newData.id.paramedic_data = { 
                ...newData.id.paramedic_data,
                wings: interaction.values[0]
            };

            db.characters[character] = newData
            await db.save();

            await interaction.update({
                flags: [64],
                components: [],
                content: null,
                embeds: [new Discord.EmbedBuilder().setColor("#660000").setDescription(`:white_check_mark: - تم تغير جناح <@${user}> للجناح \`${interaction.values[0]}\``)]
            })

            let ch = await interaction.guild.channels.cache.get(data.paramedic_log)
            if (!ch) return;

            ch.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#660000")
                        .setAuthor({ name: "Paramedic Managment" })
                        .setDescription(`**تعيين جناح جديد

المسعف : <@${user}>

الجناح : \`${interaction.values[0]}\`

المسؤول : ${interaction.user}**`)
                ]
            })
        }
    }
}