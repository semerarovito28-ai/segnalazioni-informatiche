// Autore: Semeraro Vito
// GitHub: https://github.com/semerarovito28-ai
// Progetto: Segnalazioni Informatiche

const express = require("express");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { test_connessione, chiudiConnessioni } = require("./src/database");
const {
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
} = require("./src/query");
const { comparePassword } = require("./src/password");
const session = require("express-session");

const app = express();
const PORTA = Number(process.env.APP_PORT || 3000);


// Configurazione view engine, file statici e sessione
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "view"));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    name: "assistenza_informatica.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 30
    }
  }));
// Rende l'utente loggato disponibile in tutte le pagine EJS
app.use((req, res, next) => {
  res.locals.utente = req.session.utente || null;
  next();
});
app.use(express.urlencoded({ extended: false }));

// Homepage con il riepilogo delle segnalazioni
app.get("/", async (req, res,next) => {
  try {
    const segnalazioni = await getSegnalazioni();
    const segnalazioni_aperte = await getSegnalazioniAperte();
    const segnalazioni_lavorazione = await getSegnalazioniInLavorazione();
    const segnalazioni_risolte = await getSegnalazioniRisolte();
    const segnalazioni_priorita = await getSegnalazioniPerPriorita("alta");
    res.render("homepage", {
      num_segnalazioni: segnalazioni.length,
      segnalazioni_aperte: segnalazioni_aperte.length,
      segnalazioni_lavorazione: segnalazioni_lavorazione.length,
      segnalazioni_risolte: segnalazioni_risolte.length,
      segnalazioni_priorita: segnalazioni_priorita.length,
    });
  } catch (error) {
    next(error);
  }
});

// Gestione login
app.get("/login", (req, res) => {
  if (req.session.utente) {
    return res.redirect("/");
  }
  res.render("login", { error: null });
});

app.post("/login", async (req, res,next) => {
  try {
    const username = typeof req.body.username === "string"? req.body.username.trim(): "";
    const password = typeof req.body.password === "string"? req.body.password: "";

    if (!username || !password) {
      return res.render("login", { error: "Inserisci username e password" });
    }

    const utente = await trovaPerUsername(username);
    if (!utente) {
      return res.status(400).render("login", { error: "Username o password errati" });
    }

    const passwordCorretta = await comparePassword(password, utente.password);
    if (!passwordCorretta) {
      return res.status(400).render("login", { error: "Username o password errati" });
    }
    req.session.regenerate((err) => {
      if(err)return next(err);

      req.session.utente = {
        id: utente.id,
        username: utente.username,
        nome: utente.nome,
        ruolo: utente.ruolo
      };

      req.session.save((err) => {
        if(err)return next(err);
        res.redirect("/");
      });
    });
  } catch (error) {
    next(error);
  }
});

// Logout e chiusura della sessione
app.post("/logout",richiediLogin, (req, res, next) => {
  req.session.destroy((err) => {
    if(err)return next(err);

    res.clearCookie("assistenza_informatica.sid", { path: "/" });
    res.redirect("/");
  });
});

// Elenco segnalazioni con ricerca e filtri (GET)
app.get("/segnalazioni", async (req, res,next) => {
  try {
    const statiValidi = ["aperta", "in lavorazione", "chiusa"];
    const prioritaValide = ["bassa", "media", "alta"];

    const stato = typeof req.query.stato === "string" ? req.query.stato.trim() : "";
    const categoria = typeof req.query.categoria === "string" ? req.query.categoria.trim() : "";
    const priorita = typeof req.query.priorita === "string" ? req.query.priorita.trim() : "";
    const titolo = typeof req.query.titolo === "string" ? req.query.titolo.trim() : "";

    const filtri = {
      stato: statiValidi.includes(stato) ? stato : "",
      categoria,
      priorita: prioritaValide.includes(priorita) ? priorita : "",
      titolo
    };

    const segnalazioni = await cercaSegnalazioni(filtri.stato, filtri.categoria, filtri.priorita, filtri.titolo);
    res.render("segnalazioni", { segnalazioni, filtri });
  } catch (error) {
    next(error);
  }
});

// Creazione nuova segnalazione (solo utenti loggati)
app.get("/segnalazioni/nuova",richiediLogin, (req, res) => {
  res.render("nuova_segnalazione", { errore: null, segnalazione: null });
});

app.post("/segnalazioni/nuova",richiediLogin, async (req, res,next) => {
  try{
    const titolo = typeof req.body.titolo === "string" ? req.body.titolo.trim() : "";
    const categoria = typeof req.body.categoria === "string" ? req.body.categoria.trim() : "";
    const descrizione = typeof req.body.descrizione === "string" ? req.body.descrizione.trim() : "";
    const ambiente = typeof req.body.ambiente === "string" ? req.body.ambiente.trim() : "";
    const stato = req.session.utente.ruolo === "admin" && typeof req.body.stato === "string"? req.body.stato.trim(): "aperta";
    const priorita = typeof req.body.priorita === "string" ? req.body.priorita.trim() : "";

    if (!titolo || !categoria || !descrizione || !ambiente || !stato || !priorita) {
      return res.status(400).render("nuova_segnalazione", { errore: "Compila tutti i campi obbligatori.", segnalazione: {titolo,categoria,descrizione,ambiente,stato,priorita} });
    }

    const statiValidi = ["aperta", "in lavorazione", "chiusa"];
    const prioritaValide = ["bassa", "media", "alta"];

    if (!statiValidi.includes(stato) || !prioritaValide.includes(priorita)) {
      stato = statiValidi.includes(stato) ? stato : "aperta";
      priorita = prioritaValide.includes(priorita) ? priorita : "bassa";
      return res.status(400).render("nuova_segnalazione", { errore: "Stato o priorità non validi.", segnalazione: {titolo,categoria,descrizione,ambiente,stato,priorita} });
    }

    const nuovoId = await creaSegnalazione(req.session.utente.id, titolo,categoria,descrizione,ambiente,stato,priorita);
    res.redirect(`/segnalazioni/${nuovoId}`);
  } catch (error) {
    next(error);
  }
});

