const Discord = require("discord.js")
const guildBase = require("../../Database/guildBase")

module.exports = {
    name: `استدعاء`,
    run: async (client, message, args) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.comes || !data.comes.admin) return message.reply({
            content: `:x: | تعذر الاستدعاء بسبب عدم تعيين مسؤولين الاستدعاءات`
        })

        if (!message.guild.roles.cache.get(data.comes.admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.comes.admin)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن الاستدعاءات`
        })

        if (!data.comes.channel) return message.reply({
            content: `:x: | تعذر الاستدعاء بسبب عدم تعيين روم الاستدعاءات`
        })

        if (!message.guild.channels.cache.get(data.comes.channel)) return message.reply({
            content: `:x: | لا أستطيع ايجاد روم الاستدعاءات داخل السيرفر`
        })

        if (data.comes.all.length <= 0) return message.reply({
            content: `:x: | تعذر الاستدعاء بسبب عدم تعيين أنواع الاستدعاءات`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `:x: | يجب عليك منشن الشخص الذي تريد استدعاءه`
        })

        if (user.bot || user.id === message.author.id) return message.reply({
            content: `:x: | لا يمكنك استدعاء ${user}`
        })

        let row = new Discord.ActionRowBuilder()
            .addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`types_comes`)
                    .setPlaceholder('حدد نوع الاستدعاء')
                    .setMaxValues(1)
                    .addOptions(data.comes.all.map(type => ({ label: `${type}`, value: `${type}` })))
            );

        let msg = await message.reply({ components: [row] })
        const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.StringSelectMenuBuilder, time: 20000 });
        collector.on('collect', async i => {
            if (i.user.id != message.author.id) return i.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الاختيار**`,
                ephemeral: true
            })

            if (i.customId.startsWith("types_comes")) {
                let value = i.values[0]

                let index = data.comes.all.findIndex(c => c.toLowerCase() == value.toLowerCase())
                if (index === -1) return msg.edit({ 
                    components: [],
                    content: `**:x: | لا أستطيع ايجاد هذا النوع من الاستدعاءات ، ربما تم حذفه**`
                })

                let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**<:emoji_252:1330260253966598275> - North side System .

<:emoji_215:1327583993910136917> - عـزيـزي الـعـضـو | ${user}


تـم اسـتـدعـائـك مـن قـبـل الأدارة لـمـخـالـفـتـك أحـد الأنـظـمـة 

<:emoji_224:1327585110132002898> - نـوع الـمـخـالـفـة | ${value}
يـرجـى الـضـغـط عـلـى الـزر فـي الأسـفـل لـنـقـلـك روم الأنـتـظـار


<:emoji_222:1327585070558482483> - مـلاحـظـة هـامـة |
يـجـب ارفـاق تـصـويـر مـدتـه 30 دقـيـقـة لـتـجـنـب الـمـخـالـفـة
يـجـب قـراءة قـوانـيـن الأسـسـتـدعـاء ( https://discord.com/channels/1309605678696108183/1336449746092556471 )

فـي حـال عـدم حـضـورك لـمـدة 15 دقـيـقـة سـيـتـم مـحـاسـبـتـك غـيـابـيـا

مـتـمـنـيـن لـك الـتـوفـيـق - <:emoji_249:1330260172278333500>**`)
                .setImage("https://cdn.discordapp.com/attachments/1316856892555001937/1336451565145428010/grabanner2.png?ex=67a3db03&is=67a28983&hm=35320986415fe7583780149b30a3274fe77673d1126b4f8aeaad7a10da774eed&")

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setStyle(Discord.ButtonStyle.Link)
                        .setURL("https://discord.com/channels/1309605678696108183/1309607218982817813")
                        .setEmoji("<:North_TOP:1327746296127160411>")
                        .setLabel("دخـول الـروم")
                )

                let row2 = new Discord.ActionRowBuilder().addComponents(
                    new Discord.ButtonBuilder()
                        .setStyle(Discord.ButtonStyle.Danger)
                        .setLabel("انـهـاء الأسـتـدعـاء")
                        .setCustomId(`endCome_${message.author.id}_${user.id}_${value}`)
                )

                user.send({
                    embeds: [embed],
                    components: [row]
                }).then(async () => {
                    i.deferUpdate();

                    await msg.edit({
                        embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**:white_check_mark: | تم إستدعاء العضو ${user} بنجاح**`)],
                        components: [row2]
                    })

                    let chch = message.guild.channels.cache.get(data.comes.channel)
                    if(chch) {
                        chch.send({
                            embeds: [embed]
                        })
                    }

                    let ch = message.guild.channels.cache.get(data.comes.log)
                    if(!ch) return;

                    let embed2 = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:emoji_215:1327583993910136917> - تـم اٍسـتـدعـاء الـعـضـو | ${user}

<:emoji_248:1330260128011653290> - مـن قـبـل الأداري | ${message.author}

<:emoji_252:1330260277781991528> - نـوع الأسـتـدعـاء | ${i.values[0]}**`)

                    ch.send({
                        embeds: [embed2]
                    })
                }).catch(() => {
                    return msg.edit({
                        content: `**:x: | لن اتمكن من استدعاء العضو ${user}**`,
                        components: []
                    })
                })
            }
        })
    }
};
