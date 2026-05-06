const { Client } = require('pg');
require('dotenv').config();

let client;

function getClient() {
  if (!client) {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is not set');
    }

    const url = new URL(databaseUrl);

    client = new Client({
      host: url.hostname,
      port: parseInt(url.port),
      database: url.pathname.slice(1),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
      keepAlive: true
    });
  }

  return client;
}

async function connectDB() {
  const db = getClient();
  if (db._connected) return db;
  await db.connect();
  db._connected = true;
  return db;
}

async function query(sql, params) {
  const db = await connectDB();
  return db.query(sql, params);
}

async function checkHealth() {
  try {
    const result = await query('SELECT NOW() as time');
    return {
      status: 'ok',
      database: 'connected',
      timestamp: result.rows[0].time
    };
  } catch (error) {
    return {
      status: 'error',
      database: 'disconnected',
      error: error.message
    };
  }
}

async function closeDB() {
  if (client && client._connected) {
    await client.end();
    client._connected = false;
  }
}

process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});

module.exports = {
  connectDB,
  query,
  checkHealth,
  closeDB,
  getClient
};
