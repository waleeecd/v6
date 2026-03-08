const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { itemName } = require("../../configs/functions")
    , users = new Map()
    , emojis = require("../../configs/emojis.json");

module.exports = {
    users,
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("manufacturing_menu")) {
            let value = interaction.values[0] 
            if (value === "collecting") {
                let db = await guildBase.findOne({ guild: interaction.guild.id })
                if (!db) {
                    db = new guildBase({ guild: interaction.guild.id })
                    await db.save();
                }

                let check = db.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `**:x: | يجب تسجيل دخولك حتى تتمكن من استخدام التجميع**`,
                    flags: [64]
                })

                let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                if (!userData) {
                    userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                    await userData.save();
                }

                userData = userData.characters[check.character]
                if (userData.clamped) return interaction.reply({
                    flags: [64],
                    content: `**<:emoji_285:1366866941947674794> - أنـت مـكـبـلـش لا يـمـكـنـك الـتـجـمـيـع**`
                })

                if (userData.inv.length >= 25) return interaction.reply({
                    content: `**<:emoji_285:1366866941947674794> - لا يمكنك التجميع حقيبتك ممتلئة**`,
                    flags: [64]
                })

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId(`ores_menu`)
                        .setMaxValues(1)
                        .setPlaceholder("أخـتـر الـنـوع الـذي تـريـد تـجـمـيـعـه")
                        .addOptions([
                            { label: "الألـمـنـيـوم", value: "الالمنيوم", emoji: emojis["الالمنيوم"] },
                            { label: "بـارود", value: "بارود", emoji: emojis["بارود"] },
                            { label: "بـلاسـتـيـك", value: "بلاستيك", emoji: emojis["بلاستيك"] },
                            { label: "حـديـد", value: "حديد", emoji: emojis["حديد"] }
                        ])
                )

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394423286678425712/5.png?ex=6876c162&is=68756fe2&hm=77732ffed9482a7bcd7ab0cbef1a8687fffd6cfc5d7114ba9ccbba7ce92e3fc8&")
                    .setDescription(`**<:emoji_226:1366866268610625558> - طـاولـة الـتـجـمـيـع  .**`)

                interaction.message.edit({ components: interaction.message.components })
                await interaction.reply({
                    embeds: [embed],
                    flags: [64],
                    components: [row]
                })
            }
        }

        if (interaction.customId.startsWith("ores_menu")) {
            let value = interaction.values[0] 

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام التجميع**`,
                flags: [64]
            })

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            userData = userData.characters[check.character]

            if (userData.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك الـتـجـمـيـع**`
            })

            if (userData.inv.length >= 25) return interaction.reply({
                content: `**<:emoji_285:1366866941947674794> - لا يمكنك التجميع حقيبتك ممتلئة**`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`ocollectingStart_${value}`)
                    .setLabel("بـدء")
                    .setStyle("Success"),

                new Discord.ButtonBuilder()
                    .setCustomId(`ocollectingCancel`)
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            )

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_226:1366866268610625558> - لـبـدء الـتـجـمـيـع __${value}__ , أضـغـط (بـدء)**`)

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: [row]
            })
        }

        if (interaction.customId.startsWith("ocollectingStart")) {
            const [, value] = interaction.customId.split("_") 

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام التجميع**`,
                flags: [64]
            })

            if (users.has(interaction.user.id)) return interaction.update({
                content: `**:x: | لديك عملية تجميع بالفعل**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            users.set(interaction.user.id, true)

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_226:1366866313791672490> - الـرجـاء الإنـتـظـار حـتـى تـتـم عـمـلـيـة الـتـحـمـيـل .**`)
                .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394426904806822008/copy_4A530BF2-6B21-4C72-B93E-450BB68CED87.gif?ex=6876c4c1&is=68757341&hm=c344bd9dff657ff899cad04f608ae2028debee696e407d4bbb9c2fb38f870db0&")

            await interaction.update({
                embeds: [embed],
                flags: [64],
                components: []
            })

            let random = Math.floor(Math.random() * 5) + 1
            if (random > 5) random = 5

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.inv.length >= 25) return interaction.editReply({
                content: `**<:emoji_285:1366866941947674794> - لا يـمـكـنـك الـتـجـمـيـع حـقـيـبـتـك مـمـتـلـئـة**`,
                embeds: [],
                components: [],
                flags: [64]
            })

            let item = data.inv.find(i => i.item === value)
            if (!item) { 
                data.inv.push({ item: value, count: random })
            } else { 
                item.count += random
            }

            setTimeout(async function () {
                await userBase.updateOne({ guild: interaction.guild.id, user: interaction.user.id },
                    {
                        $set: {
                            [`characters.${check.character}`]: data
                        }
                    }
                );

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setCustomId(`ocollectingStart_${value}`)
                        .setLabel("تـجـمـيـع")
                        .setStyle("Success"),

                    new Discord.ButtonBuilder()
                        .setCustomId(`ocollectingCancel`)
                        .setLabel("إلـغـاء")
                        .setStyle("Danger")
                )

                users.delete(interaction.user.id)

                interaction.editReply({
                    flags: [64],
                    components: [row],
                    embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم الـتـجـمـيـع بـنـجـاح . 

 ${itemName(value)} | ${random}**`)]
                })

                if (!db.make_log) return;
                let log = interaction.guild.channels.cache.get(db.make_log)
                if (!log) return;

                log.send({
                    embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1366866609414869092> - لـوق الـتـجـمـيـع  

<:emoji_215:1366865818775851139> - الـشـخـص | ${interaction.user}

<:emoji_220:1366866029304873010> - الـعـنـصـر | ${itemName(value)}

<:emoji_252:1366866546793779352> - الـعـدد | ${random}

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

\`\` South Side System . \`\`**`)]
                })
            }, 6000)
        }

        if (interaction.customId === "ocollectingCancel") {
            interaction.update({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_285:1366866941947674794> - تـم إلـغـاء الـعـمـلـيـة بـنـجـاح .**`)],
                flags: [64],
                components: []
            })

            users.delete(interaction.user.id)
        }
    }
};