const guildBase = require('../../Database/guildBase');

module.exports = {
    name: "مسؤول",
    description: "لتعيين المسؤولين",
    type: 1,
    default_member_permissions: "8",
    options: [
        { name: "الكوين", description: "لتعيين مسؤول كوين المافيا", type: 1 },
        { name: "الاقيام", description: "لتعيين مسؤول الألعاب", type: 1 },
        { name: "العساكر", description: "لتعيين مسؤول العساكر", type: 1 },
        { name: "الباند", description: "لتعيين مسؤول الباند", type: 1 },
        { name: "الساحرة", description: "لتعيين مسؤول إنعاش الساحرة", type: 1 },
        { name: "الرقابة", description: "لتعيين مسؤول الرقابة", type: 1 },
        { name: "الحقيبة", description: "لتعيين مسؤول الحقيبة", type: 1 },
        { name: "النقاط", description: "لتعيين مسؤول النقاط", type: 1 },
        { name: "الهويات", description: "لتعيين مسؤول الهويات", type: 1 },
        { name: "البنك", description: "لتعيين مسؤول البنك", type: 1 },
        { name: "الاستدعاء", description: "لتعيين مسؤول الاستدعاءات", type: 1 },
        { name: "المسعفين", description: "لتعيين مسؤول المسعفين", type: 1 },
        { name: "العصابات", description: "لتعيين مسؤول العصابات", type: 1 }
    ].map(option => ({
        ...option,
        options: [{
            name: "الرتبة",
            type: 8,
            description: `ارفق الرتبة التي تريد تعيينها لـ ${option.description.split(" ").slice(-1)}`,
            required: true
        }]
    })),

    run: async (client, interaction, Discord) => {
        if (interaction.commandName === "مسؤول") {

            // 🔐 السماح فقط لمن يحمل هذه الرتبة
            const requiredRole = "1365464080097218662";
            if (!interaction.member.roles.cache.has(requiredRole)) {
                return interaction.reply({
                    content: "❌ لا يمكنك استخدام هذا الأمر — تحتاج لامتلاك الرتبة المطلوبة!",
                    ephemeral: true
                });
            }

            let db =
                (await guildBase.findOne({ guild: interaction.guild.id })) ||
                new guildBase({ guild: interaction.guild.id });

            const subcommand = interaction.options.getSubcommand();
            const role = interaction.options.getRole("الرتبة");

            const roleMappings = {
                "الكوين": "mafia_coin",
                "الاقيام": "games_admin",
                "العساكر": "police_high",
                "الباند": "blacklist",
                "الساحرة": "magic_admin",
                "الرقابة": "gmc_admin",
                "الحقيبة": "inv_admin",
                "النقاط": "points_admin",
                "الهويات": "idd",
                "البنك": "bank_admin",
                "الاستدعاء": "comes",
                "المسعفين": "paramedic_admin",
                "العصابات": "gang_admin"
            };

            if (roleMappings[subcommand]) {
                if (subcommand === "الهويات" || subcommand === "الاستدعاء") {
                    db[roleMappings[subcommand]].admin = role.id;
                } else {
                    db[roleMappings[subcommand]] = role.id;
                }

                await db.save();

                // 🔔 تنبيه لصاحب البوت
                try {
                    const owner = await client.users.fetch("1260498471119486986");
                    await owner.send({
                        content: `🚨 **تنبيه تعديل أوامر السلاش**
👤 المستخدم: ${interaction.user.tag} (${interaction.user.id})
⚙️ التعديل: مسؤول ${subcommand}
📌 الرتبة: ${role.name} (${role.id})`
                    });
                } catch (err) {
                    console.error("فشل إرسال رسالة تنبيه:", err);
                }

                await interaction.reply({
                    content: `✅ | تم تعيين مسؤول ${subcommand} بنجاح`,
                    flags: [64]
                });
            } else {
                await interaction.reply({
                    content: "❌ | حدث خطأ، تحقق من الأمر.",
                    flags: [64]
                });
            }
        }
    }
};
