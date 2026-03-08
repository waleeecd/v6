const { connectToDatabase } = require('./db');
const userBase = require('../../Database/userBase');
const { guildID } = require('../../configs/info.json');

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  // Extract userId from path: /api/player/{userId}
  const segments = event.path.replace(/\/$/, '').split('/');
  const userId = segments[segments.length - 1];

  if (!/^\d{17,20}$/.test(userId)) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid Discord ID', found: false }) };
  }

  try {
    await connectToDatabase();

    const db = await userBase.findOne({ guild: guildID, user: userId });
    if (!db || !db.characters || db.characters.length === 0) {
      return { statusCode: 200, headers, body: JSON.stringify({ found: false }) };
    }

    const characters = db.characters.map(c => {
      const char = c.toObject ? c.toObject() : c;
      return {
        cash: char.cash || 0,
        bank: char.bank || 0,
        id: char.id || {},
        cars: char.cars || [],
        builds: char.builds || [],
        inv: (char.inv || []).map(item => {
          if (typeof item === 'string') return { name: item };
          return { name: item.name || 'غرض', quantity: item.quantity || item.amount || item.qty || 1 };
        }),
        headquarters: char.headquarters || [],
        twitter: char.twitter || '',
        clamped: char.clamped || false
      };
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ found: true, userId, characters })
    };
  } catch (err) {
    console.error('API /player error:', err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Internal error', found: false }) };
  }
};
