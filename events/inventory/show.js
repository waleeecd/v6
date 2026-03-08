const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase')
    , { invImage } = require("../../configs/functions")

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("show_inv")) {
            let db = await guildBase.findOne({ guild: interaction.guild.id })
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id })
                await db.save();
            }

            let check = db.joins.find(data => data.user === interaction.user.id)
            if (!check) return interaction.reply({
                flags: [64],
                content: `**:x: - يجب تسجيل دخولك حتى تتمكن من استخدام الحقيبة**`
            })

            let data = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id })
            data = data.characters[check.character]

            if (data.clamped) return interaction.reply({
                content: `**:x: - لا يمكنك استخدام الحقيبة لانك مكلبش**`,
                flags: [64]
            })

            await interaction.reply({ flags: [64], content: `**<a:south:1367506208466010112> - الـرجـاء الأنـتـظـار .**` });

            const buffer = await invImage(data, client)
            if (!buffer) return interaction.editReply({ flags: [64], content: `**:x: - حدث خطأ اثناء تحميل الحقيبة لوجود مشكلة في احد الاغراض**`, components: [], embeds: [], files: [] })

            const attachment = new Discord.AttachmentBuilder(buffer, { name: 'inv.png' });

            let embed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setAuthor({ name: "كـشـف الـحـقـيـبـة" })
                .setImage("attachment://inv.png")

            await interaction.editReply({
                files: [attachment],
                flags: [64],
                embeds: [embed],
                content: null
            });
        }
    }
};
