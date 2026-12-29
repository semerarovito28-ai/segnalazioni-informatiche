// Autore: Semeraro Vito
// GitHub: https://github.com/semerarovito28-ai
// Progetto: Segnalazioni Informatiche

const mysql = require("mysql2/promise");

// Pool di connessioni MySQL letto dalle variabili d'ambiente
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Controlla che il database sia raggiungibile
async function test_connessione() {
  const connessione = await pool.getConnection();
  try {
    await connessione.execute("SELECT 1");
  } finally {
    connessione.release();
  }
}

// Chiude il pool di connessioni
async function chiudiConnessioni() {
  await pool.end();
}

module.exports = {
  pool,
  test_connessione,
  chiudiConnessioni
};