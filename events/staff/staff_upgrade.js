const Discord = require('discord.js'),
    guildBase = require('../../Database/guildBase'),
    userBase = require('../../Database/userBase');

const requirments = {
    "1365464135848169472": { start_game: 25, join_game: 10, id: 0, gmc: 0, take_ticket: 150, tf3el: 35, take_report: 0, hire: 0, totalPoints: 250 },
    "1367598656118849607": { start_game: 25, join_game: 10, id: 0, gmc: 0, take_ticket: 150, tf3el: 35, take_report: 0, hire: 0, totalPoints: 250 },
    "1365464134283427941": { start_game: 40, join_game: 15, id: 0, gmc: 0, take_ticket: 220, tf3el: 50, take_report: 0, hire: 0, totalPoints: 500 },
    "1365464132949901323": { start_game: 50, join_game: 20, id: 0, gmc: 0, take_ticket: 300, tf3el: 65, take_report: 0, hire: 0, totalPoints: 750 },
    "1367599259628601364": { start_game: 60, join_game: 25, id: 0, gmc: 40, take_ticket: 400, tf3el: 80, take_report: 0, hire: 0, totalPoints: 950 },
    "1365464131213463653": { start_game: 70, join_game: 30, id: 0, gmc: 70, take_ticket: 460, tf3el: 100, take_report: 0, hire: 0, totalPoints: 1200 },
    "1365464129501921382": { start_game: 80, join_game: 35, id: 0, gmc: 100, take_ticket: 520, tf3el: 120, take_report: 0, hire: 0, totalPoints: 1450 },
    "1365464128222920805": { start_game: 90, join_game: 40, id: 0, gmc: 130, take_ticket: 640, tf3el: 150, take_report: 0, hire: 0, totalPoints: 1700 },
    "1365464126809178265": { start_game: 100, join_game: 45, id: 0, gmc: 170, take_ticket: 700, tf3el: 180, take_report: 0, hire: 0, totalPoints: 1950 },
    "1365464117816590368": { start_game: 120, join_game: 50, id: 0, gmc: 200, take_ticket: 750, tf3el: 200, take_report: 0, hire: 0, totalPoints: 2200 },
    "1365464116030083252": { start_game: 140, join_game: 55, id: 20, gmc: 230, take_ticket: 780, tf3el: 208, take_report: 0, hire: 9, totalPoints: 2450 },
    "1365464114738106478": { start_game: 160, join_game: 60, id: 45, gmc: 270, take_ticket: 820, tf3el: 220, take_report: 0, hire: 18, totalPoints: 2700 },
    "1365464111676129311": { start_game: 180, join_game: 65, id: 75, gmc: 310, take_ticket: 890, tf3el: 230, take_report: 0, hire: 36, totalPoints: 2950 },
    "1365464105787592815": { start_game: 200, join_game: 70, id: 100, gmc: 350, take_ticket: 930, tf3el: 250, take_report: 0, hire: 54, totalPoints: 3200 },
    "1365464108765286460": { start_game: 220, join_game: 75, id: 120, gmc: 415, take_ticket: 1010, tf3el: 255, take_report: 0, hire: 69, totalPoints: 3450 },
    "1365464107326636132": { start_game: 240, join_game: 80, id: 150, gmc: 480, take_ticket: 1090, tf3el: 265, take_report: 0, hire: 90, totalPoints: 3700 },
    "1367614012195340419": { start_game: 260, join_game: 85, id: 170, gmc: 530, take_ticket: 1210, tf3el: 275, take_report: 0, hire: 105, totalPoints: 3950 },
    "1367614044869099650": { start_game: 280, join_game: 90, id: 180, gmc: 570, take_ticket: 1290, tf3el: 280, take_report: 0, hire: 120, totalPoints: 4100 },
    "1367613939545800774": { start_game: 300, join_game: 95, id: 200, gmc: 600, take_ticket: 1350, tf3el: 280, take_report: 0, hire: 135, totalPoints: 4200 },
    "1367613973859668038": { start_game: 320, join_game: 100, id: 215, gmc: 650, take_ticket: 1430, tf3el: 285, take_report: 0, hire: 159, totalPoints: 4300 },
    "1365464103002574908": { start_game: 340, join_game: 105, id: 220, gmc: 700, take_ticket: 1510, tf3el: 290, take_report: 0, hire: 180, totalPoints: 4400 },
    "1365464101593022466": { start_game: 360, join_game: 110, id: 239, gmc: 750, take_ticket: 1600, tf3el: 300, take_report: 0, hire: 198, totalPoints: 4500 },
};

