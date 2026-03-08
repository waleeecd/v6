const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { magic_images } = require("../../configs/info.json");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("en3ash_magic")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك حتى تتمكن من استخدام الزر**`,
                flags: [64]
            })

            if (!data.magic_admin) return interaction.reply({
                content: `**:x: | خطأ بسبب عدم تعيين رتبة المسؤولين**`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.magic_admin)) return interaction.reply({
                content: `**:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر**`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has(data.magic_admin)) return interaction.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك لست مسؤول**`,
                flags: [64]
            })

            let random = Math.floor(Math.random() * magic_images.length)
            if (random > 1) random = 1

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(`${magic_images[random]}`)

            await interaction.reply({
                embeds: [embed],
                flags: [64]
            })

            setTimeout(function () {
                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`gen3ashhBuy_magic_2800`)
                        .setLabel("إنـعـاش")
                        .setStyle("Success"),

                    new Discord.ButtonBuilder()
                        .setCustomId(`gen3ashhCancel_magic_2800`)
                        .setLabel("إلـغـاء")
                        .setStyle("Danger")
                )

                interaction.editReply({
                    components: [row],
                    embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<a:south_Heal:1367831148893311018>  - الـسـاحـرة

<a:south_Heal:1367831148893311018> - تـكـلـفـة الإنـعـاش | 2800

\`\` South Side System \`\`**`)]
                })
            }, 7000)
        }

        if (interaction.customId.startsWith("gen3ashhBuy_magic")) {
            let amount = Number(interaction.customId.split("_")[2])

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك حتى تتمكن من استخدام الانعاش**`,
                flags: [64]
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.cash < amount) return interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - رصـيـدك الـكـاش أقـل مـن الـمـبـلـغ الـمـسـتـحـق دفـعـه**`)],
                components: []
            })

            db.cash -= amount
            await userBase.updateOne({ guild: interaction.guild.id, user: interaction.user.id },
                {
                    $set: {
                        [`characters.${check.character}`]: db
                    }
                }
            );

            await interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم إنـعـاشـك بـنـجـاح .**`)],
                files: [],
                components: []
            })

            if (!data.en3ashLog) return;
            let channel = interaction.guild.channels.cache.get(data.en3ashLog)
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<a:south_Heal:1367831148893311018> - تـم إنـعـاش سـاحـرة بـنـجـاح

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

<:emoji_43:1367128329462874153> - مـبـلـغ الإنـعـاش | ${amount}**`)]
            })
        }
    }
};
