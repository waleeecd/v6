const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js')
    , userBase = require('../../Database/userBase.js')
    , { checkImageURL } = require("../../configs/functions.js")

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "phone_menu") {
            if (interaction.values[0] === "twitter") {
                let db = await guildBase.findOne({ guild: interaction.guild.id })
                if (!db) {
                    db = new guildBase({ guild: interaction.guild.id })
                    await db.save();
                }

                let check = db.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الامر`,
                    flags: [64]
                })

                let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                if (!data) {
                    data = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                    await data.save();
                }

                let character = data.characters[check.character];

                if (!character || !character.bag || !character.bag.find(i => i.name === "جوال")) {
                    return interaction.reply({
                        content: `:x: | عذرًا، لا يمكنك استخدام تويتر لأنك لا تمتلك **جوال** في حقيبتك.`,
                        flags: [64]
                    });
                }

                if (character.clamped) return interaction.reply({
                    content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك اسـتـخـدام الـهـاتـف**`,
                    flags: [64]
                })

                interaction.message.edit({ components: interaction.message.components })

                if (!character.twitter) {
                    let row = new Discord.ActionRowBuilder().addComponents(
                        new Discord.ButtonBuilder()
                            .setCustomId(`createTwitter_${check.character}`)
                            .setLabel("إنـشـاء حـسـاب")
                            .setStyle("Success")
                    )

                    await interaction.reply({
                        components: [row],
                        content: `**<:emoji_252:1366866546793779352> - يجب عليك إنشاء حساب تويتر لتتمكن من استخدامه**`,
                        flags: [64]
                    })
                } else {
                    const modal = new Discord.ModalBuilder()
                        .setCustomId(`postModal_${check.character}`)
                        .setTitle('إنـشـاء تـغـريـدة');

                    let row = new Discord.ActionRowBuilder().addComponents(
                        new Discord.TextInputBuilder()
                            .setCustomId(`postMessage`)
                            .setLabel(`رسـالـة الـتـغـريـدة`)
                            .setMaxLength(2000)
                            .setStyle("Paragraph")
                            .setRequired(true)
                    );

                    modal.addComponents(row)
                    await interaction.showModal(modal);
                }
            }
        }
        
        // اما يضغط على زرار إنشاء حساب تويتر
        if (interaction.customId.startsWith("createTwitter")) {
            const [, characterIndex] = interaction.customId.split("_") // رقم الشخصية في الداتا بيز

            const modal = new Discord.ModalBuilder()
                .setCustomId(`twitterModal_${characterIndex}`)
                .setTitle('إنـشـاء تـغـريـدة');

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.TextInputBuilder()
                    .setCustomId(`acountName`)
                    .setLabel(`الأسـم الـمـسـتـعـار الـذي تـريـد تـعـيـيـنـه`)
                    .setStyle("Short")
                    .setPlaceholder("مـثـل : حـسـام")
                    .setRequired(true)
            );

            modal.addComponents(row)
            await interaction.showModal(modal);
        }

        // استبيان إنشاء الحساب
        if (interaction.customId.startsWith("twitterModal")) {
            const [, characterIndex] = interaction.customId.split("_") // رقم الشخصية في الداتا بيز

            let acountName = interaction.fields.getTextInputValue('acountName') // اسم الاكونت

            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                {
                    $set: { [`characters.${characterIndex}.twitter`]: acountName } // إنشاء حساب تويتر
                }
            );

            await interaction.update({
                components: [],
                flags: [64],
                content: `**<:South907:1369750926465699952> - تـم إنـشـاء حـسـاب تـويـتـر بـنـجـاح**`
            })

            // رسالة اللوق
            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let channel = interaction.guild.channels.cache.get(db.twitterLog)
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1366866546793779352> - حـسـاب تـويـتـر تـم إنـشـاؤه

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139> - الأسـم الـمـسـتـعـار | ${acountName}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${Number(characterIndex) + 1}**`)]
            })
        }

        // استبيان إنشاء التغريدة
        if (interaction.customId.startsWith("postModal")) {
            const [, characterIndex] = interaction.customId.split("_") // رقم الشخصية في الداتا بيز

            let postMessage = interaction.fields.getTextInputValue('postMessage') // التغريدة

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db.twitterPosts) return interaction.reply({
                content: `:x: | فشل إنشاء التغريدة بسبب عدم تعيين روم التغريدات`,
                flags: [64]
            })

            if (!interaction.guild.channels.cache.get(db.twitterPosts)) return interaction.reply({
                content: `:x: | فشل إنشاء التغريدة بسبب عدم إيجاد روم التغريدات داخل السيرفر`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`Twiiterimage_add_${characterIndex}_${postMessage}`)
                    .setLabel("نـعـم")
                    .setStyle("Success"),

                new Discord.ButtonBuilder()
                    .setCustomId(`Twiiterimage_no_${characterIndex}_${postMessage}`)
                    .setLabel("لا")
                    .setStyle("Danger")
            )

            await interaction.reply({
                components: [row],
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`> **هـل تـريـد إضـافـة صـورة فـي الـتـغـريـدة ؟**`)],
                content: null
            })
        }

        // اما يختار نعم / لا لإضافة صورة في التغريدة
        if (interaction.customId.startsWith("Twiiterimage")) {
            const [, choice, characterIndex, postMessage] = interaction.customId.split("_");

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            if (choice === "add") { // لو اختار نعم يجي استبيان الصورة
                const modal = new Discord.ModalBuilder()
                    .setCustomId(`addImage_${characterIndex}_${postMessage}`)
                    .setTitle('إضـافـة صـورة');

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.TextInputBuilder()
                        .setCustomId(`imageURL`)
                        .setLabel(`أرفق رابط الصورة التي تريد إضافتها`)
                        .setStyle("Short")
                        .setPlaceholder("Ex: https://i.imgur.com/YvqbNOs.png")
                        .setRequired(true)
                );

                modal.addComponents(row)
                await interaction.showModal(modal);
            } else { // لو اختار لا يبعت التغريدة في الروم
                let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                data = data.characters[characterIndex]

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setThumbnail("https://i.imgur.com/YvqbNOs.png")
                    .setDescription(`** \` # - تـغـريـدة جــديـدة . \`

<:emoji_215:1366865818775851139> - الأسـم | ${data.twitter}

<:emoji_250:1366866402132099124> - الـتـغـريـدة | ${postMessage}


\`\`\` Twitter System . \`\`\`**`)

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId("likePost")
                        .setEmoji("<:Like:1375143592003113151>")
                        .setLabel("0")
                        .setStyle("Primary")
                )

                interaction.guild.channels.cache.get(db.twitterPosts)?.send({
    content: `||<@&1379247939163258910>||`,
    embeds: [embed],
    components: [row]
})

                await interaction.update({
                    content: `**<:South907:1369750926465699952> - تـم إنـشـاء الـتـغـريـدة بـنـجـاح**`,
                    components: [],
                    embeds: []
                })

                // رسالة اللوق
                let channel = interaction.guild.channels.cache.get(db.twitterLog)
                if (!channel) return;

                channel.send({
                    embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم إنـشـاء تـغـريـدة جـديـدة

<:emoji_215:1366865818775851139> - بـواسـطـة الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139> - الأسـم الـمـسـتـعـار | ${data.twitter}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${Number(characterIndex) + 1}**`)]
                })
            }
        }

        // استبيان الصورة
        if (interaction.customId.startsWith("addImage")) {
            const [, characterIndex, postMessage] = interaction.customId.split("_");

            const imageURL = interaction.fields.getTextInputValue('imageURL') // رابط الصورة

            let checkImage = await checkImageURL(imageURL)
            if (!checkImage) return interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**> :x: | رابط الصورة غير صحيح**`)],
                flags: [64],
                components: []
            })

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[characterIndex]

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setThumbnail("https://i.imgur.com/YvqbNOs.png")
                .setImage(imageURL)
                .setDescription(`** \` # - New Tweet . \`

<:emoji_215:1366865818775851139> - الأسـم | ${data.twitter}

<:emoji_250:1366866402132099124> - الـتـغـريـدة | \`\`\`${postMessage}\`\`\`

\`\`\` Twitter System . \`\`\` **`)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId("likePost")
                    .setEmoji("<:Like:1375143592003113151>")
                    .setLabel("0")
                    .setStyle("Primary")
            )

            interaction.guild.channels.cache.get(db.twitterPosts)?.send({ embeds: [embed], components: [row] }) // رسالة التغريدة

            await interaction.update({
                content: `**<:South907:1369750926465699952> - تـم إنـشـاء الـتـغـريـدة بـنـجـاح**`,
                components: [],
                embeds: []
            })

            // رسالة اللوق
            let channel = interaction.guild.channels.cache.get(db.twitterLog)
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم إنـشـاء تـغـريـدة جـديـدة

<:emoji_215:1366865818775851139> - بـواسـطـة الـعـضـو | ${interaction.user}

<:emoji_215:1366865818775851139> - الأسـم الـمـسـتـعـار | ${data.twitter}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${Number(characterIndex) + 1}**`)]
            })
        }

        // إضافة لايك للتغريدة
        if (interaction.customId.startsWith("likePost")) {
            let parts = interaction.message.embeds[0].footer;
            console.log(parts);
            
            let usersLiked = parts[1] ? parts[1].split(",") : [];

            if (usersLiked.includes(interaction.user.id)) return interaction.reply({
                content: "**❌ لقد قمت بالإعجاب بالفعل**",
                flags: [64]
            });

            usersLiked.push(interaction.user.id);

            let button = interaction.message.components[0].components.find(c => c.customId.startsWith("likePost"));

            let currentCount = parseInt(button.label) || 0;
            let newCount = currentCount + 1;

            let newRow = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`likePost**${usersLiked.join(",")}`)
                    .setEmoji("<:Like:1375143592003113151>")
                    .setLabel(newCount.toString())
                    .setStyle("Primary")
            );

            await interaction.update({ components: [newRow] });
        }
    }
};
