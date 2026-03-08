const mongoose = require('mongoose');
const Blacklisted = require('../../Database/blacklisted');
const ms = require('ms');

module.exports = (client) => {
  setInterval(async () => {
    try {
      const now = Date.now();

      const expired = await Blacklisted.find({ time: { $lte: now } });

      for (const record of expired) {
        const guild = client.guilds.cache.get(record.guild);
        if (!guild) continue;

        const member = await guild.members.fetch(record.user).catch(() => null);
        if (!member) continue;

        if (record.blacklisted_roles && record.blacklisted_roles.length > 0) {
          console.log(`Removing blacklisted roles for user ${record.user}:`, record.blacklisted_roles);
          for (const roleId of record.blacklisted_roles) {
            console.log(`Removing role ${roleId} from user ${record.user}`);
            await member.roles.remove(roleId).catch((err) => {
              console.error(`Failed to remove role ${roleId} from user ${record.user}:`, err);
            });
          }
        }

        if (record.original_roles && record.original_roles.length > 0) {
          for (const roleId of record.original_roles) {
            await member.roles.add(roleId).catch(() => null);
          }
        }

        await Blacklisted.deleteOne({ _id: record._id });

        try {
          await member.send('تم فك المخالفة الخاصة بك تلقائياً بعد انتهاء المدة.');
        } catch (error) {
          
        }

      }
    } catch (error) {
      console.error('Error in auto unblacklist task:', error);
    }
  }, 60 * 1000); 
};
