const Discord = require('discord.js')
    , userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { baseUrl } = require('../../configs/info.json');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;
        if (interaction.customId !== "open_phone") return;

        let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })

        // الشخصيات المعتمدة فقط
        const accepted = (db?.characters || [])
            .map((c, i) => ({ c, i }))
            .filter(x => x.c?.id?.first && x.c?.id?.accepted)

        if (!accepted.length) return interaction.reply({
            content: `**:x: | مـا عـنـدك هـويـة مـعـتـمـدة — سـوّ هـويـتـك أولاً وبـعـدهـا يـتـفـعّـل جـوالـك**`,
            flags: [64]
        })

        // الشخصية المسجل دخول بها حالياً (إن وجدت)
        let data = await guildBase.findOne({ guild: interaction.guild.id })
        let join = data?.joins?.find(c => c.user === interaction.user.id)

        let row = new Discord.ActionRowBuilder()
        accepted.slice(0, 4).forEach(x => {
            row.addComponents(
                new Discord.ButtonBuilder()
                    .setStyle(Discord.ButtonStyle.Link)
                    .setURL(`${baseUrl}/phone/${x.i + 1}`)
                    .setEmoji("📱")
                    .setLabel(`هاتف الشخصية ${x.i + 1}${join?.character === x.i ? " ✅" : ""}`)
            )
        })

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("📱 جـوالـك جـاهـز")
            .setDescription(`**<:emoji_215:1366865818775851139> - اضـغـط عـلـى رابـط شـخـصـيـتـك وسـجّـل دخـول بـحـسـاب الـديـسـكـورد

<:emoji_215:1366865818775851139> - بـتـطـلـع لـك هـويـتـك، رصـيـدك، سـيـاراتـك، حـقـيـبـتـك وعـقـاراتـك

${join ? `<:emoji_214:1366865738094215198> - أنـت مـسـجـل دخـول حـالـيـاً بـالـشـخـصـيـة | ${join.character + 1} ✅` : `<:emoji_214:1366865738094215198> - أنـت غـيـر مـسـجـل دخـول فـي الـقـيـم حـالـيـاً`}**`)
            .setThumbnail(interaction.guild.iconURL())
            .setTimestamp();

        await interaction.reply({
            embeds: [embed],
            components: [row],
            flags: [64]
        })
    }
};
