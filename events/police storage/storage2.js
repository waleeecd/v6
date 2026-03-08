const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , weapons = require("../../configs/weapons.json")
    , { lowerItemName } = require('../../configs/functions')
    , cooldowns = new Map();

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isStringSelectMenu()) return;

        // زر فتح الستوريج
        if (interaction.customId.startsWith("storage2")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id }) || await new guildBase({ guild: interaction.guild.id }).save();
            let check = data.joins.find(c => c.user === interaction.user.id);

            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك حتى تتمكن من الاستلام`,
                flags: [64]
            });

            if (check.character !== 0) return interaction.reply({
                content: `:x: | يمكنك استخدام هذا الزر فقط عند تسجيل الدخول بالشخصية الأولى`,
                flags: [64]
            });

            let user = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!user) return interaction.reply({ content: `:x: | لم يتم العثور على بيانات اللاعب.`, flags: [64] });

            let db = user.characters[check.character];
            if (db.id?.job !== "police") return interaction.reply({
                content: `:x: | لا يمكنك استخدام هذا الزر لانك لست شرطي`,
                flags: [64]
            });

            if (db.inv.length > 24) return interaction.reply({
                content: `:x: - لا يمكنك اخذ الاسلحة لان مساحة حقيبتك غير كافية`,
                flags: [64]
            });

            let row = new Discord.ActionRowBuilder().addComponents(
                new Discord.StringSelectMenuBuilder()
                    .setCustomId("take2Menu")
                    .setMaxValues(1)
                    .setPlaceholder("Choose the weapon you want to take")
                    .addOptions(Object.values(weapons).flat().map((dd, i) => ({
                        label: dd.name, value: `${i}`, emoji: dd.emoji
                    })))
            );

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setDescription(`**أخـتـر الـسـلاح الـذي تـريـد أخـذه**`);

            return interaction.reply({
                components: [row],
                flags: [64],
                embeds: [embed]
            });
        }

        // عند اختيار السلاح من القائمة
        if (interaction.customId === "take2Menu") {
            const data = await guildBase.findOne({ guild: interaction.guild.id });
            const check = data?.joins.find(c => c.user === interaction.user.id);

            if (!check) return interaction.reply({
                content: `:x: | يجب تسجيل دخولك حتى تتمكن من الاستلام`,
                flags: [64],
                ephemeral: true
            });

            if (check.character !== 0) return interaction.reply({
                content: `:x: | يمكنك استخدام هذا الزر فقط عند تسجيل الدخول بالشخصية الأولى`,
                flags: [64],
                ephemeral: true
            });

            const user = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            let db = user.characters[check.character];
            if (db.inv.length > 24) return interaction.reply({
                content: `:x: - لا يمكنك اخذ الاسلحة لان مساحة حقيبتك غير كافية`,
                flags: [64],
                ephemeral: true
            });

            const now = Date.now();
            const cooldownAmount = 5 * 24 * 60 * 60 * 1000;

            if (cooldowns.has(interaction.user.id)) {
                const expirationTime = cooldowns.get(interaction.user.id) + cooldownAmount;
                if (now < expirationTime) {
                    const timeLeft = (expirationTime - now) / (1000 * 60 * 60 * 24);
                    return interaction.reply({
                        content: `:x: | يجب عليك أنتظار ${timeLeft.toFixed(1)} أيام حتى تتمكن من الاستلام`,
                        flags: [64],
                        ephemeral: true
                    });
                }
            }

            const value = interaction.values[0];
            const weapon = Object.values(weapons).flat()[value];
            const weaponName = lowerItemName(weapon.name);
            const invMap = new Map(db.inv.map(item => [item.item.toLowerCase(), item]));

            if (invMap.has(weaponName)) {
                invMap.get(weaponName).count += 1;
            } else {
                invMap.set(weaponName, { item: weaponName, count: 1 });
            }

            const updatedInv = Array.from(invMap.values());

            await userBase.updateOne(
                { guild: interaction.guild.id, user: interaction.user.id },
                { $set: { [`characters.${check.character}.inv`]: updatedInv } }
            );

            cooldowns.set(interaction.user.id, now);
            setTimeout(() => cooldowns.delete(interaction.user.id), cooldownAmount);

            await interaction.reply({
                flags: [64],
                ephemeral: true,
                content: `**<:South907:1369750926465699952> - ( ${weapon.name} ) تـم إسـتـلام الـعـتـاد بـنـجـاح ، يـمـكـنـك الإسـتـلام مـرة أخـرى بـعـد 5 أيـام .**`
            });

            if (data.police_log) {
                let log = interaction.guild.channels.cache.get(data.police_log);
                if (log) {
                    log.send({
                        embeds: [
                            new Discord.EmbedBuilder().setColor("#470283").setDescription(`**لـوق الـعـتـاد

<:emoji_215:1366865818775851139> - الـشـخـص | ${interaction.user}

<:emoji_220:1366866029304873010> - نـوع الـعـتـاد | 2

<:emoji_224:1366866183781089282> - تـم إضـافـة | ${weapon.name}

<:emoji_252:1366866546793779352> - الـعـدد | 1

<:emoji_215:1366865818775851139> - الـشـخـصـيـة | ${check.character + 1}

\`\` South Side System \`\`**`)
                        ]
                    });
                }
            }
        }
    }
};
