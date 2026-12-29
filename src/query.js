// Autore: Semeraro Vito
// GitHub: https://github.com/semerarovito28-ai
// Progetto: Segnalazioni Informatiche

const {pool} = require("./database");

// Restituisce tutte le segnalazioni
async function getSegnalazioni() {
    const [rows] = await pool.execute("SELECT * FROM segnalazioni");
    return rows;
}

// Restituisce le segnalazioni aperte
async function getSegnalazioniAperte() {
    const [rows] = await pool.execute(
      "SELECT * FROM segnalazioni WHERE stato = 'aperta'",
    );
    return rows;
}

// Restituisce le segnalazioni in lavorazione
async function getSegnalazioniInLavorazione() {
    const [rows] = await pool.execute("SELECT * FROM segnalazioni WHERE stato = 'in lavorazione'");
    return rows;
}

// Restituisce le segnalazioni chiuse
async function getSegnalazioniRisolte() {
    const [rows] = await pool.execute("SELECT * FROM segnalazioni WHERE stato = 'chiusa'");
    return rows;
}

// Restituisce le segnalazioni con una certa priorità
async function getSegnalazioniPerPriorita(priorita) {
    const [rows] = await pool.execute("SELECT * FROM segnalazioni WHERE priorita = ?", [priorita]);
    return rows;
}

// Cerca una segnalazione tramite il suo id
async function getSegnalazioniPerId(id) {
    const [rows] = await pool.execute("SELECT * FROM segnalazioni WHERE id = ?", [id]);
    return rows;
}
// Cerca un utente tramite username (usato nel login)
async function trovaPerUsername(username) {
    const [righe] = await pool.execute(`SELECT id, username, password, nome, ruolo FROM utenti WHERE username = ?`,[username]);
    return righe[0]|| null;
}

// Aggiorna una segnalazione esistente
async function modificaSegnalazione(id, titolo, categoria, descrizione, ambiente, stato, priorita) {
    const [rows] = await pool.execute(
        "UPDATE segnalazioni SET titolo = ?, categoria = ?, descrizione = ?, ambiente = ?, stato = ?, priorita = ? WHERE id = ?",
        [titolo, categoria, descrizione, ambiente, stato, priorita, id]
    );
}

// Inserisce una nuova segnalazione e restituisce l'id generato
async function creaSegnalazione(utente,titolo, categoria, descrizione, ambiente, stato, priorita) {
    const [rows] = await pool.execute(
      "INSERT INTO segnalazioni (utente_id, titolo, categoria, descrizione, ambiente, stato, priorita) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [utente,titolo, categoria, descrizione, ambiente, stato, priorita],
    );

    return rows.insertId; 
}

// Ricerca dinamica con filtri combinabili
async function cercaSegnalazioni(stato, categoria, priorita, titolo) {
    let query = "SELECT * FROM segnalazioni";
    const parametri = [];

    let iniziato = false;

    if (stato) {
        iniziato = true;
        query += " WHERE stato = ?";
        parametri.push(stato);
    }
    if (categoria) {
        if (!iniziato) {
            query += " WHERE categoria LIKE ?";
            iniziato = true;
        } else {
            query += " AND categoria LIKE ?";
        }
        parametri.push(`%${categoria}%`);
    }
    if (priorita) {
        if (!iniziato) {
            query += " WHERE priorita = ?";
            iniziato = true;
        } else {
            query += " AND priorita = ?";
        }
        parametri.push(priorita);
    }
    if (titolo) {
        if (!iniziato) {
            query += " WHERE titolo LIKE ?";
            iniziato = true;
        } else {
            query += " AND titolo LIKE ?";
        }
        parametri.push(`%${titolo}%`);
    }

    const [rows] = await pool.execute(query, parametri);
    return rows;
}

module.exports = {
  getSegnalazioni,
  getSegnalazioniAperte,
  getSegnalazioniInLavorazione,
  getSegnalazioniRisolte,
  getSegnalazioniPerPriorita,
  getSegnalazioniPerId,
  modificaSegnalazione,
  trovaPerUsername,
  creaSegnalazione,
  cercaSegnalazioni
};
    