// هنا تحط كل الرتب اللي لازم يكون كولداونها اسبوعين
const SPECIAL_ROLES = [
    "1365464107326636132",
    "1367614012195340419",
    "1367614044869099650",
    "1367613939545800774",
    "1367613973859668038",
    "1365464103002574908",
    "1365464101593022466"
];

module.exports = {
    name: 'interactionCreate',
    run: async (interaction, client) => {
        try {
            if (!interaction.isButton() || interaction.customId !== 'staff_upgrade') return;

            const data = await guildBase.findOne({ guild: interaction.guild.id }) || await new guildBase({ guild: interaction.guild.id }).save();

            if (!data.staff_role) return interaction.reply({ content: `:x: | تعذر الترقية بسبب عدم تعيين رتبة الادارة`, ephemeral: true });
            if (!interaction.guild.roles.cache.get(data.staff_role)) return interaction.reply({ content: `:x: | لا أستطيع ايجاد رتبة الادارة داخل السيرفر`, ephemeral: true });
            if (!interaction.member.roles.cache.has(data.staff_role)) return interaction.reply({ content: `:x: | ليس لديك صلاحيات لاستخدام هذا الزر لانك لست اداري`, ephemeral: true });

            const userRoles = interaction.member.roles.cache.map(role => role.id);
            const validRoles = userRoles.filter(role => requirments[role]);
            if (!validRoles.length) return interaction.reply({ content: `:x: | فشلت عملية الترقية لانك لا تملك اي رتب ادارية`, ephemeral: true });

            // نأخذ أعلى رتبة من اللي يمتلكها
            const getHighestRole = (userRoleIds) => {
                const ordered = Object.keys(requirments);
                for (let i = ordered.length - 1; i >= 0; i--) {
                    if (userRoleIds.includes(ordered[i])) return ordered[i];
                }
                return null;
            };

            const highestRole = getHighestRole(validRoles);
            const rolesArr = Object.entries(requirments).map(([role, req]) => ({ role, ...req }));
            const currentIndex = rolesArr.findIndex(r => r.role === highestRole);
            const nextRole = rolesArr[currentIndex + 1];

            if (!nextRole) return interaction.reply({ content: `:x: - لقد وصلت للحد الاقصى من الترقيات ولا يوجد رتبة اعلى لترقيتك`, ephemeral: true });
            if (!interaction.guild.roles.cache.get(nextRole.role)) return interaction.reply({ content: `:x: - لا أستطيع ايجاد هذه الرتبة داخل هذا السيرفر \`${nextRole.role}\``, ephemeral: true });

            let user = await userBase.findOne({ guild: interaction.guild.id, user: interaction.user.id });
            if (!user) {
                user = new userBase({
                    guild: interaction.guild.id,
                    user: interaction.user.id,
                    points: { start_game: 0, join_game: 0, id: 0, gmc: 0, take_ticket: 0, tf3el: 0, take_report: 0, hire: 0 },
                    lastUpgrade: new Date(0)
                });
                await user.save();
            }

            const now = new Date();
            const baseCooldown = 1000 * 60 * 60 * 24 * 7;   // 7 أيام
            const specialCooldown = 1000 * 60 * 60 * 24 * 14; // 14 يوم

            const hasSpecialRole = interaction.member.roles.cache.some(r => SPECIAL_ROLES.includes(r.id));
            const cooldown = hasSpecialRole ? specialCooldown : baseCooldown;
            const lastUpgrade = new Date(user.lastUpgrade || 0);

            if ((now - lastUpgrade) < cooldown) {
                const nextTry = new Date(lastUpgrade.getTime() + cooldown);
                const remaining = nextTry.getTime() - now.getTime();

                const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
                const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

                return interaction.reply({
                    content: `**<:emoji_285:1366866941947674794> - لا يـمـكـنـك الـتـرقـيـة الان\nالـمـدة الـمـتـبـقـيـة : ${days} أيـام / ${hours} سـاعـة / ${minutes} دقـيـقـة\n( <t:${Math.floor(nextTry.getTime() / 1000)}:R> )**`,
                    ephemeral: true
                });
            }

            // نحسب مجموع النقاط اللي عنده
            const userTotalPoints = Object.values(user.points || {}).reduce((a, b) => a + b, 0);

            // نشيك المتطلبات
            const hasPoints = Object.entries(nextRole).every(([key, value]) => {
                if (key === "role") return true;
                if (key === "totalPoints") return userTotalPoints >= value;
                return (user.points[key] || 0) >= value;
            });

            if (!hasPoints) {
                return interaction.reply({
                    ephemeral: true,
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor(0x470283)
                            .setTitle(`نقاطك غير كافية`)
                            .setDescription(
`**الـمـطـلـوب لـلـتـرقـيـة : <@&${nextRole.role}>
- فتح رحلة: ${nextRole.start_game}
- حضور رحلة: ${nextRole.join_game}
- قبول هويات: ${nextRole.id}
- طلب جمس: ${nextRole.gmc}
- استلام تذكرة: ${nextRole.take_ticket}
- التفعيل: ${nextRole.tf3el}
- التوظيف: ${nextRole.hire}
- استلام شكوى: ${nextRole.take_report}
- المجموع الكلي: ${nextRole.totalPoints} <:South_Side:1369372298959654924>

حاليًا مجموعك: ${userTotalPoints} <:South_Side:1369372298959654924>**`
                            )
                    ]
                });
            }

            user.lastUpgrade = now;
            await user.save();

            // تنفيذ الترقية
            await interaction.member.roles.remove(highestRole).catch(e => console.error('Remove highest role error', e));
            await interaction.member.roles.add(nextRole.role).catch(e => console.error('Add next role error', e));

            await interaction.reply({
                content: `**<:South907:1369750926465699952> - تـم تـرقـيـتـك بـنـجـاح إلـى <@&${nextRole.role}>**`,
                ephemeral: true
            });

            const surveyChannel = interaction.guild.channels.cache.get("1365466450768429136");
            if (surveyChannel) {
                const embed = new Discord.EmbedBuilder()
                    .setColor(0x470283)
                    .setTitle("**<:South_Side:1369372298959654924> - تـرقـيـات الإدارة**")
                    .setDescription(`**__\n\n<:emoji_215:1366865795644129321> - مـنـشـن الـمـتـرقـي : ${interaction.user}\n\n<:SouthHS:1369757461065498675> - الـرتـبـة الـسـابـقـة : <@&${highestRole}>\n\n<:SouthHS:1369757461065498675> - الـرتـبـة الـجـديـدة : <@&${nextRole.role}>\n\n<:emoji_250:1366866402132099124> - الـسـبـب : إكـتـمـال نـقـاط\n\nمـبـروك 🎉\n__**`);

                // نرسل رسالة الترقية إلى روم اللوق
                const sentMessage = await surveyChannel.send({ content: "|| @here ||", embeds: [embed] });

                // نضيف رياكشن الإيموجي المخصص ـ نجرب على شكل ID أول (أكثر موثوقية)، وإذا فشل نجرب الشكل الكامل
                try {
                    await sentMessage.react('1426203691287052398'); // حاول ID فقط
                } catch (errReactId) {
                    try {
                        await sentMessage.react('emoji_41:1426203691287052398'); // حاول name:id
                    } catch (errReactFull) {
                        try {
                            await sentMessage.react('<a:emoji_41:1426203691287052398>'); // شكل مع <>
                        } catch (errFinal) {
                            console.error('Failed to react with custom emoji:', errFinal);
                        }
                    }
                }
            }

        } catch (err) {
            console.error("Upgrade Error:", err);
            if (interaction.replied || interaction.deferred) {
                try {
                    await interaction.followUp({ content: `**❌ - فـشـل تـرقـيـتـك إلـى <@&${(typeof nextRole !== 'undefined' && nextRole.role) ? nextRole.role : 'الرتبة'}>**`, ephemeral: true });
                } catch (e) {
                    // لا تشغل المستخدم برسائل إضافية إذا فشل
                }
            } else {
                try {
                    await interaction.reply({ content: `**❌ - فـشـل تـرقـيـتـك**`, ephemeral: true });
                } catch (e) {
                    console.error('Could not reply to interaction after error', e);
                }
            }
        }
    }
};
