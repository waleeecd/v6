const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");

module.exports = {
    name: "interactionCreate",
    run: async (interaction, client) => {

        // =====================
        // زر فتح المودال
        // =====================
        if (interaction.isButton()) {
            if (interaction.customId !== "send_message_modal") return;

            const modal = new ModalBuilder()
                .setCustomId("send_message_submit")
                .setTitle("إرسال رسالة");

            const msgInput = new TextInputBuilder()
                .setCustomId("msg_content")
                .setLabel("نص الرسالة")
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(true);

            const channelInput = new TextInputBuilder()
                .setCustomId("channel_id")
                .setLabel("ID الروم")
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            const imagesInput = new TextInputBuilder()
                .setCustomId("images")
                .setLabel("روابط صور (اختياري)")
                .setPlaceholder("ضع رابط أو رابطين وافصل بينهم بمسافة")
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(false);

            modal.addComponents(
                new ActionRowBuilder().addComponents(msgInput),
                new ActionRowBuilder().addComponents(channelInput),
                new ActionRowBuilder().addComponents(imagesInput)
            );

            return interaction.showModal(modal);
        }

        // =====================
        // إرسال الرسالة
        // =====================
        if (interaction.isModalSubmit()) {
            if (interaction.customId !== "send_message_submit") return;

            const messageText = interaction.fields.getTextInputValue("msg_content");
            const channelId = interaction.fields.getTextInputValue("channel_id");
            const images = interaction.fields.getTextInputValue("images");

            const channel = interaction.guild.channels.cache.get(channelId);
            if (!channel)
                return interaction.reply({ content: "❌ روم غير صحيح.", flags: [64] });

            const imageLine = "https://cdn.discordapp.com/attachments/1323024973643776174/1369791064621322300/IMG_3092.png?ex=69281c97&is=6926cb17&hm=b09dc5bcf4595dbb359be5c95aa3a18e7c34e573f08d735a7ea515ea3bdf8a21";

            // الصورة قبل الرسالة
            await channel.send(imageLine);

            // تجهيز محتوى الرسالة
            let content = messageText;

            if (images) {
                const links = images.split(/\s+/);
                content += "\n\n" + links.join("\n");
            }

            // إرسال الرسالة
            await channel.send(content);

            // الصورة بعد الرسالة
            await channel.send(imageLine);

            return interaction.reply({
                content: "✅ تم إرسال الرسالة بنجاح.",
                flags: [64]
            });
        }
    }
};
