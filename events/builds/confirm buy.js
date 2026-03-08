const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , { builds } = require('../../configs/builds.json')
    , userBase = require('../../Database/userBase')
    , { logs } = require("../../configs/info.json");

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("buildBuy_")) {
            const value = interaction.customId.split("_")[1], // البيت المختار
                build = builds[value];

            Object.assign(build, {
                cars: [],
                safe: [],
                privateId: Date.now().toString(10) % 100000000
            });

            let db = await guildBase.findOne({ guild: interaction.guild.id });
            let check = db.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام هذا الزر**`,
                flags: [64]
            });

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            const userChar = data.characters[check.character];

            let house_check = userChar.builds.find(c => c.name.toLowerCase() == build.name.toLowerCase());
            if (house_check) return interaction.update({
                content: `**:x: | لقد قمت بشراء هذا المنزل من قبل**`,
                flags: [64],
                components: [],
                embeds: []
            });

            if (userChar.cash < build.price) return interaction.reply({
                content: `**:x: | رصيدك الكاش أقل من سعر العقار**`,
                flags: [64]
            });

            await userBase.bulkWrite([
                {
                    updateOne: {
                        filter: { guild: interaction.guild.id, user: interaction.user.id },
                        update: {
                            $push: {
                                [`characters.${check.character}.builds`]: build
                            },
                            $inc: {
                                [`characters.${check.character}.cash`]: -Number(build.price)
                            }
                        }
                    }
                },
                {
                    updateOne: {
                        filter: {
                            guild: interaction.guild.id,
                            "characters": {
                                $elemMatch: {
                                    "id.number": "فارغ"
                                }
                            }
                        },
                        update: {
                            $inc: {
                                "characters.$.bank": Number(build.price)
                            }
                        }
                    }
                }
            ]);

            interaction.update({
                components: [],
                flags: [64],
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:South907:1369750926465699952> - تـم شـراء الـمـنـزل بـنـجـاح**`)
                ]
            });

            let channel = interaction.guild.channels.cache.get(logs["inv"]);
            if (!channel) return;

            channel.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("#470283")
                        .setDescription(`**<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

<:emoji_215:1366865818775851139> - الـعـضـو | ${interaction.user}

<:emoji_289:1366866888012988476> - الـبـيـت | ${build.name}

<:emoji_43:1367128329462874153> - بـسـعـر | ${build.price}

South Side System .**`)
                ]
            });
        }
    }
};
