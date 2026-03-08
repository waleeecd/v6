const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    { itemName } = require("../../configs/functions");

const emojis = {
    "لا يـوجـد قـيـم": "<:t5:1368129179769376808>",
    "يـوجـد قـيـم": "<:Online:1368129178322337892>",
    "الـقـيـم مـمـتـلـئ": "<:Restart:1368129176074321920>",
};

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("status")) {
            if (!interaction.member.permissions.has("8")) return interaction.reply({
                content: `:x: | ليس لديك صلاحيات لاستخدام هذه الازرار`,
                flags: [64]
            });

            let data = await guildBase.findOne({ guild: interaction.guild.id });
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id });
                await data.save();
            }

            if (!data.status) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد روم حالة السيرفر`,
                flags: [64]
            });

            let channel = interaction.guild.channels.cache.get(data.status.channel);
            if (!channel) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد روم حالة السيرفر`,
                flags: [64]
            });

            const fetchedMessage = await channel.messages.fetch(data.status.message);
            if (!fetchedMessage) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رسالة حالة السيرفر`
            });

            const [, status] = interaction.customId.split("_");

            // إنشاء Embed جديد بدلاً من تعديل القديم
            const newEmbed = new Discord.EmbedBuilder()
                .setColor("#470283")
                .setImage("https://i.postimg.cc/hPfGcttm/IMG-7378.png") // ← غيّر الرابط هنا إذا تبغى صورة ثانية
                .setDescription(`**حـالة الأقـيـام | ${itemName(status)} ${emojis[status]}
عـدد الـلاعـبـيـن | ${data.joins.length}
تـم بـدء الـقـيـم مـنـذ | ${data.game ? `<t:${Math.floor(data.gameStartAt / 1000)}:R>` : "-"}**`);

            await fetchedMessage.edit({ embeds: [newEmbed] });

            await interaction.reply({
                content: `**:white_check_mark: | تم تغير حالة السيرفر**`,
                flags: [64]
            });
        }
    }
};
