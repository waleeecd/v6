const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase.js')
    , userBase = require('../../Database/userBase.js');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu() && !interaction.isModalSubmit()) return;

        if (interaction.customId === "phone_menu") {
            if (interaction.values[0] === "real_estate") {
                let db = await guildBase.findOne({ guild: interaction.guild.id })
                if (!db) {
                    db = new guildBase({ guild: interaction.guild.id })
                    await db.save();
                }

                let check = db.joins.find(c => c.user === interaction.user.id)
                if (!check) return interaction.reply({
                    content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الامر**`,
                    flags: [64]
                })

                let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
                if (!data) {
                    data = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                    await data.save();
                }

                data = data.characters[check.character]

                if (data.clamped) return interaction.reply({
                    content: `**<:emoji_285:1366866941947674794> - أنـت مـكـلـبـش لا يـمـكـنـك اسـتـخـدام الـهـاتـف**`,
                    flags: [64]
                })

                if (data.builds.length <= 0) return interaction.reply({
                    content: `**:x: | شخصيتك الحالية لا تمتلك عقارات**`,
                    flags: [64]
                })

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setImage("https://cdn.discordapp.com/attachments/1365464948356157512/1402863554578612316/456467567.png?ex=689575ff&is=6894247f&hm=753cac826dc8f588dbfd84516810875da6c437ebe3a2f9e0ec6125459e3bfb99&")
                    .setTitle("<:emoji_252:1366866609414869092> - South Side System .")
                    .setDescription(`**__<:emoji_289:1366866888012988476> - لـوحـة تـحـكـم الـمـنـازل__**`)

                let row = new Discord.ActionRowBuilder().addComponents(
                    new Discord.StringSelectMenuBuilder()
                        .setCustomId(`OwnBuilds_${interaction.user.id}`)
                        .setMaxValues(1)
                        .setPlaceholder("أخـتـر مـن الـمـنـازل الـخـاصـة بـك")
                        .addOptions(data.builds.map((data, i) => { return { emoji: "🏠", label: `${data.name}`, value: `${data.privateId}` } }))
                ) // منيو بالبيوت اللى مع الشخص

                interaction.message.edit({ components: interaction.message.components })

                await interaction.reply({
                    embeds: [embed],
                    components: [row],
                    flags: [64]
                })
            }
        }
    }
};
