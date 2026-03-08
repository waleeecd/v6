const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("bank_show")) {
            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id });
                await db.save();
            }

            let check = db.joins.find(c => c.user === interaction.user.id);
            if (!check) return interaction.reply({
                content: `**:x: | يـجـب تــسـجـيـل دخـولـك حـتـى تـتـمـكـن مـن أسـتـخـدام الـبـنـك **`,
                flags: [64]
            });

            let dataDoc = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!dataDoc) {
                dataDoc = new userBase({ guild: interaction.guild.id, user: interaction.user.id });
                await dataDoc.save();
            }

            let data = dataDoc.characters[check.character];

            // ✅ التحقق من الكلبشة فقط
            if (data.clamped) return interaction.reply({
                flags: [64],
                content: `**<:OT_emoji_45:1367117681442160711> - أنـت مـكـلـبـش لا يـمـكـنـك إسـتـخـدام الـبـنـك**`
            });

            // ⛔ تم حذف نظام الأكل والشرب بالكامل هنا

            // ✅ عرض البنك
            const embed = new Discord.EmbedBuilder()
                .setImage("https://cdn.discordapp.com/attachments/1370090535108481095/1394425620859191357/IMG_7513.png")
                .setColor("#470283")
                .setDescription(`**<:emoji_215:1366865818775851139>  - رقـم الـشـخـصـيـة | ${check.character + 1}

<:emoji_43:1367128329462874153> - الـكـاش | ${data.cash}

<:emoji_42:1367128239922745454> - الـبـنـك | ${data.bank}

<:emoji_217:1366865864485245031> - الـمـجـمـوع | ${data.cash + data.bank}

<:emoji_214:1366865738094215198> - الأيـبـان | ${data.id.number ? data.id.number : "لا يوجد"}

<:emoji_224:1366866202236031007>  - South Side Bank .**`);

            return interaction.reply({
                embeds: [embed],
                flags: [64]
            });
        }
    }
};
