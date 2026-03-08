const guildBase = require('../../Database/guildBase');

module.exports = {
    name: `رتبة`,
    description: "لتعين الرتب",
    default_member_permissions: "8",
    options: [
        {
            name: "الهويات",
            description: "لتعين رتبة الهويات",
            type: 1,
            options: [
                {
                    name: "الرتبة",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للهويات",
                    required: true
                }
            ]
        },
        {
            name: "الإدارة",
            description: "لتعين رتبة الإدارة",
            type: 1,
            options: [
                {
                    name: "الرتبة",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للإدارة",
                    required: true
                }
            ]
        },
        {
            name: "العساكر",
            type: 1,
            description: "لتعين رتبة العساكر",
            options: [
                {
                    name: "الرتبة",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للعساكر",
                    required: true
                }
            ]
        },
        {
            name: "التطوير",
            description: "لتعين رتب التطوير",
            type: 1,
            options: [
                {
                    name: "لفل_1",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للفل 1",
                    required: true
                },
                {
                    name: "لفل_2",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للفل 2",
                    required: true
                },
                {
                    name: "لفل_3",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للفل 3",
                    required: true
                },
                {
                    name: "لفل_4",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للفل 4",
                    required: true
                },
                {
                    name: "لفل_5",
                    type: 8,
                    description: "ارفق الرتبة الذي تريد تعينها للفل 5",
                    required: true
                }
            ]
        },
    ],

    run: async (client, interaction, Discord) => {
        
        // 🔐 منع استخدام الأمر إلا للي معهم الرتبة المطلوبة
        const requiredRole = "1365464080097218662";
        if (!interaction.member.roles.cache.has(requiredRole)) {
            return interaction.reply({
                content: "❌ لا يمكنك استخدام هذا الأمر — تحتاج لامتلاك الرتبة المطلوبة!",
                flags: [64]
            });
        }

        if (interaction.commandName == "رتبة") {
            let db = await guildBase.findOne({ guild: interaction.guild.id });
            if (!db) {
                db = new guildBase({ guild: interaction.guild.id });
                await db.save();
            }

            const subcommand = interaction.options.getSubcommand();
            let changedRole;

            if (subcommand === "الهويات") {
                changedRole = interaction.options.getRole("الرتبة");
                db.idd.role = changedRole.id;
            }

            if (subcommand === "الإدارة") {
                changedRole = interaction.options.getRole("الرتبة");
                db.staff_role = changedRole.id;
            }

            if (subcommand === "العساكر") {
                changedRole = interaction.options.getRole("الرتبة");
                db.police_admin = changedRole.id;
            }

            if (subcommand === "التطوير") {
                const levels = ["1", "2", "3", "4", "5"];
                db.levels = Object.fromEntries(
                    levels.map(level => [level, interaction.options.getRole(`لفل_${level}`).id])
                );
                changedRole = null;
            }

            await db.save();

            // 📩 إرسال تنبيه لصاحب البوت
            try {
                const owner = await client.users.fetch("1260498471119486986");
                await owner.send({
                    content: `🚨 **تنبيه تعديل أوامر السلاش**
👤 المستخدم: ${interaction.user.tag} (${interaction.user.id})
⚙️ التعديل: ${subcommand}
📌 الرتبة: ${
                        changedRole 
                        ? `${changedRole.name} (${changedRole.id})` 
                        : "تم تعديل عدة رتب (لفل 1-5)"
                    }`
                });
            } catch (err) {
                console.error("فشل إرسال رسالة تنبيه:", err);
            }

            await interaction.reply({
                content: `✔️ - تم تعيين الاعدادات بنجاح`,
                flags: [64]
            });
        }
    }
};
