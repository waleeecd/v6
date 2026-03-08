const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , cooldowns = new Map();

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("weedCollecting")) {
            const [, value] = interaction.customId.split("_") // المقر اللى اختاره

            let db = await guildBase.findOne({ guild: interaction.guild.id })

            let check = db.joins.find(c => c.user === interaction.user.id)
            if (!check) return interaction.reply({
                content: `**:x: | يجب تسجيل دخولك اولا حتى تتمكن من استخدام المتجر**`,
                flags: [64]
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            const userData = data.characters[check.character]

            if (userData.clamped) return interaction.reply({
                flags: [64],
                content: `**<:emoji_285:1366866941947674794> - انت مكلبش لايمكنك التعديل على المقر**`
            })

            const headquarter = userData.headquarters.find(headquarter => headquarter.privateId == value)
            if (!headquarter) return interaction.update({
                embeds: [],
                flags: [64],
                components: [],
                content: `**:x: | لا أستطيع إيجاد هذا المقر في بياناتك**`
            })

            if (!Array.isArray(headquarter.safe)) {
                headquarter.safe = [];
            }

            let checkItem = headquarter.safe.find(item => item.item === "حشيش")
            if (checkItem && checkItem.count >= headquarter.storage) return interaction.reply({
                content: `**:x: | لقد وصلت للحد الاقصى في خزنة المقر**`,
                flags: [64]
            })

            const now = Date.now();
            const cooldownAmount = 10 * 1000;

            if (cooldowns.has(interaction.user.id)) {
                const expirationTime = cooldowns.get(interaction.user.id) + cooldownAmount;

                if (now < expirationTime) {
                    const timeLeft = (expirationTime - now) / 1000;
                    return interaction.reply({
                        content: `**:x: | يجب عليك انتظار ${timeLeft.toFixed(1)} ثانية حتى تتمكن من التجميع**`,
                        flags: [64]
                    });
                }
            }

            await interaction.deferReply({ ephemeral: true });

            cooldowns.set(interaction.user.id, now);
            setTimeout(() => cooldowns.delete(interaction.user.id), cooldownAmount);

            const attachment = new Discord.AttachmentBuilder("https://i.imgur.com/eKIlhlO.gif", "image.gif")

            await interaction.editReply({
                embeds: [new Discord.EmbedBuilder().setColor("#470283").setDescription(`**<:emoji_226:1366866313791672490> - جـاري تـجـمـيـع الـحـشـيـش ، الـرجـاء الإنـتـظـار**`)],
                files: [attachment],
                flags: [64]
            })

            setTimeout(async function () {
                let random = Math.floor(Math.random() * headquarter.maxWeed) + 1
                if (random > headquarter.maxWeed) random = headquarter.maxWeed

                if (!checkItem) {
                    headquarter.safe.push({ item: "حشيش", count: random })
                } else {
                    checkItem.count = Math.min(checkItem.count + random, headquarter.storage);
                }
                data.characters[check.character] = userData
                await data.save();

                let embed = new Discord.EmbedBuilder()
                    .setColor("#470283")
                    .setDescription(`**<:South907:1369750926465699952> - تـمـت عـمـلـيـة الـتـجـمـيـع بـنـجـاح

<:emoji_252:1366866546793779352> - تـم تـجـمـيـع | ( ${random} )**`)

                await interaction.editReply({
                    files: [],
                    embeds: [embed]
                })
            }, 7000)
        }
    }
};
