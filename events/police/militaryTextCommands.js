const Discord = require('discord.js'),
    guildBase = require("../../Database/guildBase"),
    userBase = require("../../Database/userBase"),
    policeConfig = require('../../configs/policeCommands.json');

module.exports = {
    name: `messageCreate`,
    run: async (message, client) => {
        if (message.author.bot) return;
        if (!message.guild) return;

        const prefix = "-";
        if (!message.content.startsWith(prefix)) return;
        if (message.channel.id !== policeConfig.allowedChannelId) return;

        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const command = args.shift().toLowerCase();

        const militaryCommands = [
            "مخالفة-مواطن",
            "مصادرة-سلاح",
            "القبض-على-مجرم",
            "حالة-سرقه",
            "استلام-العمليات",
            "اخرى"
        ];
        if (!militaryCommands.includes(command)) return;

        try {
            let data = await guildBase.findOne({ guild: message.guild.id });
            if (!data) {
                data = new guildBase({ guild: message.guild.id });
                await data.save();
            }

            let check = data.policejoins.find(c => c.user === message.author.id);
            if (!check) return message.reply(policeConfig.errorMessages.notLoggedIn);

            let db = await userBase.findOne({ guild: message.guild.id, user: message.author.id });
            if (!db) return message.reply("❌ | لم يتم العثور على بيانات المستخدم");

            const character = db.characters[check.character];

            if (character.id.job != "police") return message.reply(policeConfig.errorMessages.notPolice);

            if (!character.police_points || !Array.isArray(character.police_points)) {
                character.police_points = [
                    { name: "login", value: 0 },
                    { name: "citizen_violation", value: 0 },
                    { name: "weapon_confiscation", value: 0 },
                    { name: "arrest_criminal", value: 0 },
                    { name: "theft_case", value: 0 },
                    { name: "taking_operations", value: 0 },
                    { name: "others", value: 0 }
                ];
            }
            
            const requiredTypes = ["login", "citizen_violation", "weapon_confiscation", "arrest_criminal", "theft_case", "taking_operations", "others"];
            requiredTypes.forEach(type => {
                if (!character.police_points.find(p => p.name === type)) {
                    character.police_points.push({ name: type, value: 0 });
                }
            });
            
            character.police_points = character.police_points.map(point => {
                if (typeof point === 'object' && point !== null) {
                    return { name: point.name || '', value: Number(point.value) || 0 };
                }
                return { name: 'others', value: 0 };
            });

            let pointsUpdated = false;
            let addedPoints = 0;
            
            const pointMap = {
                "مخالفة-مواطن": "citizen_violation",
                "مصادرة-سلاح": "weapon_confiscation",
                "القبض-على-مجرم": "arrest_criminal",
                "حالة-سرقه": "theft_case",
                "استلام-العمليات": "taking_operations",
                "اخرى": "others"
            };
            
            const pointsMap = {
                "مخالفة-مواطن": 1,
                "مصادرة-سلاح": 2,
                "القبض-على-مجرم": 2,
                "حالة-سرقه": 1,
                "استلام-العمليات": 2,
                "اخرى": 1
            };
            
            const pointName = pointMap[command];
            if (pointName) {
                const point = character.police_points.find(p => p.name === pointName);
                if (point) {
                    point.value += pointsMap[command];
                    addedPoints = pointsMap[command];
                    pointsUpdated = true;
                }
            }

            if (pointsUpdated) {
                db.markModified('characters');
                await db.save();
                await sendMilitaryEmbed(message, addedPoints, command.replace(/-/g, " "));
                message.react("✅");
            } else {
                message.react("❌");
            }
        } catch (error) {
            console.error("Error in military commands:", error);    
 
            return message.reply("**❌ | حدث خطأ أثناء معالجة الأمر، يرجى المحاولة لاحقاً**");
        }
    }
}

// دالة إضافة النقاط المعدلة
async function addPolicePoint(guildId, userId, characterIndex, type, value) {
    const userData = await userBase.findOne({ guild: guildId, user: userId });
    if (!userData) return;

    const character = userData.characters[characterIndex];
    if (!character) return;

    if (!Array.isArray(character.police_points)) character.police_points = [];

    const point = character.police_points.find(p => p.name === type);
    if (point) {
        point.value += value;
    } else {
        character.police_points.push({ name: type, value });
    }

    await userData.save();
}

async function sendMilitaryEmbed(message, points, reason) {
    try {
        const embed = new Discord.EmbedBuilder()
            .setColor("#470283")
            .setTitle("<:emoji_222:1366866131754811475> - Police System")
            .setDescription(`**<:emoji_222:1366866131754811475> - عـزيـزي الـعـسـكـري : ${message.author}\n\n<:emoji_224:1366866183781089282> -  تـم إضـافـة لـك ${points} نـقـطـة\n\n<:emoji_252:1366866546793779352> - الـسـبـب : ${reason}**`)
            .setThumbnail("https://i.postimg.cc/x1JLc2jy/B95-CAEF0-6-D78-4-D0-E-95-C6-6565-B4-D59-F36.png")
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    } catch (error) {
        console.error("Error sending military embed:", error);
        await message.reply(`**<:emoji_222:1366866131754811475> - عـزيـزي الـعـسـكـري : ${message.author}\n\n<:emoji_224:1366866183781089282> -  تـم إضـافـة لـك ${points} نـقـطـة\n\n<:emoji_252:1366866546793779352> - الـسـبـب : ${reason}**`);
    }
}
