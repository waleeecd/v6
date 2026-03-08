const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { cars } = require('../../configs/cars.json')

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isStringSelectMenu()) return;

        if (interaction.customId.startsWith("cars_menu")) {
            let value = interaction.values[0] // السيارة اللى اختارها

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام المتجر`,
                flags: [64]
            })

            let userData = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            if(!userData) {
                userData = new userBase({ guild: interaction.guild.id, user: interaction.user.id })
                await userData.save();
            }

            userData = userData.characters[check.character]
            if(userData.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - انت مكلبش لايمكنك شراء سيارة**`
            })

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.ButtonBuilder()
                    .setCustomId(`carBuy_${value}`)
                    .setStyle("Success")
                    .setLabel("شـراء")
                    .setEmoji("<:emoji_43:1367128329462874153>")
            )

          const car = cars[value]; // معلومات المركبة اللي اختارها

          let embed = new Discord.EmbedBuilder()
          .setColor("#470283")
         .setImage(`${car.image}`)
         .setDescription(`  **<:SouthHS:1369757461065498675> - أسـم الـسـيـارة : ${car.name}

<:emoji_43:1367128329462874153> - سـعـر الـسـيـارة : ${car.price.toLocaleString("en-US")}

<:emoji_252:1366866546793779352> - هـل تـطـلـع جـبـال؟ : ${car.rode.trim() === "نـعـم" ? "نـعـم" : "لا"}**`);

     await interaction.message.edit({
     components: interaction.message.components,
      });

     await interaction.reply({
     embeds: [embed],
     flags: [64],
    components: [row],
     });
        }
    }
 };
