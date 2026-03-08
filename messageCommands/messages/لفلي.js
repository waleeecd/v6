const userBase = require('../../Database/userBase')
const guildBase = require('../../Database/guildBase')

const ALLOWED_CHANNEL = "1461028420593914151"; 

const robberyTypes = {
    grocery: { name: "بـقـالـة", requiredXP: 0 },
    atm: { name: "صـراف", requiredXP: 200 },
    house: { name: "بـيـت", requiredXP: 400 },
    clothing_store: { name: "مـحـل مـلابـس", requiredXP: 500 },
    weapon_store: { name: "مـحـل أسـلـحـة", requiredXP: 800 },
    bleto_bank: { name: "بـنـك بـلـيـتـو", requiredXP: 1500 },
    sandy_bank: { name: "بـنـك سـانـدي", requiredXP: 1500 },
    central_bank: { name: "بـنـك مـركـزي", requiredXP: 2000 }
};

module.exports = {
    name: `لفلي`,
    run: async (client, message, args, Discord) => {
        if (ALLOWED_CHANNEL && message.channel.id !== ALLOWED_CHANNEL) {
            return message.reply({ content: `**هذا الأمر يعمل فقط في <#${ALLOWED_CHANNEL}>**` }).then(msg => setTimeout(() => msg.delete().catch(()=>{}), 5000));
        }

        let guildData = await guildBase.findOne({ guild: message.guild.id })
        if (!guildData) {
            guildData = new guildBase({ guild: message.guild.id })
            await guildData.save();
        }

        const check = guildData.joins.find(u => u.user === message.author.id);
        if (!check) {
            return message.reply({
                embeds: [new Discord.EmbedBuilder().setColor("#ff0000").setDescription(`**يـجـب عـلـيـك تـسـجـيـل الـدخـول بـشـخـصـيـة أولاً!**`)]
            });
        }

        let userData = await userBase.findOne({ guild: message.guild.id, user: message.author.id })
        if (!userData) {
            userData = new userBase({ guild: message.guild.id, user: message.author.id })
            await userData.save();
        }

        const currentCharacter = userData.characters[check.character];
        const playerXP = currentCharacter.robberyXP || 0;

        let robberyList = '';
        for (const [key, robbery] of Object.entries(robberyTypes)) {
            const isUnlocked = playerXP >= robbery.requiredXP;
            const status = isUnlocked ? '<a:90:1367113171801870420>' : '<a:91:1367113204391608421>';
            robberyList += `${status} **${robbery.name}** - ${robbery.requiredXP} XP\n`;
        }

        let embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle(`لـفـل الـسـرقـات`)
            .setThumbnail(message.author.avatarURL({ dynamic: true }))
            .setTimestamp()
            .setFooter({ text: message.author.username, iconURL: message.author.avatarURL({ dynamic: true }) })
            .setDescription(`**XP الـحـالـي:** \`${playerXP}\`\n\n**الـسـرقـات:**\n${robberyList}`)

        await message.reply({
            embeds: [embed]
        })
    }
};
