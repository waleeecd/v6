const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , { roles, logs } = require("../../configs/info.json")
    , { addPoint } = require("../../configs/functions");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("ticketUnclaim")) {
            const [, value] = interaction.customId.split("*");
            const [user] = interaction.channel.topic?.split(" | ");

            if (!interaction.member.roles.cache.has(roles[value])) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستلام هذه التذاكر`,
                flags: [64]
            });

            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id });
                await db.save();
            }

            let index = db.claimed.findIndex(claim => claim.id === interaction.channel.id && claim.user === interaction.user.id);
            if (index === -1) {
                return interaction.reply({
                    content: `:x: | لا يمكنك ترك التذكرة لأنك لست المستلم.`,
                    ephemeral: true
                });
            }

            db.claimed.splice(index, 1);
            await db.save();

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`ticketClose`)
                    .setStyle("Danger")
                    .setLabel("قـفـل الـتـذكـرة"),
                new Discord.ButtonBuilder()
                    .setCustomId(`ticketClaim*${value}`)
                    .setStyle("Success")
                    .setLabel("اسـتـلام الـتـذكـرة")
            );

            interaction.message.edit({ components: [row] });

            let embed = new Discord.EmbedBuilder().setColor("#470283")
                .setDescription(`** - تـم تـرك إسـتـلام الـتـذكـرة مـن قـبـل | <@${interaction.user.id}>**`);

            await interaction.reply({ embeds: [embed] });

            addPoint(interaction.guild.id, interaction.user.id, "take_ticket", -2);

            let ch = interaction.guild.channels.cache.get(logs["ticket"]);
            if (!ch) return;

            ch.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1330260253966598275> - لـوق الـتـكـت
                
<:emoji_249:1330260172278333500> - الـعـضـو | <@${user}>

<:emoji_215:1366865795644129321> - الإداري الـمـسـؤول عـن تـرك الاسـتـلام | ${interaction.user}

<:emoji_220:1366866029304873010> - أسـم الـتـذكـرة | ${interaction.channel.name}

<:emoji_252:1330260253966598275> - South Side System .**`)]
            });
        }
    }
};
