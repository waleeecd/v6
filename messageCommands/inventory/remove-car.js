const userBase = require('../../Database/userBase'),
      guildBase = require('../../Database/guildBase'),
      { logs } = require("../../configs/info.json"),
      { cars } = require("../../configs/cars.json"),
      { policeCars } = require("../../configs/policeCars.json"),
      Discord = require("discord.js");

module.exports = {
    name: `ازالة-سيارة`,
    run: async (client, message, args) => {
        let db = await guildBase.findOne({ guild: message.guild.id });
        if (!db) db = await new guildBase({ guild: message.guild.id }).save();

        if (!db.inv_admin || !message.guild.roles.cache.get(db.inv_admin) || !message.member.roles.cache.has(db.inv_admin))
            return message.reply({ content: `❌ | ليس لديك صلاحية أو لم يتم إعداد رتبة المسؤولين.` });

        let user = message.mentions.users.first();
        if (!user) return message.reply({ content: `❌ | منشن العضو الذي تريد إزالة السيارة منه.` });

        let character = args[1], only = ["1", "2", "3", "4"];
        if (!character || !only.includes(character)) return message.reply({ content: `❌ | حدد رقم الشخصية (1 / 2 / 3 / 4).` });

        let car_name = args.slice(2).join(" ");
        if (!car_name) return message.reply({ content: `❌ | حدد اسم السيارة المراد إزالتها.` });

        if (user.bot) return message.reply({ content: `❌ | لا يمكنك تعديل بيانات بوت.` });

        // البحث في المدني + الشرطة
        let allCars = [...cars, ...policeCars];
        let carData = allCars.find(car => car.name.toLowerCase() === car_name.toLowerCase());
        if (!carData) return message.reply({ content: `❌ | لا يوجد سيارة بهذا الاسم في المدني أو الشرطة.` });

        let data = await userBase.findOne({ guild: message.guild.id, user: user.id });
        if (!data) return message.reply({ content: `❌ | لا توجد بيانات لهذا المستخدم.` });

        let char = data.characters[Number(character) - 1];
        if (!char) return message.reply({ content: `❌ | هذا المستخدم لا يمتلك هذه الشخصية.` });

        if (char.cars.length === 0) return message.reply({ content: `❌ | لا توجد سيارات داخل هذه الشخصية.` });

        let hasCar = char.cars.find(c => c.name.toLowerCase() === car_name.toLowerCase());
        if (!hasCar) return message.reply({ content: `❌ | هذه الشخصية لا تملك السيارة المحددة.` });

        if (!char.builds || char.builds.length === 0) return message.reply({ content: `❌ | لا توجد عقارات لربط السيارة بها.` });

        let row = new Discord.ActionRowBuilder().addComponents(
            new Discord.StringSelectMenuBuilder()
                .setCustomId("remove_car_from_build")
                .setMaxValues(1)
                .setPlaceholder("اختر العقار الذي تريد إزالة السيارة منه")
                .addOptions(char.builds.map(build => ({
                    label: build.name,
                    value: `${build.privateId}`,
                    emoji: "🏠"
                })))
        );

        let msg = await message.reply({
            content: `**اختر العقار الذي تريد إزالة السيارة منه:**`,
            components: [row]
        });

        const collector = msg.createMessageComponentCollector({ componentType: Discord.ComponentType.StringSelect, time: 15000 });

        collector.on("collect", async interaction => {
            if (interaction.user.id !== message.author.id) return;

            let chosenId = interaction.values[0];
            let selectedBuild = char.builds.find(b => b.privateId == chosenId);

            if (!selectedBuild) {
                return interaction.update({
                    content: `❌ | لا يمكن العثور على العقار المحدد.`,
                    components: []
                });
            }

            selectedBuild.cars = selectedBuild.cars.filter(c => c.name.toLowerCase() !== car_name.toLowerCase());
            char.cars = char.cars.filter(c => c.name.toLowerCase() !== car_name.toLowerCase());

            await data.save();

            interaction.update({
                content: `✅ | تم إزالة السيارة **${carData.name}** من العضو والعقار بنجاح.`,
                components: []
            });

            let log = message.guild.channels.cache.get(logs["inv"]);
            if (log) {
                log.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("#ff0000")
                            .setDescription(`**🚗 - تم إزالة سيارة بواسطة: ${message.author}

👤 - العضو: ${user}
🚘 - السيارة: ${carData.name}

South Side System.**`)
                    ]
                });
            }
        });
    }
};
