const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "game_renew") {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.games_admin) return interaction.reply({
                content: `:x: | لا يمكنك تجديد الرحلة بسبب عدم تعيين مسؤولين الاقيام`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.games_admin)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة مسؤولين الاقيام داخل السيرفر`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has(data.games_admin)) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستخدام هذا الزر لانك غير مسؤول عن الاقيام`,
                flags: [64]
            })

            if (!data.game) return interaction.reply({
                content: `:x: | لا يمكنك تجديد الرحلة بسبب أن الاقيام مقفلة في الوقت الحالي`,
                flags: [64]
            })

            if (!data.game_channels) return interaction.reply({
                content: `:x: | لا يمكنك تجديد الرحلة بسبب عدم تعين رومات الاقيام`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`renewGame`)
                .setTitle('قـم بـتـعـبـئـة الـمـعـلـومـات');

            const hostId = new Discord.TextInputBuilder()
                .setCustomId('host_id')
                .setLabel("أيـدي الـهـوسـت")
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(hostId);

            modal.addComponents(row1);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("renewGame")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let ch = interaction.guild.channels.cache.get(data.game_channels.ads)
            if (!ch) return interaction.reply({
                content: `:x: | تعذر تجديد القيم بسبب عدم إيجاد روم تنبيهات الاقيام داخل هذا السيرفر`,
                flags: [64]
            })

            const hostId = interaction.fields.getTextInputValue('host_id')

            let embedd = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.imgur.com/CiuZFiO.png")
                .setDescription(`**<:emoji_211:1366863662563721347> - إشـعـار تـجـديـد

<:emoji_224:1366866183781089282> - يـوجـد تـجـديـد رحـلـة
الـرجـاء مـن الـجـمـيـع وضـع خـيـار ( Last Location ) و الـخـروج مـن الـرحـلـة 
و دخـول الـرحـلـة الـجـديـدة

<:South_ON_TOP:1366867024877322341> - أيـدي الـهـوسـت | ${hostId}

<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم الـتـوفـيـق**`)

            ch.send({
                embeds: [embedd],
                content: `|| @everyone ||`
            })

            interaction.reply({
                content: `:white_check_mark: | تم تجديد القيم بنجاح`,
                flags: [64]
            })

            // إرسال لوق في روم اللوق
            let logCh = interaction.guild.channels.cache.get("1388606536825438309");
            if (logCh) {
                let logEmbed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`♻️ تـم تـجـديـد الـرحـلـة`)
                    .setDescription(`**الإداري المسؤول:** ${interaction.user}\n**آيدي الهوست الجديد:** ${hostId}`)
                logCh.send({ embeds: [logEmbed] });
            }
        }
    }
};
