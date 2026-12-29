// Autore: Semeraro Vito
// GitHub: https://github.com/semerarovito28-ai
// Progetto: Segnalazioni Informatiche

const bcrypt = require("bcrypt");

// Crea l'hash della password
async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

// Confronta la password inserita con l'hash salvato nel DB
const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}

module.exports = {
    hashPassword,
    comparePassword
}