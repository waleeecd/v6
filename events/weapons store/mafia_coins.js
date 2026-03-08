const Discord = require('discord.js')

let weapons = require("../../configs/weapons.json")
weapons = Object.values(weapons).flat()

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("weaponStore_mafia")) {
            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId(`mafiaWeaponMenu`)
                    .setPlaceholder("أخـتـر الـسـلاح الـذي تـريـد شـراءه") // ← هذا السطر هو المفتاح
                    .addOptions(
                        weapons.map(weapon => {
                            return { label: `${weapon.name}`, value: `${weapon.name}`, description: `الـسـعـر: ${weapon.mafia} مـافـيـا كـويـنـز`, emoji: weapon.emoji }
                        })
                    )
                    .setMaxValues(1)
            )

            await interaction.reply({
                components: [row],
                flags: [64]
            })
        }

        if (interaction.customId.startsWith("mafiaWeaponMenu")) {
            let chosen_weapon = interaction.values[0]

            let weapon = weapons.find(i => i.name === chosen_weapon)

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage(weapon.image)
                .setDescription(`**<:emoji_252:1366866546793779352> - أسـم الـسـلاح | ${chosen_weapon}

<:emoji_43:1367128329462874153> - الـمـجـمـوع | ${weapon.mafia} Mafia coin/s

\`\`\` Mafia STORE . \`\`\` **`)

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`weaponConfirm**mafia**${weapon.name}`)
                    .setLabel("تـأكـيـد")
                    .setStyle("Success"),

                new Discord.ButtonBuilder()
                    .setCustomId("weaponCancel")
                    .setLabel("إلـغـاء")
                    .setStyle("Danger")
            )

            await interaction.update({
                components: [row],
                content: null,
                files: [],
                embeds: [embed],
                flags: [64]
            })
        }
    }
};
