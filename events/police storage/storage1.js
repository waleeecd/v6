const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , cooldowns = new Map();

const items = [
    { name: "تيزر", count: 2 },
    { name: "راديو", count: 1 },
    { name: "سكين", count: 1 },
    { name: "جوال", count: 1 },
    { name: "كلبشة", count: 80 },
    { name: "بارشوت", count: 10 },
    { name: "فاتح_اقفال", count: 15 },
    { name: "شطرطون", count: 5 },
    { name: "كشاف", count: 1 },
    { name: "درع", count: 25 },
    { name: "عدة_غوص", count: 10 },
    { name: "فاس", count: 1 },
    { name: "مطرقه", count: 1 },
    { name: "مفك", count: 1 },
    { name: "درون", count: 1 }
]

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("storage1")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            let check = data.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك حتى تتمكن من الاستلام`,
                flags: [64]
            })

            let db = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            db = db.characters[check.character]

            if (db.id?.job != "police") return interaction.reply({
                content: `:x: | لا يمكنك استخدام هذا الزر لانك لست شرطي`,
                flags: [64]
            })

            if (db.inv.length > 17) return interaction.reply({
                content: `:x: - لا يمكنك اخذ الاسلحة لان مساحة حقيبتك غير كافية`,
                flags: [64]
            })

            const now = Date.now();
            const cooldownAmount = 5 * 24 * 60 * 60 * 1000;

            if (cooldowns.has(interaction.user.id)) {
                const expirationTime = cooldowns.get(interaction.user.id) + cooldownAmount;

                if (now < expirationTime) {
                    const timeLeft = (expirationTime - now) / (1000 * 60 * 60 * 24);
                    return interaction.reply({
                        content: `:x: | يجب عليك أنتظار ${timeLeft.toFixed(1)} ايام حتى تتمكن من الاستلام`,
                        flags: [64]
                    })
                }
            }
            const invMap = new Map(db.inv.map(item => [item.item.toLowerCase(), item]));

            items.forEach(({ name, count }) => {
                if (invMap.has(name)) { // لو موجود في الحقيبة يزوده العدد
                    invMap.get(name).count += count;
                } else { // لو مش موجود ينشئه
                    invMap.set(name, { item: name, count });
                }
            });

            const updatedInv = Array.from(invMap.values());
            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                { $set: { [`characters.${check.character}.inv`]: updatedInv } }
            ); // تحديث الحقيبة

            interaction.reply({
                flags: [64],
                content: `**<:South907:1369750926465699952> - تـم إسـتـلام الـعـتـاد بـنـجـاح يـمـكـنـك إسـتـلام الـعـتـاد الـقـادم بـعـد 5 ايـام.**`
            })

            cooldowns.set(interaction.user.id, now);

            setTimeout(() => cooldowns.delete(interaction.user.id), cooldownAmount);

            if (!data.police_log) return;
            let log = interaction.guild.channels.cache.get(data.police_log)
            if (!log) return;

            log.send({
                embeds: [
                    new Discord.EmbedBuilder().setColor("#470283").setDescription(`**لـوق الـعـتـاد

<:emoji_215:1366865818775851139> - الـشـخـص | ${interaction.user}

<:emoji_220:1366866029304873010> - نـوع الـعـتـاد | 1

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

\`\` South Side System \`\`**`)
                ]
            })
        }
    }
};
