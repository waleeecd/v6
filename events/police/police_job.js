const Discord = require('discord.js'),
    guildBase = require("../../Database/guildBase"),
    userBase = require("../../Database/userBase");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        // زر التوظيف
        if (interaction.customId.startsWith("police_job")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            // الشرط: لازم يكون عنده واحدة من الرتب (police_high أو 1365464372406910988)
            if (
                !interaction.member.roles.cache.has(data.police_high) &&
                !interaction.member.roles.cache.has("1365464372406910988")
            ) {
                return interaction.reply({
                    content: `:x: | ليس لديك صلاحية استخدام هذا الزر`,
                    flags: [64]
                })
            }

            // فتح المودال مباشرة بدون شرط دخول/خروج
            let modal = new Discord.ModalBuilder()
                .setCustomId(`policeModal`)
                .setTitle('الـتـوظـيـف الـعـسـكـري');

            const playerID = new Discord.TextInputBuilder()
                .setCustomId('player_id')
                .setLabel("أكـتـب رقـم هـويـة الـشـخـص")
                .setStyle("Short");

            const row = new Discord.ActionRowBuilder().addComponents(playerID);

            modal.addComponents(row);

            await interaction.showModal(modal);
        }

        // إدخال رقم الهوية
        if (interaction.customId.startsWith("policeModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data.police_admin || !interaction.guild.roles.cache.get(data.police_admin)) return interaction.reply({
                content: `:x: - فشل التوظيف بسبب عدم تعيين رول العساكر`,
                flags: [64]
            })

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

            if (data.police_roles.length <= 0) return interaction.reply({
                content: `:x: - لم يتم اكتمال التوظيف بسبب عدم تعيين شارات العساكر`,
                flags: [64]
            })

            let characterIndex = result.characters.findIndex(cha => cha && cha.id.number === idNumber)

            if (result.characters[characterIndex].id.job === "police") return interaction.reply({
                content: `:x: - لا يمكنك توظيفه لانه عسكري بالفعل`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`policeMenuAdd_${result.user}_${characterIndex}`)
                    .addOptions(
                        data.police_roles.map(role => {
                            return { label: `${role}`, value: `${role}` }
                        })
                    )
                    .setMaxValues(1)
            )

            await interaction.reply({
                content: `**أخـتـر الـرتـبـة الـذي تـريـد اضـافـاتـهـا لـلـعـسـكـري**`,
                components: [row],
                flags: [64]
            })
        }

        // التوظيف الفعلي
        if (interaction.customId.startsWith("policeMenuAdd_")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            const [, user, character] = interaction.customId.split("_")

            let db = await userBase.findOne({ guild: interaction.guild.id, user: user })
            const newData = db.characters[character]

            newData.id.job = "police"
            newData.id.police_data = { rank: interaction.values[0], code: Date.now().toString(10) % 10000 }

            db.characters[character] = newData
            await db.save();

            // إضافة رول العسكري 1365464415335612499
            await interaction.guild.members.cache.get(user)?.roles.add("1365464415335612499").catch(() => 0)

            // إضافة رول admin (police_admin) إذا كان محدد
            await interaction.guild.members.cache.get(user)?.roles.add(data.police_admin).catch(() => 0)

            await interaction.update({
                flags: [64],
                components: [],
                content: null,
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: - تـم تـوظـيـف <@${user}> عـسـكـري بـرتـبـة \`${interaction.values[0]}\`**`)]
            })

            let ch = await interaction.guild.channels.cache.get(data.police_log)
            if (!ch) return;

            ch.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setAuthor({ name: "الـنـظـام الـعـسـكـري" })
                        .setDescription(`**عـمـلـيـة تـوظـيـف عـسـكـري جـديـدة

الـعـسـكـري : <@${user}>

الـرتـبـة : \`${interaction.values[0]}\`

الـمـسـؤول : ${interaction.user}**`)
                ]
            })
        }
    }
}
