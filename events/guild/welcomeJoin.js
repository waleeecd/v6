const { Events } = require("discord.js");

module.exports = {
    name: Events.GuildMemberAdd,
    run: async (member, client) => {

        // روم الترحيب
        const channelId = "1365464957239427176";
        const channel = member.guild.channels.cache.get(channelId);
        if (!channel) return;

        // رقم العضو في السيرفر
        const memberCount = member.guild.memberCount;

        // معرفة مين اللي دعاه (إذا كان فيه دعوة)
        let inviterTag = "Unknown";
        try {
            const invitesBefore = client.invites?.get(member.guild.id) || [];
            const invitesAfter = await member.guild.invites.fetch();

            const usedInvite = invitesAfter.find(inv => {
                const old = invitesBefore.get(inv.code);
                return old && inv.uses > old.uses;
            });

            if (usedInvite && usedInvite.inviter) {
                inviterTag = `<@${usedInvite.inviter.id}>`;
            }
        } catch (err) {
            inviterTag = "<@1260498471119486986>"; // ثابت إذا ما اشتغل قراءة الدعوات
        }

        // تأخير 3 ثواني قبل إرسال رسالة الترحيب
        await new Promise(resolve => setTimeout(resolve, 1000));

        // إرسال رسالة الترحيب
        await channel.send({
            content: `**- Welcome To South Side ${member}
- Member Number : ${memberCount}
- Invited By : ${inviterTag} **`
        });
    }
};
