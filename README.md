# 🍽️ Le Gourmet - Système de Réservation de Restaurant

Projet académique réalisé dans le cadre du **Bachelier en Informatique**.

Application web full-stack de gestion et de réservation de tables pour un restaurant :
* **Front-end :** **React 18** (Vite + Tailwind CSS) structuré en composants réutilisables.
* **Back-end :** **Node.js / Express** en **architecture 3-tiers (`Router` + `Validation` $\rightarrow$ `Service` $\rightarrow$ `Repository`)**.
* **Base de données SQL :** **SQLite** (`back/data/restaurant.sqlite`) avec schéma relationnel et requêtes SQL préparées.
* **Sécurité :** Validation des entrées avec **`class-validator`**, hachage des mots de passe avec le module natif **`crypto`** (`scryptSync` + sel aléatoire + `timingSafeEqual`), et authentification par **JWT en cookie `HttpOnly`** (`jsonwebtoken` + `cookie-parser` + `authMiddleware`).
* **Emails transactionnels :** Intégration de l'API **Brevo** (`mail.service.js`) avec aperçu Webmail intégré.

---

## 🚀 Démarrage Rapide

### Prérequis
* [Node.js](https://nodejs.org/) (version 22 recommandée pour le moteur SQLite natif `node:sqlite`)

### Option 1 : Lancer le Backend (qui sert aussi l'application React compilée)
```bash
cd back
npm install
npm start
```
Ouvrez directement **`http://localhost:5000`** dans votre navigateur.

### Option 2 : Lancer le serveur de développement React (Vite Hot-Reload)
Dans un second terminal :
```bash
cd front
npm install
npm run dev
```
L'interface React en mode développement s'ouvre sur **`http://localhost:5173`** (connectée à l'API sur le port `5000`).

---

## ⚙️ Variables d'environnement (`dotenv`) & Configuration Brevo

Le backend charge automatiquement les variables d'environnement depuis `back/.env` grâce à la librairie **`dotenv`** (`dotenv.config()` dans `back/src/index.js`). Le fichier `.env` est ignoré par Git (`.gitignore`), tandis que `back/.env.example` sert de modèle versionné.

Variables disponibles :
* `PORT` : port d'écoute du serveur Express (par défaut `5000`).
* `JWT_SECRET` : clé secrète utilisée par `jsonwebtoken` pour signer et vérifier les tokens d'authentification (valables `7d`).
* `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` : identifiants de l'API transactionnelle Brevo.

Le service [`back/src/services/mail.service.js`](back/src/services/mail.service.js) fonctionne automatiquement dans deux modes :
1. **Avec clé API Brevo (Envoi réel) :** copiez le fichier `back/.env.example` en `back/.env` et renseignez votre clé `BREVO_API_KEY` et votre adresse `BREVO_SENDER_EMAIL`. Chaque réservation, modification ou annulation envoie un véritable email HTML au client via `https://api.brevo.com/v3/smtp/email`.
2. **Sans clé API (Mode Démo automatique) :** si aucun fichier `.env` n'est présent, l'application génère quand même l'email et permet de le visualiser en un clic via l'aperçu Webmail intégré (`/api/reservations/:id/email`).

---

## 👥 Comptes de Démonstration (Espace Restaurateur)

Les mots de passe sont stockés **hachés** (`salt:hash`) dans SQLite grâce à `back/src/helpers/crypt.helper.js` :

| Nom | Email | Mot de passe (Démo) | Rôle | Permissions |
|---|---|---|---|---|
| **Mathieu Moerman** | `mathieu.moerman@restaurant.be` | `admin123` | **Admin** | Accès complet (planning, modification, ajout et suppression de tables) |
| **Sarah Vasseur** | `sarah.vasseur@restaurant.be` | `staff123` | **Staff** | Gestion du planning et modifications (plan de salle en lecture seule) |
| **Julien Mercier** | `julien.mercier@restaurant.be` | `staff123` | **Staff** | Consultation et modifications |
| **Émilie Leclerc** | `emilie.leclerc@restaurant.be` | `staff123` | **Staff** | Consultation et modifications |

---

## 📁 Structure du Projet

```text
projet_restaurant/
├── README.md               # Documentation du projet
├── back/                   # Serveur Backend (Node.js / Express)
│   ├── .env.example        # Modèle de configuration Brevo API
│   ├── data/
│   │   └── restaurant.sqlite              # Base de données relationnelle SQLite
│   ├── package.json
│   └── src/
│       ├── index.js                       # Point d'entrée Express
│       ├── database/
│       │   └── sqlite.js                  # Connexion SQLite & création des tables SQL
│       ├── helpers/
│       │   └── crypt.helper.js            # Hachage & vérification de mots de passe (crypto/scrypt)
│       ├── router/                        # Couche HTTP & Validation (class-validator)
│       │   ├── reservation.router.js
│       │   ├── reservation.validation.js
│       │   ├── tables.router.js
│       │   ├── tables.validation.js
│       │   ├── user.router.js
│       │   └── user.validation.js
│       ├── services/                      # Couche Métier (Orchestration, Brevo, Auth)
│       │   ├── mail.service.js
│       │   ├── reservation.service.js
│       │   ├── table.service.js
│       │   └── user.service.js
│       └── repository/                    # Couche Données (Requêtes SQL préparées)
│           ├── reservationMemory.repository.js
│           ├── tableMemory.repository.js
│           └── userMemory.repository.js
└── front/                  # Application Frontend (React 18 + Vite)
    ├── index.html          # Point d'entrée HTML
    ├── package.json        # Dépendances React & Vite
    ├── vite.config.js      # Configuration Vite
    └── src/
        ├── main.jsx        # Montage React
        ├── App.jsx         # Composant racine (navigation & session)
        ├── constants.js    # Constantes & utilitaires de dates
        └── components/     # Composants React modulaires
            ├── Navbar.jsx
            ├── BookingForm.jsx
            ├── ReservationLookup.jsx
            ├── AdminDashboard.jsx
            ├── LoginModal.jsx
            └── EditModal.jsx
```
