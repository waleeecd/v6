const userBase = require('../../Database/userBase')
    , guildBase = require('../../Database/guildBase')
    , { logs } = require("../../configs/info.json")
    , { cars } = require("../../configs/cars.json")
    , Discord = require("discord.js")

module.exports = {
    name: `اضافة-سيارة`,
    run: async (client, message, args) => {
        let db = await guildBase.findOne({ guild: message.guild.id })
        if (!db) {
            db = new guildBase({ guild: message.guild.id })
            await db.save()
        }

        if (!db.inv_admin) return message.reply({
            content: `:x: | تعذر الاستخدام بسبب عدم تعيين مسؤولين الحقيبة`
        })

        if (!message.guild.roles.cache.get(db.inv_admin)) return message.reply({
            content: `:x: | لا أستطيع ايجاد رتبة المسؤولين داخل السيرفر`
        })

        if (!message.member.roles.cache.has(db.inv_admin)) return message.reply({
            content: `:x: | ليس لديك صلاحيات لاستخدام هذا الامر لانك غير مسؤول عن الحقيبة`
        })

        let user = message.mentions.users.first();
        if (!user) return message.reply({
            content: `:x: | يجب عليك منشن الشخص الذي تريد اضافة سيارة له`
        })

        let character = args[1], only = ["1", "2", "3", "4"]
        if (!character || !only.includes(character)) return message.reply({
            content: `:x: | يجب عليك تحديد الشخصية الذي تريد اضافة سيارة لها 1 / 2 / 3 / 4`
        })

        let car_name = message.content.split(" ").splice(3).join(" ")
        if (!car_name) return message.reply({
            content: `:x: | يجب عليك تحديد السيارة الذي تريد اضافته`
        })

        if (user.bot) return message.reply({
            content: `:x: | لا يمكنك اضافة سيارات للبوتات`
        })

        let car = cars.find(car => car.name.toLowerCase() == car_name.toLowerCase())
        if (!car) return message.reply({
            content: `:x: | لا يوجد سيارة بهذا الاسم لاضافته`
        })

        let data = await userBase.findOne({ guild: message.guild.id, user: user.id })
        if (!data) {
            data = new userBase({ guild: message.guild.id, user: user.id })
            await data.save()
        }

        data = data.characters[Number(character) - 1]

        if (!data) return message.reply({
            content: `:x: | هذا العضو لا يمتلك هذه الشخصية`
        })

        if (data.cars.length >= 25) return message.reply({
            content: `:x: | لا يمكنك اضافة سيارات للعضو ${user} لان سياراته ممتلئة`
        })

        if (data.builds.length <= 0) return message.reply({
            content: `:x: | لا يمكنك اضافة سيارات للعضو ${user} لانه لا يملك عقارات`
        })

        Object.assign(car, {
            carId: Date.now().toString(10) % 100000000
        }); // إضافة ايدي للسيارة

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("user_builds")
                .setMaxValues(1)
                .setPlaceholder("Choose build from user builds")
                .addOptions(data.builds.map(build => {
                    return { label: `${build.name}`, emoji: "🏠", value: `${build.privateId}` }
                }))
        )

        let msg = await message.reply({
            content: `**أختر عقار من عقارات العضو لاضافة السيارة داخله**`,
            components: [row]
        })

        const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.StringSelect, time: 15_000 });

        collector.on('collect', async interaction => {
            if (interaction.user.id != message.author.id) return;

            let choosen_build = interaction.values[0]

            let userBuild = data.builds.find(build => build.privateId == choosen_build)
            if (!userBuild) return interaction.update({
                components: [],
                content: `:x: | لا استطيع ايجاد هذا العقار داخل بيانات الشخص ، ربما تم بيعه او حذفه`
            })

            let carCheck = userBuild.cars.find(car => car.name.toLowerCase() == car_name.toLowerCase())
            if (carCheck) return interaction.update({
                components: [],
                content: `:x: | هذا العقار يمتلك هذه السيارة من قبل`
            })

            await userBase.bulkWrite([
                {
                    updateOne: {
                        filter: { guild: message.guild.id, user: user.id },
                        update: {
                            $push: { [`characters.${Number(character) - 1}.cars`]: car }, // هيضيف السيارة في سيارات الشخصية
                        }
                    }
                },
                {
                    updateOne: {
                        filter: { guild: message.guild.id, user: user.id, [`characters.${Number(character) - 1}.builds.privateId`]: Number(choosen_build) },
                        update: {
                            $push: { [`characters.${Number(character) - 1}.builds.$.cars`]: car }
                        }
                    }
                }
            ]);

            interaction.update({
                components: [],
                content: `:white_check_mark: | تم إضافة السيارة بنجاح`
            })

            // رسالة اللوق
            let log = message.guild.channels.cache.get(logs["inv"])
            if (!log) return;
            log.send({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_211:1366863662563721347> - تـم إضـافـة سـيـارة مـن قـبـل | ${message.author}

<:emoji_215:1366865818775851139> - الـعـضـو | ${user}

<:emoji_220:1366866029304873010> - الـسـيـارة | ${car.name}

South Side System .**`)]
            })
        });
    }
};
