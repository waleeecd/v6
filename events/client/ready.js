const { ActivityType } = require("discord.js");
const { startInterval } = require('../games/priority.js');
const guildBase = require('../../Database/guildBase.js');

module.exports = {
  name: 'ready',
  run: async (client) => {
    console.log(`Logged in as ${client.user.tag}`)

    await client.user.setActivity('𝗗𝗜𝗦𝗖𝗢𝗥𝗗.𝗚𝗚/𝗦𝗘𝟯', { type: ActivityType.Streaming, url: 'https://www.tiktok.com/@northside_9?_t=ZS-8vfUYCTCteM&_r=1' });

    client.guilds.cache.forEach(async guild => {
      const data = await guildBase.findOne({ guild: guild.id });
      if (data && data.game === true) {
        startInterval(guild, 900000 ); 
       
      }
    });
  }
};
