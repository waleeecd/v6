const guildBase = require('../../Database/guildBase');
const userBase = require('../../Database/userBase');

/**
 * @param {string} guildId
 * @param {string} userId
 * @returns {Promise<{characterIndex: number, characterData: object}|null>}
 */
async function getActiveCharacter(guildId, userId) {
  let db = await guildBase.findOne({ guild: guildId });
  if (!db || !db.joins) return null;
  const join = db.joins.find(j => j.user === userId);
  if (!join) return null;
  let userDb = await userBase.findOne({ guild: guildId, user: userId });
  if (!userDb || !userDb.characters || !userDb.characters[join.character]) return null;
  return { characterIndex: join.character, characterData: userDb.characters[join.character] };
}

module.exports = { getActiveCharacter };
