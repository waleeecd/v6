const userBase = require("../../Database/userBase");

module.exports = {
    name: "ready",
    run: async (client) => {
        console.log(`${client.user.tag} ready — vacation monitor started.`);

        setInterval(async () => {
            try {
                // اجلب جميع المستخدمين الذين لديهم إجازة مفعلة ولم يتم إعلامهم بعد
                const records = await userBase.find({ "vacation.active": true, "vacation.notified": false });

                for (const rec of records) {
                    if (!rec || !rec.vacation) continue;
                    if (Date.now() >= rec.vacation.endAt) {
                        // إرسال رسالة خاص للعضو
                        try {
                            const guild = client.guilds.cache.get(rec.guild) || client.guilds.cache.first();
                            if (!guild) continue;
                            const member = guild.members.cache.get(rec.user) || await guild.members.fetch(rec.user).catch(() => null);
                            if (member) {
                                await member.send("🔔 **انتهت إجازتك الآن.** الرجاء الضغط على زر (إرجاع الرتب) داخل لوحة الإدارة لإعادة رتبك.");
                            }

                            // ارسال تنبيه في روم انتهاء الإجازة (طلبت روم: 1407917877306331226)
                            const notifyChannel = guild.channels.cache.get("1407917877306331226");
                            if (notifyChannel) {
                                notifyChannel.send(`🔔 انتهت إجازة الإداري: <@${rec.user}>`);
                            }

                            // علامة أنه تم إشعار الانتهاء لتجنّب الإشعارات المتكررة
                            rec.vacation.notified = true;
                            await rec.save();
                        } catch (err) {
                            console.error("Error notifying user about vacation end:", err);
                        }
                    }
                }
            } catch (err) {
                console.error("Vacation checker error:", err);
            }
        }, 60 * 1000); // كل دقيقة
    }
};
