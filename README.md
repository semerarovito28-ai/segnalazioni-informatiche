# Segnalazioni Informatiche

Applicazione web per gestire le segnalazioni informatiche e le richieste di assistenza tecnica, sviluppata con **Node.js**, **Express**, **EJS** e **MySQL**.

## Funzionalità principali

- **Dashboard in homepage**: riepilogo in tempo reale delle segnalazioni totali, prioritarie (`alta`), aperte, in lavorazione e chiuse.
- **Autenticazione sicura**: login e logout con sessioni lato server (`express-session`) e password hashate con `bcrypt`.
- **Gestione ruoli (`admin` e `user`)**:
  - `admin`: può impostare/modificare lo stato e modificare qualsiasi segnalazione.
  - `user`: crea nuove segnalazioni bloccate allo stato `aperta` e può modificare solo le proprie (senza cambiare lo stato).
- **CRUD segnalazioni**: elenco completo, vista dettaglio, creazione e modifica.
- **Interfaccia moderna e responsiva**: animazioni fluide, navbar e footer condivisi, favicon e **tema chiaro/scuro automatico** tramite `prefers-color-scheme`.

## Tecnologie utilizzate

- Node.js (CommonJS)
- Express `5`
- EJS `7`
- MySQL (`mysql2`)
- `express-session`
- `bcrypt`
- `dotenv`

## Struttura del progetto

```text
.
├── index.js                      # Server Express e definizione delle rotte
├── assistenza_informatica.sql    # Schema SQL del database e delle tabelle
├── package.json
├── src/
│   ├── database.js               # Pool di connessione MySQL
│   ├── query.js                  # Query parametrizzate sul database
│   └── password.js               # Hashing e verifica password (bcrypt)
├── view/
│   ├── homepage.ejs
│   ├── segnalazioni.ejs
│   ├── dettaglio-segnalazione.ejs
│   ├── nuova_segnalazione.ejs
│   ├── modifica_segnalazione.ejs
│   ├── login.ejs
│   ├── errore.ejs
│   ├── navbar.ejs
│   └── footer.ejs
└── public/
    └── style/
        ├── style.css
        └── favicon.ico
```

## Installazione e avvio

### 1. Clona il repository e installa le dipendenze

```bash
git clone https://github.com/semerarovito28-ai/segnalazioni-informatiche.git
cd segnalazioni-informatiche
npm install
```

### 2. Crea il database MySQL

Importa il file [assistenza_informatica.sql](assistenza_informatica.sql) nel tuo server MySQL per creare il database `assistenza_informatica` e le tabelle `utenti` e `segnalazioni`.

> **Nota sulle password:** le password nella tabella `utenti` devono essere salvate in formato hash `bcrypt`. Puoi generarle usando la funzione `hashPassword()` in `src/password.js`.

### 3. Configura il file `.env`

Crea un file `.env` nella cartella principale del progetto (già escluso da Git tramite `.gitignore`):

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=tuo_utente
DB_PASSWORD=tua_password
DB_NAME=assistenza_informatica
APP_PORT=3000
SESSION_SECRET=inserisci_una_chiave_segreta_casuale
```

### 4. Avvia il server

```bash
npm start
```

Apri il browser su `http://localhost:3000`.

## Rotte principali

| Metodo | Rotta | Accesso | Descrizione |
|---|---|---|---|
| `GET` | `/` | Pubblica | Homepage con statistiche delle segnalazioni |
| `GET` / `POST` | `/login` | Pubblica | Pagina e invio del login |
| `POST` | `/logout` | Autenticato | Logout e chiusura della sessione |
| `GET` | `/segnalazioni` | Pubblica | Elenco delle segnalazioni |
| `GET` | `/segnalazioni/:id` | Pubblica | Dettaglio di una segnalazione |
| `GET` / `POST` | `/segnalazioni/nuova` | Autenticato | Creazione nuova segnalazione |
| `GET` / `POST` | `/segnalazioni/:id/modifica` | `admin` o autore | Modifica segnalazione esistente |

## Autore

Realizzato da [Semeraro Vito](https://github.com/semerarovito28-ai).
