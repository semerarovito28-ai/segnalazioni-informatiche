-- Autore: Semeraro Vito
-- GitHub: https://github.com/semerarovito28-ai
-- Progetto: Segnalazioni Informatiche

CREATE DATABASE IF NOT EXISTS assistenza_informatica CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE assistenza_informatica;
CREATE TABLE IF NOT EXISTS utenti (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nome VARCHAR(100) NOT NULL,
    ruolo ENUM('admin','user') NOT NULL DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS segnalazioni (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    utente_id INT UNSIGNED NOT NULL,
    titolo VARCHAR(150),
    categoria VARCHAR(30),
    priorita VARCHAR(20),
    stato VARCHAR(30) DEFAULT 'Aperta',
    ambiente VARCHAR(100),
    descrizione TEXT,
    data_creazione DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utente_id) REFERENCES utenti(id)
);
