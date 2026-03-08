const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("paramedic_job")) {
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
                .setCustomId(`paramedicModal`)
                .setTitle('Job a new player');

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('player_id')
                .setLabel("What is player id number")
                .setPlaceholder("Ex: 123456")
                .setStyle("Short");

            const row = new Discord.ActionRowBuilder().addComponents(playerID);

            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("paramedicModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });

            const idNumber = Number(interaction.fields.getTextInputValue('player_id'));

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.number": idNumber
                    }
                }
            });
            if (!result) return interaction.reply({
                content: `:x: - لا يوجد هوية بهذا الرقم \`${idNumber}\` ، تأكد من رقم الهوية وحاول مرة آخرى`,
                flags: [64]
            })

            if (result.user === interaction.user.id) return interaction.reply({
                content: `:x: - لا يمكنك كتابة رقم هويتك`,
                flags: [64]
            })

            if(data.paramedic_roles.length <= 0) return interaction.reply({
                content: `:x: - لم يتم اكتمال التوظيف بسبب عدم تعيين شارات المسعفين`,
                flags: [64]
            })

            let characterIndex = result.characters.findIndex(cha => cha && cha.id.number === idNumber)

            if(result.characters[characterIndex].id.job === "paramedic") return interaction.reply({
                content: `:x: - لا يمكنك توظيفه لانه مسعف بالفعل`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`paramedicMenuAdd_${result.user}_${characterIndex}`)
                    .addOptions(
                        data.paramedic_roles.map(role => {
                            return { label: `${role}`, value: `${role}` }
                        })
                    )
                    .setMaxValues(1)
            )

            await interaction.reply({
                content: `**اختر الشارة الذي تريد اضافاتها للمسعف**`,
                components: [row],
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("paramedicMenuAdd_")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            const [, user, character] = interaction.customId.split("_")

            let db = await userBase.findOne({ guild: interaction.guild.id, user: user })
            const newData = db.characters[character]

            newData.id.job = "paramedic"
            newData.id.paramedic_data = { rank: interaction.values[0], code: Date.now().toString(10) % 10000 }

            db.characters[character] = newData
            await db.save();

            await interaction.update({
                flags: [64],
                components: [],
                content: null,
                embeds: [new Discord.EmbedBuilder().setColor("#660000").setDescription(`:white_check_mark: - تم توظيف <@${user}> كمسعف رتبة \`${interaction.values[0]}\``)]
            })

            let ch = await interaction.guild.channels.cache.get(data.paramedic_log)
            if(!ch) return;

            ch.send({
                embeds: [
                    new Discord.EmbedBuilder()
                    .setColor("#660000")
                    .setAuthor({ name: "Paramedic Managment" })
                    .setDescription(`**عملية توظيف مسعف جديدة

المسعف : <@${user}>

الرتبة : \`${interaction.values[0]}\`

المسؤول : ${interaction.user}**`)
                ]
            })
        }
    }
}