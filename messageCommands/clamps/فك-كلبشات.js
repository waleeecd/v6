const userBase = require('../../Database/userBase')
    , { logs, clambAdmin } = require('../../configs/info.json')

module.exports = {
    name: `فك-كلبشات`,
    run: async (client, message, args, Discord) => {
        const checkRole = clambAdmin.some(role => message.member.roles.cache.some(r => r.name === role || r.id === role));
        if (!checkRole) return;

        let user = message.mentions.users.first()
        if (!user) return message.reply({
            content: `:x: | يجب عليك ذكر الشخص الذي تريد فك كلبشته`
        })

        let character = args[1], only = ["1", "2", "3", "4"]
        if(!character || !only.includes(character)) return message.reply({
            content: `:x: | يجب عليك ذكر الشخصية الذي تريد فك كلبشتها 1 / 2 / 3 / 4`
        })

        let data = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if(!data) {
            data = new userBase({ guild: message.guild.id, user: user.id })
            await data.save();
        }
        
        data = data.characters[Number(character) - 1]

        if(!data.clamped) return message.reply({
            content: `:x: | لا يمكنك فك كلبشة ${user} ، لانه غير مكلبش`
        })

        await userBase.updateOne({ guild: message.guild.id, user: user.id },
            {
                $set: {
                    [`characters.${Number(character) - 1}.clamped`]: false,
                    [`characters.${Number(character) - 1}.clamp_before`]: false
                }
            }
        );

        await message.reply({
            content: `:white_check_mark: | تم فك الكلبشة ${user} بنجاح`
        })

        let log = message.guild.channels.cache.get(logs["clamb"])
        if (!log) return;

        log.send({
            embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`****<:OT_emoji_45:1367117681442160711> - تـم فـك كـلـبـشـة | ${user}

<:emoji_215:1366865818775851139> - مـن قـبـل | ${message.author}

    
<:emoji_215:1366865818775851139> - الـشـخـصـيـة || ${character}

\`\` South Side System . \`\` **`)]
        })
    }
};
