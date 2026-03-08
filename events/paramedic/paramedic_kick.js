const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("paramedic_kick")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id });
                await data.save();
            }

            if (!data.paramedic_admin) return interaction.reply({
                content: `:x: | تعذر استخدام الامر بسبب عدم تعيين مسؤول المسعفين`,
                flags: [64]
            });

            if (!interaction.guild.roles.cache.get(data.paramedic_admin)) return interaction.reply({
                content: `:x: | تعذر استخدام الزر بسبب عدم إيجاد رتبة مسؤولين المسعفين داخل السيرفر`,
                flags: [64]
            });

            if (!interaction.member.roles.cache.has(data.paramedic_admin)) return interaction.reply({
                content: `:x: | هذا الزر لمسؤولين المسعفين فقط`,
                flags: [64]
            });

            let check = data.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في الرحلة حتى تتمكن من استخدام الزر`,
                flags: [64]
            });

            let modal = new Discord.ModalBuilder()
                .setCustomId(`kickParamedicModal`)
                .setTitle('Kick a paramedic man');

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('code_number')
                .setLabel("What is his paramedic code")
                .setPlaceholder("Ex: 123456")
                .setStyle("Short");

            const reason = new Discord.TextInputBuilder()
                .setCustomId('reason')
                .setLabel("Why you want to kick him")
                .setStyle("Short");

            const row = new Discord.ActionRowBuilder().addComponents(playerID);
            const row2 = new Discord.ActionRowBuilder().addComponents(reason);

            modal.addComponents(row, row2);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("kickParamedicModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });

            const codeNumber = interaction.fields.getTextInputValue('code_number'); // لا تحوله إلى رقم
            const reason = interaction.fields.getTextInputValue('reason');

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
            });

            if (result.user === interaction.user.id) return interaction.reply({
                content: `:x: - لا يمكنك كتابة رقمك`,
                flags: [64]
            });

            let characterIndex = result.characters.findIndex(cha => cha && cha.id.paramedic_data?.code === codeNumber);
            let db = await userBase.findOne({ guild: interaction.guild.id, user: result.user });

            const newData = db.characters[characterIndex];
            newData.id.job = "citizen";
            newData.id.paramedic_data = {};

            db.characters[characterIndex] = newData;
            await db.save();

            await interaction.reply({
                flags: [64],
                components: [],
                content: null,
                embeds: [new Discord.EmbedBuilder().setColor("#660000").setDescription(`:white_check_mark: - تم طرد المسعف <@${result.user}>`)]
            });

            let ch = await interaction.guild.channels.cache.get(data.paramedic_kick);
            if (!ch) return;

            ch.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#660000")
                        .setAuthor({ name: "Paramedic Management" })
                        .setDescription(`**عملية طرد مسعف

المسعف : <@${result.user}>

السبب : \`${reason}\`

المسؤول : ${interaction.user}**`)
                ]
            });
        }
    }
}
