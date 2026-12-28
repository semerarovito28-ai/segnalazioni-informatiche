# Segnalazioni Informatiche

Web application for managing IT support tickets and technical assistance requests, built with **Node.js**, **Express**, **EJS**, and **MySQL**.

## Key Features

- **Homepage dashboard**: live summary of total, high-priority (`alta`), open (`aperta`), in-progress (`in lavorazione`), and closed (`chiusa`) tickets.
- **Secure authentication**: login and logout using server-side sessions (`express-session`) and `bcrypt`-hashed passwords.
- **Role-based access control (`admin` and `user`)**:
  - `admin`: can set/change ticket status and edit any ticket.
  - `user`: new tickets are locked to `aperta` status, and users can only edit their own tickets (without changing status).
- **Ticket CRUD**: full list view, detail view, creation, and editing.
- **Search & combined filtering**: filter tickets on `/segnalazioni` via `GET` query parameters (`titolo`, `categoria`, `stato`, and `priorita`), with support for combined criteria, preserved input values, and an empty-state message when no results match.
- **Modern responsive UI**: smooth animations, shared navbar and footer partials, favicon, and **automatic light/dark theme** via `prefers-color-scheme`.

## Tech Stack

- Node.js (CommonJS)
- Express `5`
- EJS `7`
- MySQL (`mysql2`)
- `express-session`
- `bcrypt`
- `dotenv`

## Project Structure

```text
.
├── index.js                      # Express server and route definitions
├── assistenza_informatica.sql    # MySQL database and tables schema
├── package.json
├── src/
│   ├── database.js               # MySQL connection pool
│   ├── query.js                  # Parameterized database queries
│   └── password.js               # Password hashing and verification (bcrypt)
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

## Setup & Installation

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/semerarovito28-ai/segnalazioni-informatiche.git
cd segnalazioni-informatiche
npm install
```

### 2. Create the MySQL database

Import [assistenza_informatica.sql](assistenza_informatica.sql) into your MySQL server to create the `assistenza_informatica` database along with the `utenti` and `segnalazioni` tables.

> **Password note:** passwords in the `utenti` table must be stored as `bcrypt` hashes. You can generate them using the `hashPassword()` helper in `src/password.js`.

### 3. Configure environment variables

Create a `.env` file in the project root :

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=assistenza_informatica
APP_PORT=3000
SESSION_SECRET=replace_with_a_random_secret_key
```

### 4. Start the server

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## Main Routes

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/` | Public | Homepage with ticket statistics |
| `GET` / `POST` | `/login` | Public | Login form and authentication |
| `POST` | `/logout` | Authenticated | Logout and destroy session |
| `GET` | `/segnalazioni` | Public | List and filter tickets (`titolo`, `categoria`, `stato`, `priorita`) |
| `GET` | `/segnalazioni/:id` | Public | Ticket detail page |
| `GET` / `POST` | `/segnalazioni/nuova` | Authenticated | Create a new ticket |
| `GET` / `POST` | `/segnalazioni/:id/modifica` | `admin` or author | Edit an existing ticket |

## Author

Built by [Semeraro Vito](https://github.com/semerarovito28-ai).
