const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("carBuy_")) {
            const value = interaction.customId.split("_")[1]

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            if (!data) {
                data = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                await data.save();
            }

            data = data.characters[check.character]

            if(data.builds.length <= 0) return interaction.reply({
                content: `**:x: | لا يمكنك شراء هذه السيارة لانك لا تملك أي كراج**`,
                flags: [64]
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                .setCustomId(`carBuildchoose_${value}`)
                .setPlaceholder("أخـتـر الـكـراج الـذي تـريـد وضـع الـسـيـارة فـيـه")
                .setMaxValues(1)
                .addOptions(
                    data.builds.map((build, i) => {
                        return { label: `${build.name}`, emoji: "🏠", value: `${build.privateId}` }
                    })
                )
            ) // منيو البيوت اللى مع الشخص اللى هيحط فيها السيارة

            interaction.update({
                components: [row],
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_289:1366866888012988476> - اخـتـر الـكـراج الـذي تـريـده**`)]
            })
        }
    }
};
