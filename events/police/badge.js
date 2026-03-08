const Discord = require('discord.js');
const guildBase = require("../../Database/guildBase");
const userBase = require("../../Database/userBase");
module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu() && !interaction.isModalSubmit() && !interaction.isButton()) return;

        if (interaction.customId.startsWith("badge_police")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            let check = data.policejoins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك في المباشرين حتى تتمكن من استخدام الزر`,
                flags: [64]
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.id.job != "police") return interaction.reply({
                content: `:x: - شخصيتك الحالية ليست وظيفة عسكرية`,
                flags: [64]
            })

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "Police Sysyem" })
                .setDescription(`**<:emoji_222:1366866131754811475> - مـعـلـومـاتـك الـعـسـكـريـة . 

<:emoji_222:1366866131754811475> - اسـم الـعـسـكـري | \`${db.id.first} ${db.id.last}\`

<:emoji_222:1366866131754811475> - الـكـود الـعـسـكـري | \`${db.id.police_data.code}\`

<:emoji_222:1366866131754811475> - الـقـطـاع الـعـسـكـري | \`${db.id.police_data.sector ? db.id.police_data.sector : "None"}\`

<:emoji_222:1366866131754811475> - الـرتـبـة الـعـسـكـري | \`${db.id.police_data.rank ? db.id.police_data.rank : "None"}\`

<:emoji_222:1366866131754811475>  - الـونـقـات الـعـسـكـريـة | \`${db.id.police_data.wings ? db.id.police_data.wings : "None"}\`

<:emoji_222:1366866131754811475> - الـمـلاحـظـات الـعـسـكـريـة | \`${db.id.police_data.notes ? db.id.police_data.notes : "None"}\`

\`\` Police System . \`\` **`)

            await interaction.reply({
                components: [],
                embeds: [embed],
                content: null,
                flags: [64]
            })
        }
    }
}
