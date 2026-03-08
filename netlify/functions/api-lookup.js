const { connectToDatabase } = require('./db');
const userBase = require('../../Database/userBase');
const guildBase = require('../../Database/guildBase');
const { guildID } = require('../../configs/info.json');

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  // Extract userId from path: /api/lookup/{userId}
  const segments = event.path.replace(/\/$/, '').split('/');
  const userId = segments[segments.length - 1];

  if (!/^\d{17,20}$/.test(userId)) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid Discord ID', found: false }) };
  }

  try {
    await connectToDatabase();

    const db = await userBase.findOne({ guild: guildID, user: userId });
    if (!db) {
      return { statusCode: 200, headers, body: JSON.stringify({ found: false }) };
    }

    const points = db.points || {};
    const total = (points.id || 0) + (points.gmc || 0) + (points.start_game || 0) +
      (points.join_game || 0) + (points.assistant_game || 0) + (points.take_ticket || 0) +
      (points.take_report || 0) + (points.others || 0) + (points.tf3el || 0) + (points.hire || 0);

    if (total === 0) {
      return { statusCode: 200, headers, body: JSON.stringify({ found: false }) };
    }

    // Calculate rank
    const admins = await userBase.find({ guild: guildID, 'points': { $exists: true } });
    const rankList = admins.map(a => {
      const p = a.points || {};
      const t = (p.id || 0) + (p.gmc || 0) + (p.start_game || 0) +
        (p.join_game || 0) + (p.assistant_game || 0) + (p.take_ticket || 0) +
        (p.take_report || 0) + (p.others || 0) + (p.tf3el || 0) + (p.hire || 0);
      return { userId: a.user, total: t };
    }).filter(a => a.total > 0).sort((a, b) => b.total - a.total);

    const rankIdx = rankList.findIndex(a => a.userId === userId);

    // Claimed tickets
    const guild = await guildBase.findOne({ guild: guildID });
    const tickets = (guild?.claimed || []).filter(t => t.user === userId);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        found: true,
        userId,
        points: { ...(points.toObject ? points.toObject() : points), total },
        rank: rankIdx >= 0 ? rankIdx + 1 : 0,
        totalAdmins: rankList.length,
        vacation: db.vacation || {},
        tickets
      })
    };
  } catch (err) {
    console.error('API /lookup error:', err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Internal error', found: false }) };
  }
};
