const Discord = require('discord.js')
    , guildBase = require('../../Database/guildBase')
    , userBase = require('../../Database/userBase');

module.exports = {
    name: `interactionCreate`,
    run: async (interaction, client) => {
        if (!interaction.isButton() && !interaction.isModalSubmit()) return;

        if (interaction.customId.startsWith("add_staff_point")) {
            let data = await guildBase.findOne({ guild: interaction.guild.id })
            if (!data) {
                data = new guildBase({ guild: interaction.guild.id })
                await data.save();
            }

            if (!data.points_admin) return interaction.reply({
                content: `**:x: | تعذر إضافة نقاط بسبب عدم تعيين رتبة مسؤولين النقاط**`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.points_admin)) return interaction.reply({
                content: `**:x: | لا أستطيع ايجاد رتبة مسؤولين النقاط داخل السيرفر**`,
                flags: [64]
            })

            if (!interaction.member.roles.cache.has(data.points_admin)) return interaction.reply({
                content: `**:x: | ليس لديك صلاحيات لاستخدام هذا الزر لانك لست مسؤول عن النقاط**`,
                flags: [64]
            })

            const modal = new Discord.ModalBuilder()
                .setCustomId(`addPoints`)
                .setTitle('إضـافـة نـقـاط');

            const userId = new Discord.TextInputBuilder()
                .setCustomId('userId')
                .setLabel("أيـدي الـشـخـص دسـكـورد")
                .setPlaceholder("مـثـل : 922208402875236364")
                .setRequired(true)
                .setStyle("Short");

            const amount = new Discord.TextInputBuilder()
                .setCustomId('amount')
                .setLabel("عـدد الـنـقـاط الـتـي تـريـد إضـافـتـهـا")
                .setPlaceholder("Ex: 4")
                .setRequired(true)
                .setStyle("Short");

            const row1 = new Discord.ActionRowBuilder().addComponents(userId)
            const row2 = new Discord.ActionRowBuilder().addComponents(amount)

            modal.addComponents(row1, row2);

            await interaction.showModal(modal);
        }

        if (interaction.customId.startsWith("addPoints")) {
            const userId = interaction.fields.getTextInputValue('userId');
            let amount = interaction.fields.getTextInputValue('amount');
            
            if(amount.startsWith("-") || isNaN(amount)) return interaction.reply({
                content: `**:x: | يجب عليك كتابة الكمية التي تريد اضافتها بشكل صحيح**`,
                flags: [64]
            })
            amount = Number(amount)

            const member = interaction.guild.members.cache.get(userId)
            if (!member) return interaction.reply({
                content: `**:x: | لا استطيع ايجاد عضو بهذا الايدي داخل هذا السيرفر**`,
                flags: [64]
            })

            let data = await guildBase.findOne({ guild: interaction.guild.id })

            if (!data.staff_role) return interaction.reply({
                content: `**:x: | تعذر إضافة النقاط بسبب عدم تعيين رتبة الادارة**`,
                flags: [64]
            })

            if (!interaction.guild.roles.cache.get(data.staff_role)) return interaction.reply({
                content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`,
                flags: [64]
            })

            if (!member.roles.cache.has(data.staff_role)) return interaction.reply({
                content: `**:x: | لا يمكنك إضفة نقاط لهذا الايدي لانه ليس اداري**`,
                flags: [64]
            })

            let user = await userBase.findOne({ guild: interaction.guild.id, user: member.id })
            if (!user) {
                user = new userBase({ guild: interaction.guild.id, user: member.id })
                await user.save();
            }

            user.points.others += amount
            await user.save();
    
            await interaction.reply({
                content: `**:white_check_mark: | تم إضافة ${amount} نقطة للاداري ${member}**`,
                flags: [64]
            });
        }
    }
};
