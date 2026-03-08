const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

module.exports = {
    name: "رسالة",
    run: async (client, message) => {

        // الحساب المسموح فقط
        const allowedUser = "1260498471119486986";
        if (message.author.id !== allowedUser)
            return message.reply("❌ لا يمكنك استخدام هذا الأمر.");

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("send_message_modal")
                .setLabel("إرسال رسالة")
                .setStyle(ButtonStyle.Primary)
        );

        message.reply({
            content: "📨 اضغط الزر لإرسال رسالة",
            components: [row]
        });
    }
};