// Dettaglio di una singola segnalazione
app.get("/segnalazioni/:id", async (req, res,next) => {
  try{
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 0) {
      return res.status(404).render("errore", { errore: "ID segnalazione non valido" });
    }
    const segnalazioni = await getSegnalazioniPerId(id);
    if (segnalazioni.length === 0) {
      res.status(404).render("errore", { errore: "Segnalazione non trovata" });
      return;
    }
    res.render("dettaglio-segnalazione", { segnalazione: segnalazioni[0] });
  } catch (error) {
    next(error);
  }
});

// Modifica segnalazione (admin o autore)
app.get("/segnalazioni/:id/modifica",richiediLogin,async (req, res,next) => {
  try{ 
    const id = Number(req.params.id);
     if (!Number.isInteger(id) || id < 0) {
       return res.status(404).render("errore", { errore: "ID segnalazione non valido" });
     }

    const segnalazioni = await getSegnalazioniPerId(id);
    if (segnalazioni.length === 0) {
      res.status(404).render("errore", { errore: "Segnalazione non trovata" });
    } else if (req.session.utente.ruolo === "admin" ||(req.session.utente.ruolo === "user" &&segnalazioni[0].utente_id === req.session.utente.id)
    ) {
      res.render("modifica_segnalazione", {
        segnalazione: segnalazioni[0],
        errore: null,
      });
    } else {
      res.status(403).render("errore", { errore: "Accesso non consentito" });
    }
  }catch (error) {
    next(error);
  }
});

app.post("/segnalazioni/:id/modifica",richiediLogin,async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 0) {
        return res.status(400).render("errore", { errore: "ID segnalazione non valido" });
      }

      const segnalazioni = await getSegnalazioniPerId(id);
      if (segnalazioni.length === 0) {
        return res.status(404).render("errore", { errore: "Segnalazione non trovata" });
      }

      if (req.session.utente.ruolo === "admin" ||(req.session.utente.ruolo === "user" &&  segnalazioni[0].utente_id === req.session.utente.id)) {
        const titolo = typeof req.body.titolo === "string" ? req.body.titolo.trim() : "";
        const categoria =typeof req.body.categoria === "string"? req.body.categoria.trim(): "";
        const descrizione =typeof req.body.descrizione === "string" ? req.body.descrizione.trim(): "";
        const ambiente = typeof req.body.ambiente === "string" ? req.body.ambiente.trim() : "";
        const stato = req.session.utente.ruolo === "admin" && typeof req.body.stato === "string"? req.body.stato.trim(): segnalazioni[0].stato;
        const priorita = typeof req.body.priorita === "string" ? req.body.priorita.trim() : "";

        if (!titolo ||!categoria ||!descrizione || !ambiente || !stato || !priorita) {
          return res.status(400).render("modifica_segnalazione", {
            errore: "Compila tutti i campi obbligatori.",
            segnalazione: { 
              id: segnalazioni[0].id,
              titolo,
              categoria,
              descrizione,
              ambiente,
              stato,
              priorita
            }
          });
        }

        const statiValidi = ["aperta", "in lavorazione", "chiusa"];
        const prioritaValide = ["bassa", "media", "alta"];

        if (!statiValidi.includes(stato) ||!prioritaValide.includes(priorita)) {
          return res.status(400).render("modifica_segnalazione", {
            errore: "Stato o priorità non validi.",
            segnalazione: {
              id: segnalazioni[0].id,
              titolo,
              categoria,
              descrizione,
              ambiente,
              stato,
              priorita
            }
          });
        }

        await modificaSegnalazione( id, titolo, categoria, descrizione, ambiente, stato, priorita);
        res.redirect(`/segnalazioni/${id}`);
      } else {
        res.status(403).render("errore", { errore: "Accesso non consentito" });
      }
    } catch (err) {
      next(err);
    }
  },
);

// Pagina non trovata (404)
app.use((req, res) => {
  res.status(404).render("errore", { errore: "Pagina non trovata" });
});

// Gestore errori generale (500)
app.use((errore, req, res, next) => {
  console.error("Errore non gestito:", errore);
  if (res.headersSent) {
    return next(errore);
  }
  res.status(500).render("errore", { errore: "Errore interno del server" });
});


// Verifica connessione al DB e avvia il server
async function avviaServer() {
  try {
    await test_connessione();
    app.listen(PORTA, () => {
      console.log(`Sito disponibile su http://localhost:${PORTA}`);
      console.log("Connessione al database verificata.");
    });
  } catch (errore) {
    console.error("Impossibile collegarsi al database.");
    console.error("errore "+errore.message);
    await chiudiConnessioni();
    process.exitCode = 1;
  }
}

// Middleware per proteggere le rotte che richiedono il login
function richiediLogin(req, res, next) {
  if (!req.session.utente) {
    return res.redirect("/login");
  }
  next();
}

avviaServer();