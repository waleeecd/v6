const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , { roles, logs } = require("../../configs/info.json")
    , { addPoint } = require("../../configs/functions.js");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("ticketClaim")) {
            const [, value] = interaction.customId.split("*");

            if (!interaction.member.roles.cache.has(roles[value])) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستلام هذه التذاكر`,
                flags: [64]
            });

            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id });
                await db.save();
            }

            let alreadyClaimed = db.claimed.find(claim => claim.id === interaction.channel.id);

            if (alreadyClaimed) {
                if (alreadyClaimed.user !== interaction.user.id) {
                    return interaction.reply({
                        content: `:x: | تم استلام هذه التذكرة بالفعل من قبل <@${alreadyClaimed.user}>.`,
                        ephemeral: true
                    });
                }
            } else {
                await guildBase.updateOne(
                    { guild: interaction.guild.id },
                    { $push: { claimed: { id: interaction.channel.id, user: interaction.user.id } } }
                );
            }

            const [user] = interaction.channel.topic?.split(" | ");

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`ticketClose`)
                    .setStyle("Danger")
                    .setLabel("قـفـل الـتـذكـرة"),
                new Discord.ButtonBuilder()
                    .setCustomId(`ticketUnclaim*${value}`)
                    .setStyle("Secondary")
                    .setLabel("تـرك الـتـذكـرة")
            );

            interaction.message.edit({ components: [row] });

            let embed = new Discord.EmbedBuilder().setColor("#470283")
                .setDescription(`**  - South Side System .

<:emoji_215:1366865795644129321> - تـم إسـتـلام الـتـذكـرة بـنـجـاح مـن قـبـل | ${interaction.user}

كـيـف أقـدر أخـدمـك | <@${user}>**`);

            await interaction.reply({ embeds: [embed] });

            addPoint(interaction.guild.id, interaction.user.id, "take_ticket", 2);

            let ch = interaction.guild.channels.cache.get(logs["ticket"]);
            if (!ch) return;

            ch.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_252:1366866609414869092> - لـوق الـتـذاكـر

<:emoji_215:1366865818775851139> - الـعـضـو | <@${user}>

<:emoji_215:1366865795644129321> - الإداري الـمـسـتـلـم | ${interaction.user}

<:emoji_220:1366866029304873010> - أسـم الـتـذكـرة | ${interaction.channel.name}

<:emoji_252:1366866609414869092> - South Side System .**`)]
            });
        }
    }
};
    
