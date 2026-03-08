const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js')
    , { startInterval } = require("./priority.js")
    , { addPoint } = require("../../configs/functions.js");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "game_start") {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.games_admin) return interaction.reply({
                content: `:x: | لا يمكنك بدأ الاقيام بسبب عدم تعيين مسؤولين الاقيام`,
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

            if (data.game) return interaction.reply({
                content: `:x: | الاقيام مفتوحة في الوقت الحالي بالفعل`,
                flags: [64]
            })

            if (!data.game_channels) return interaction.reply({
                content: `:x: | لا يمكنك بدأ القيم بسبب عدم تعين رومات الاقيام`
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`createGame`)
                .setTitle('قـم بـتـعـبـئـة الـمـعـلـومـات');

            const hostId = new Discord.TextInputBuilder()
                .setCustomId('host_id')
                .setLabel("ايـدي الـهـوسـت")
                .setStyle("Short");

            const hostHand = new Discord.TextInputBuilder()
                .setCustomId('host_hand')
                .setLabel("مـساعـد الـهـوسـت")
                .setStyle("Short");

            const Time = new Discord.TextInputBuilder()
                .setCustomId('time')
                .setLabel("وقـت الـرحـلـة")
                .setStyle("Short");

            const Warns = new Discord.TextInputBuilder()
                .setCustomId('warns')
                .setLabel("أيـدي الـجـمـس")
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(hostId);
            const row2 = new Discord.ActionRowBuilder().addComponents(hostHand);
            const row3 = new Discord.ActionRowBuilder().addComponents(Time);
            const row4 = new Discord.ActionRowBuilder().addComponents(Warns);

            modal.addComponents(row1, row2, row3, row4);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("createGame")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })

            let ch = interaction.guild.channels.cache.get(data.game_channels.start_game)
            if (!ch) return interaction.reply({
                content: `:x: | تعذر فتح القيم بسبب عدم إيجاد روم فتح الاقيام داخل هذا السيرفر`,
                flags: [64]
            })

            const hostId = interaction.fields.getTextInputValue('host_id'),
                hostHand = interaction.fields.getTextInputValue('host_hand'),
                Time = interaction.fields.getTextInputValue('time'),
                Warns = interaction.fields.getTextInputValue('warns');

            // ───── الرسالة الجديدة عند بدء القيم ─────
            const startMsgChannel = interaction.guild.channels.cache.get("1365464948356157512");
            if (startMsgChannel) {
                startMsgChannel.send(`**__<:emoji_224:1366866183781089282> - أعـزائـي أعـضـاء سـاوث سـايـد نـود اخـبـاركـم بـأن تـوجـد رحـلـة

<:SouthHS:1369757461065498675> - <#1365465133039489035> .
<:SouthHS:1369757461065498675> - <#1365465137984835584> .

<:emoji_211:1366863662563721347> - فـي حـال عـدم تـصـويـتـك ودخـلـت الـرحـلـة سـيـتـم طـردك مـن الـرحـلـة

<:South_Side:1369372298959654924> - نـتـمـنـى لـكـم أوقـات سـعـيـدة__** 
 @everyone`);
            }
            // ────────────────────────────────────────

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1365464972187926618")
                    .setEmoji("<:South_Side:1369372298959654924>")
                    .setLabel("قـوانـيـن الـسـيـرفـر"),

                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL("https://discord.com/channels/872243913279299584/1365465143009607813")
                    .setEmoji("<:South_Side:1369372298959654924>")
                    .setLabel("طـريـقـة دخـول الـقـيـم")
            )

            let embedd = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.postimg.cc/FzFxPTXF/IMG-6263.png")
                .setDescription(`**<:emoji_212:1366865701939183738> - إشـعـار فـتـح رحـلـة

<:South_ON_TOP:1366867024877322341> - ايـدي الـهـوسـت | ${hostId}

<:South_ON_TOP:1366867024877322341> - مـساعـد الـهـوسـت | ${hostHand}

<:emoji_220:1366865981632155649> - وقـت الـرحـلـة | ${Time}

<:emoji_248:1366866328526520341> - أيـدي الـجـمـس | ${Warns}

<:emoji_224:1366866183781089282> - الـرجـاء اتـبـاع الـتـعـلـيـمـات الـتـالـيـة :

- يـجـب قـراءة الـقـوانـيـن بـشـكـل جـيـد لـتـجنـب الـمـخـالـفـات .

- تـأكـد مـن ارسـال طـلـب صـداقـة لـلـهـوسـت .

- الـرجـاء الـضـغـط عـلـى الأيـمـوجـي بـالأسـفـل لـلـتـصـويـت

<:emoji_224:1366866183781089282> - الرجـاء الـضـغـط عـلـى الـزريـن فـي الأسـفـل لـنـقـلـك لـقـوانـيـن .**`)

            ch.send({
                embeds: [embedd],
                content: `|| @everyone ||`,
                components: [row]
            }).then(async msg => {
                await msg.react("<:South_Side:1369372298959654924>")
            })

            data.game = true
            data.gameStartAt = Date.now();
            await data.save();

            startInterval(interaction.guild);

            let eem = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:South_Side:1369372298959654924> - تـم فـتـح الـقـيـم و إضـافـة 5 نـقـاط إداريـة لـك**`);

            interaction.reply({
                embeds: [eem],
                flags: [64]
            })

            addPoint(interaction.guild.id, interaction.user.id, "start_game", 5)

            let logCh = interaction.guild.channels.cache.get("1388606536825438309");
            if (logCh) {
                let logEmbed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setTitle(`📢 تـم بـدء قـيـم جـديـد`)
                    .setDescription(`**الإداري المسؤول:** ${interaction.user}\n**مساعد الهوست:** ${hostHand}\n**وقت الرحلة:** ${Time}\n**الجمس:** ${Warns}`)
                logCh.send({ embeds: [logEmbed] });
            }
        }
    }
};
