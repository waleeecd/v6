const Discord = require('discord.js'),
    guildBase = require("../../Database/guildBase"),
    userBase = require("../../Database/userBase");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("police_kick")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.police_high) return interaction.reply({
                content: `:x: | تعذر استخدام الامر بسبب عدم تعيين مسؤولين العساكر`,
                flags: [64]
            });

            if (!interaction.guild.roles.cache.get(data.police_high)) return interaction.reply({
                content: `:x: | تعذر استخدام الامر بسبب عدم إيجاد رتبة مسؤولين العساكر داخل السيرفر`,
                flags: [64]
            });

            if (!interaction.member.roles.cache.has(data.police_high)) return interaction.reply({
                content: `:x: | هذا الزر لمسؤولين العساكر فقط`,
                flags: [64]
            });

            let check = data.policejoins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الزر`,
                flags: [64]
            });

            let modal = new Discord.ModalBuilder()
                .setCustomId(`kickPoliceModal`)
                .setTitle('فـصـل عـسـكـري');

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('code_number')
                .setLabel("مـاهـو الـكـود الـعـسـكـري لـلـشـخـص")
                .setStyle("Short");

            const reason = new Discord.TextInputBuilder()
                .setCustomId('reason')
                .setLabel("سـبـب الـفـصـل")
                .setStyle("Short");

            const row = new Discord.ActionRowBuilder().addComponents(playerID);
            const row2 = new Discord.ActionRowBuilder().addComponents(reason);

            modal.addComponents(row, row2);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("kickPoliceModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id });

            const codeNumber = Number(interaction.fields.getTextInputValue('code_number'));
            const reason = interaction.fields.getTextInputValue('reason');

            const result = await userBase.findOne({
                guild: interaction.guild.id,
                "characters": {
                    $elemMatch: {
                        "id.police_data.code": codeNumber
                    }
                }
            });

            if (!result) return interaction.reply({
                content: `**:x: - لا يوجد عسكري بهذا الرقم \`${codeNumber}\` ، تأكد من رقم العسكري وحاول مرة آخرى**`,
                flags: [64]
            });

            if (result.user === interaction.user.id) return interaction.reply({
                content: `**:x: - لا يمكنك كتابة رقمك**`,
                flags: [64]
            });

            let characterIndex = result.characters.findIndex(cha => cha && cha.id.police_data?.code === codeNumber);
            let db = await userBase.findOne({ guild: interaction.guild.id, user: result.user });

            const newData = db.characters[characterIndex];
            newData.id.job = "Citizen";
            newData.id.police_data = {};

            db.characters[characterIndex] = newData;
            await db.save();

            await interaction.reply({
                flags: [64],
                components: [],
                content: null,
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: - تـم طـرد الـعـسـكـري <@${result.user}>**`)]
            });

            let ch = await interaction.guild.channels.cache.get(data.police_kick);
            if (!ch) return;

            ch.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setAuthor({ name: "الـنـظـام الـعـسـكـري" })
                        .setDescription(`**عـمـلـيـة طـرد عـسـكـري

الـعـسـكـري : <@${result.user}>

الـسـبـب : \`${reason}\`

الـمـسـؤول : ${interaction.user}**`)
                ]
            });
        }
    }
}
