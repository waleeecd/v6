const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId.startsWith("tshherStart")) {
            const [, owner] = interaction.customId.split("_")
            if (interaction.user.id != owner) return;

            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.tshher_channel) return interaction.reply({
                content: `:x: | تعذر التشهير  بسبب عدم تعيين روم التشهيرات`,
                flags: [64]
            })

            if (!interaction.guild.channels.cache.get(data.tshher_channel)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد روم التشهير داخل السيرفر`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId('tshherModal')
                .setTitle('قـم بـتـعـبـئـة الـمـعـلـومـات');

            const fields = [
                { id: 'ps_id', label: 'أكـتـب أيـدي الـشـخـص سـونـي' },
                { id: 'discord_id', label: 'أكـتـب أيـدي الـشـخـص دسـكـورد' },
                { id: 'discord_username', label: 'أكـتـب يـوزر الـشـخـص دسـكـورد' },
                { id: 'reason', label: 'أكـتـب سـبـب الـتـشـهـيـر' }
            ];

            const components = fields.map(field =>
                new Discord.ActionRowBuilder().addComponents(
                    new Discord.TextInputBuilder()
                        .setCustomId(field.id)
                        .setLabel(field.label)
                        .setStyle("Short")
                )
            );

            modal.addComponents(...components);
            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("tshherModal")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            const sonyId = interaction.fields.getTextInputValue('ps_id') // ايدي البلاستيشن
                , discordId = interaction.fields.getTextInputValue('discord_id') // ايدي الديسكورد
                , discordUsername = interaction.fields.getTextInputValue('discord_username') // اسم حساب الديسكورد
                , reason = interaction.fields.getTextInputValue('reason'); // سبب التشهير

            let msg = await interaction.update({
                content: null,
                components: [],
                embeds: [Discord.EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`> **لديك دقيقتين حتى ترفق صور للدلائل التي تؤيد كلامك**`)]
            })

            const filter = m => m.author.id === interaction.user.id;
            const collector = interaction.channel.createMessageCollector({ filter: filter, time: 120000 });

            collector.on('collect', async message => {
                let image = message.attachments.first()
                if (!image) {
                    msg.edit({
                        embeds: [Discord.EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`> **:x: | يجب إرفاق صورة**`)]
                    })

                    return collector.stop("ee");
                }

                if (!image.contentType.startsWith("image")) {
                    msg.edit({
                        embeds: [Discord.EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`> **:x: | يجب إرفاق صور فقط**`)]
                    })

                    return collector.stop("ee");
                }

                let channel = interaction.guild.channels.cache.get(data.tshher_channel)
                if (!channel) {
                    msg.edit({
                        embeds: [Discord.EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`> **:x: | تعذر إيجاد روم التشهيرات داخل هذا السيرفر**`)]
                    })

                    return collector.stop("ee");
                }

                channel.send({
                    content: `|| @everyone ||`,
                    embeds: [new Discord.EmbedBuilder().setThumbnail(interaction.guild.iconURL()).setColor("#470283").setImage(image.url).setDescription(`\`\`أيـدي الـسـونـي : ${sonyId}
أيـدي الـدسـكـورد : ${discordId}
يـوزر الـدسـكـورد : ${discordUsername}
الـسـبـب : ${reason}

# - South Side System .\`\` `)]
                }).then(() => {
                    channel.send({
                        files: ["https://i.imgur.com/hj0oVeE.png"]
                    }).then(() => {
                        channel.send({
                            files: ["https://i.imgur.com/hj0oVeE.png"]
                        })
                    })
                })

                await msg.edit({
                    embeds: [Discord.EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`> **:white_check_mark: | تم نشر التشهير بنجاح**`)]
                })

                return collector.stop("ee");
            });

            collector.on('end', (collected, reason) => {
                if (reason === "ee") return;

                return msg.edit({
                    embeds: [Discord.EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`> **:x: | فشلت عملية التشهير ، حاول في وقت لاحق**`)]
                })
            });
        }
    }
};
