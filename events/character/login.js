const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { convertText } = require("../../configs/functions")
    , { maxJoins, baseUrl } = require("../../configs/info.json")
    , { createCanvas, loadImage } = require('canvas');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId === "character") {
            if (interaction.values[0] === "character_login") { // تسجيل الشخصية في الرحلة
                let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                if (!db) {
                    db = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                    await db.save();
                }

                let options = [
                    { label: `الشخصية الاولى`, value: `0`, emoji: "<:emoji_114:1352790698713284691>" },
                ];

                if (db.another_character) {
                    options.push({ label: `الشخصية الرابعة`, value: `3`, emoji: "<:emoji_114:1352790698713284691>" })
                }

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId("login_choose")
                        .setMaxValues(1)
                        .setPlaceholder("أخـتـر الـشـخـصـيـة الـذي تـريـد الـتـسـجـيـل بـهـا")
                        .addOptions(options)
                ) // منيو الشخصيات

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({ flags: [64], content: `**<a:south:1367506208466010112> - الـرجـاء الإنـتـظـار .**` }); // رسالة مؤقتة

                // صورة الشخصيات
                const canvas = createCanvas(1111, 625);
                const ctx = canvas.getContext('2d');

                if (!client.characterImage) {
                    client.characterImage = await loadImage('https://i.imgur.com/uCzDxFl.png');
                } // خلفية صورة الشخصيات
                ctx.drawImage(client.characterImage, 0, 0, canvas.width, canvas.height);

                const characters = db.characters
                const positions = [233, 390, 545, 708]; // اماكن اسماء الشخصيات على الصورة

                const boxDetails = await Promise.all(positions.map(async (x, i) => ({
                    x,
                    text: characters[i]?.id?.first ? await convertText(characters[i].id.first) : ""
                }))); // أسماء الشخصيات بالاماكن

                ctx.font = 'bold 15px Arial'; // لون الخط
                ctx.textAlign = 'left'; // بداية الخط
                ctx.textBaseline = 'middle'; // محاذاة الخط

                boxDetails.forEach((box, i) => {
                    const { x, text } = box;
                    const centerX = x + 100 / 2;
                    const centerY = 467 + 50 / 2;

                    i === 3 ? ctx.fillStyle = 'gold' : ctx.fillStyle = 'white'; // لو الشخصية الرابعة يكون اللون ذهبي
                    ctx.strokeStyle = 'black'; // لون الحواف
                    ctx.lineWidth = 3; // سمك الحواف
                    ctx.strokeText(text, centerX, centerY); // وضع الحواف على اسم الشخصية
                    ctx.fillText(text, centerX, centerY); // وضع اسم الشخصية
                });

                const buffer = canvas.toBuffer('image/jpeg', { quality: 0.8 });
                const attachment = new Discord.AttachmentBuilder(buffer, { name: 'id.png' });

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setAuthor({ name: "تـحـكـم الـشـخـصـيـات" })
                    .setImage("attachment://id.png")
                    .setDescription(`**<:emoji_215:1366865818775851139> - قـم بـأخـتـيـار الـشـخـصـيـة الـذي تـريـد الـتـسـجـيـل فـيـهـا . **`);

                await interaction.editReply({
                    files: [attachment],
                    flags: [64],
                    embeds: [embed],
                    components: [row],
                    content: null
                }).catch(() => 0) // تعديل الرد المؤقت بالرد النهائي بالصورة
            }
        }

        if (interaction.customId === "login_choose") { // اختيار الشخصية
            let characterIndex = parseInt(interaction.values[0]) // رقم الشخصية في الداتابيز

            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })

            const characters = db.characters

            if (!characters[characterIndex]?.id?.first) return interaction.reply({
                content: `**:x: - لا يمكنك التسجيل قبل انشاء شخصية**`,
                flags: [64]
            });

            if (!characters[characterIndex]?.id?.accepted) return interaction.reply({
                content: `**:x: - الشخصية التي قمت باختيارها قيد المراجعة في الوقت الحالي**`,
                flags: [64]
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_215:1366865818775851139> - First Name | ${characters[characterIndex].id.first}
                

            
<:emoji_215:1366865818775851139> - Last Name | ${characters[characterIndex].id.last}

<:emoji_215:1366865818775851139> - Birthday | ${characters[characterIndex].id.date}

<:emoji_215:1366865818775851139> - Brith Place | ${characters[characterIndex].id.place}

<:emoji_215:1366865818775851139> - Gender | ${characters[characterIndex].id.gender}

<:emoji_214:1366865738094215198> - ID Number | ${characters[characterIndex].id.number}**`)
                .setThumbnail(interaction.guild.iconURL())
                .setTimestamp();

            let embed2 = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**:x: | الأقـيـام مـغـلـقـة فـي الـوقـت الـحـالـي**`);

            if (!data.game) { // لو الاقيام مقفلة أو الرحلة مقفلة
                return interaction.reply({
                    embeds: [embed2, embed],
                    flags: [64]
                })
            } /*if(data.joins.length >= maxJoins) {
                return interaction.reply({
                    embeds: [embed2.setDescription(`**<:emoji_285:1366866941947674794> - لا يـمـكـنـك تـسـجـيـل الـدخـول لـلـقـيـم وصـل لـلـحـد الأقـصـى**`), embed],
                    flags: [64]
                })
            }*/ else {
                let check = data.joins.find(c => c.user === interaction.user.id)
                if (check) { // لو سجل قبل كدة
                    return interaction.reply({
                        embeds: [embed2.setDescription(`**:x: | انـت قـمـت بـتـسـجـيـل الـدخـول مـن قـبـل**`), embed],
                        flags: [64]
                    })
                }

                if (!data.game_channels) return interaction.reply({
                    content: `:x: | تعذر تسجيل دخولك بسبب عدم تعيين رومات الاقيام`,
                    flags: [64]
                })

                let ch = interaction.guild.channels.cache.get(data.game_channels.join)
                if (!ch) return interaction.reply({
                    content: `:x: | تعذر تسجيل دخولك بسبب عدم إيجاد روم التسجيلات`,
                    flags: [64]
                })

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`loginConfirm`)
                        .setLabel("تـسـجـيـل")
                        .setStyle("Success"),

                    new Discord.ButtonBuilder()
                        .setCustomId(`loginCancel`)
                        .setLabel("إلـغـاء")
                        .setStyle("Danger"),
                )
                let eCheck = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setAuthor({ name: "تـحـكـم الـشـخـصـيـات" })
                    .setDescription(`**هـل أنـت مـتـأكـد أنـك تـريـد تـسـجـيـل الـدخـول**`)

                let msg = await interaction.update({
                    files: [],
                    components: [row],
                    embeds: [eCheck],
                    fetchReply: true,
                    flags: [64]
                })

                const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.Button, time: 15000 });
                collector.on('collect', async (i) => {
                    if (i.user.id != interaction.user.id) return;
                    if (i.customId === "loginCancel") {
                        return i.update({
                            content: `**:white_check_mark: - تـم إلـغـاء عـمـلـيـة تـسـجـيـل الـدخـول**`,
                            flags: [64],
                            components: [],
                            embeds: []
                        })
                    } else {
                        let eembedd = new Discord.EmbedBuilder()
                            .setColor("#470283")
                            .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1370083238680334427/IMG_6124.png?ex=681e34f3&is=681ce373&hm=5c39a6e20342b73d7bd8db97be965e4852fd720e66e29b0c4bc3ace4e9214b90&")
                            .setDescription(`**<:emoji_215:1366865818775851139> - تـم تـسـجـيـل الـدخـول إلـى الـشـخـصـيـة | ${characterIndex + 1}

<:emoji_215:1366865818775851139> - الأسـم الأول | ${characters[characterIndex].id.first}

<:emoji_215:1366865818775851139> - الأسـم الأخـيـر | ${characters[characterIndex].id.last}**`)

                        ch.send({
                            embeds: [eembedd]
                        })

                        data.joins.push({ user: interaction.user.id, character: characterIndex }) // يضيفه في الاشخاص اللى سجلت في القيم أو الرحلة
                        await data.save();

                        // زر الجوال — يفتح على الشخصية المسجل دخول بها
                        let phoneRow = new Discord.ActionRowBuilder().addComponents(
                            new Discord.ButtonBuilder()
                                .setStyle(Discord.ButtonStyle.Link)
                                .setURL(`${baseUrl}/phone/${characterIndex + 1}`)
                                .setEmoji("📱")
                                .setLabel("افتح جوالك")
                        )

                        await i.update({
                            flags: [64],
                            components: [phoneRow],
                            files: [],
                            embeds: [embed2.setDescription(`**:white_check_mark: | تـم تـسـجـيـل دخـولـك بـنـجـاح**`), embed],
                        })

                        const channel = interaction.guild.channels.cache.get(data.status.channel) // روم حالة السيرفر
                        if (!channel) return;;

                        const fetchedMessage = await channel.messages.fetch(data.status.message); // رسالة حالة السيرفر
                        if (!fetchedMessage) return;

                        fetchedMessage.embeds[0].data.description = fetchedMessage.embeds[0].data.description.replace(/Game Joins \| \d+/i, `Game Joins | ${data.joins.length}`);
                        await fetchedMessage.edit({ embeds: fetchedMessage.embeds })
                    }
                });
            }
        }
    }
};
