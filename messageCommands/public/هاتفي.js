const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require("discord.js");

module.exports = {
    name: "جوال",
    description: "نشر لوحة الجوال — زر يطلع للعضو رابط هاتفه",
    run: async (client, message, args) => {

        // الأمر للإدارة فقط — ينشر اللوحة مرة وحدة في الروم
        if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
            return message.reply("❌ لا يمكنك استخدام هذا الأمر، فهو مخصص للإدارة فقط.");
        }

        const embed = new EmbedBuilder()
            .setColor("#470283")
            .setTitle("📱 هـاتـف الـمـواطـن")
            .setDescription(`**<:emoji_215:1366865818775851139> - كـل مـواطـن مـعـه هـويـة مـعـتـمـدة لـه جـوال خـاص

<:emoji_215:1366865818775851139> - اضـغـط عـلـى زر ( جـوالـي ) وبـيـطـلـع لـك رابـط هـاتـفـك

<:emoji_215:1366865818775851139> - لـكـل شـخـصـيـة رابـط خـاص فـيـهـا — هـويـتـك ورصـيـدك وأغـراضـك تـظـهـر عـلـى طـول

South Side System .**`)
            .setThumbnail(message.guild.iconURL());

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("open_phone")
                .setLabel("جـوالـي")
                .setEmoji("📱")
                .setStyle(ButtonStyle.Primary)
        );

        message.channel.send({ embeds: [embed], components: [row] });
        message.delete().catch(() => 0);
    }
};
