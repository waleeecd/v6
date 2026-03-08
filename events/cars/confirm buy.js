const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    { cars } = require('../../configs/cars.json'),
    userBase = require('../../Database/userBase'),
    { logs } = require("../../configs/info.json");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("carBuyConfirm")) {
            const [, choosen_car, choosen_build] = interaction.customId.split("_")
            const car = cars[choosen_car]

            let db = await guildBase.findOne({ guild: interaction.guild.id })
            let check = db.joins.find(c => c.user === interaction.user.id)

            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            })

            Object.assign(car, {
                carId: Date.now().toString(10) % 100000000
            });

            await userBase.bulkWrite([
                // خصم المبلغ من كاش اللاعب وإضافة السيارة
                {
                    updateOne: {
                        filter: { guild: interaction.guild.id, user: interaction.user.id },
                        update: {
                            $push: { [`characters.${check.character}.cars`]: car },
                            $inc: { [`characters.${check.character}.cash`]: -Number(car.price) }
                        }
                    }
                },
                // إضافة السيارة في البناء
                {
                    updateOne: {
                        filter: {
                            guild: interaction.guild.id,
                            user: interaction.user.id,
                            [`characters.${check.character}.builds.privateId`]: Number(choosen_build)
                        },
                        update: {
                            $push: { [`characters.${check.character}.builds.$.cars`]: car }
                        }
                    }
                },
                // تحويل المبلغ إلى الآيبان البنكي رقم 477329
                {
                    updateOne: {
                        filter: {
                            guild: interaction.guild.id,
                            "characters.id.number": "فارغ"
                        },
                        update: {
                            $inc: { "characters.$[elem].bank": Number(car.price) }
                        },
                        arrayFilters: [{ "elem.id.number": "فارغ" }]
                    }
                }
            ]);

            await interaction.update({
                components: [],
                flags: [64],
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:South907:1369750926465699952> - تـم شـراء الـسـيـارة**`)]
            });

            // رسالة اللوق
            let channel = interaction.guild.channels.cache.get(logs["inv"])
            if (!channel) return;

            channel.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_220:1366866029304873010> - الـسـيـارة | ${car.name}

<:emoji_43:1367128329462874153> - الـسـعـر | ${car.price}

South Side System .**`)]
            });
        }
    }
};
