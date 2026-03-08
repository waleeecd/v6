const userBase = require('../../Database/userBase')
const guildBase = require('../../Database/guildBase')

module.exports = {
    name: `نقاطي`,
    run: async (client, message, args, Discord) => {
        let data = await guildBase.findOne({ guild: message.guild.id })
        if (!data) {
            data = new guildBase({ guild: message.guild.id })
            await data.save();
        }

        if (!data.staff_role) return message.reply({
            content: `:x: | تعذر الكشف عن النقاط بسبب عدم تعيين رتبة الادارة`
        })

        if (!message.guild.roles.cache.get(data.staff_role)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`
        })

        if (!message.member.roles.cache.has(data.staff_role)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك لست اداري`
        })

        let user = await userBase.findOne({ guild: message.guild.id, user: message.author.id })
        if (!user) {
            user = new userBase({ guild: message.guild.id, user: message.author.id, points: {} })
            await user.save();
        }

        if (!user.points) user.points = {};

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setAuthor({ name: "كـشـف الـنـقـاط" })
            .setThumbnail(message.guild.iconURL())
            .setTimestamp()
            .setFooter({ text: message.author.username, iconURL: message.author.avatarURL({ dynamic: true }) })
            .setDescription(`**<:South_Side:1369372298959654924> - فـتـح رحـلـة | ${user.points.start_game || 0}
            
<:South_Side:1369372298959654924> - حـضـور رحـلـة  | ${user.points.join_game || 0}

<:South_Side:1369372298959654924> - قـبـول هـويـات  | ${user.points.id || 0}

<:South_Side:1369372298959654924> - طـلـب جـمـس  | ${user.points.gmc || 0}

<:South_Side:1369372298959654924> - إسـتـلام تـذكـرة  | ${user.points.take_ticket || 0}

<:South_Side:1369372298959654924> - الـتـفـعـيـل  | ${user.points.tf3el || 0}

<:South_Side:1369372298959654924> - الإسـتـلام شـكـوى  | ${user.points.take_report || 0}

<:South_Side:1369372298959654924> - الإضـافـة  | ${user.points.others || 0}

<:South_Side:1369372298959654924> - مـسـاعـدة رحـلـة | ${user.points.help_trip || 0}

<:South_Side:1369372298959654924> - الـتـوظـيـف الإداري | ${user.points.hire || 0}

<:South_Side:1369372298959654924> - الـمـجـمـوع الـكـلـي  | ${Object.values(user.points).reduce((acc, val) => acc + val, 0)}**`)

        await message.reply({
            embeds: [embed]
        })
    }
};

