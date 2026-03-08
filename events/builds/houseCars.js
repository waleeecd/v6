const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("houseCars")) {
            const [, choosen_build] = interaction.customId.split("_")

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            const build = data.builds.find(build => build.privateId == choosen_build) // بيانات البيت من داتا بيز الشخص
            if(!build) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `:x: | لا أستطيع إيجاد هذا العقار في بياناتك ربما تم بيعه أو حذفه`
            })

            if (build.cars.length <= 0) return interaction.reply({
                content: `:x: | هذا البيت لا يمتلك سيارات داخل الكراج`,
                flags: [64]
            })

            const allcars = [], cars = [...build.cars];

            while (cars.length) {
                allcars.push(cars.splice(0, 1));
            }

            function generateEmbed(page) {
                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage(`${allcars[page][0].image}`)
                    .setDescription(`**🏠 - الـمـنـزل : ${build.name}

<:SouthHS:1369757461065498675> - أسـم الـسـيـارة : ${allcars[page][0].name}

<:emoji_43:1367128329462874153> - سـعـر الـسـيـارة : ${allcars[page][0].price.toLocaleString("en-US")}

<:emoji_220:1366866029304873010>  — هـل تـطـلـع جـبـال
: ${allcars[page][0].rode ? "" : ""}**`)

                return embed;
            }

            var currentPage = 0;
            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId("الـسـابـق")
                    .setStyle("Secondary")
                    .setEmoji("<:south1:1375821640746926230>")
                    .setDisabled(currentPage == 0), // يتقفل لو في الصفحة الاولى

                new Discord.ButtonBuilder()
                    .setCustomId("الـتـالـي")
                    .setStyle("Secondary")
                    .setDisabled(data.cars.length <= 1) // يتقفل لو مفيش غير سيارة واحدة
                    .setEmoji("<:south2:1375821665543393320>")
            )

            let msg = await interaction.reply({
                embeds: [generateEmbed(currentPage)],
                components: [row],
                flags: [64],
                fetchReply: true
            })

            const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 999999 });
            collector.on('collect', async (inter) => {
                if (inter.customId === 'الـسـابـق') {
                    currentPage -= 1;

                    if (currentPage < 0) currentPage = allcars.length - 1;
                } else if (inter.customId === 'الـتـالـي') {
                    currentPage += 1;

                    if (currentPage === allcars.length) currentPage = 0;
                }

                row.components[0].setDisabled(currentPage === 0);
                row.components[1].setDisabled(currentPage === allcars.length - 1);

                await inter.update({
                    flags: [64],
                    embeds: [generateEmbed(currentPage)],
                    components: [row]
                });
            });
        }
    }
};
