# ISMOFlow
ISMOFlow est une application web Full Stack pour gérer les demandes administratives
(attestation de stage,relevé de notes,convention de stage...)
des étudiants ainsi qui permet d'approuver leur compte(en attente,approuvé ou rejeté)
composée de :
* **Frontend :** React + Vite
* **Backend :** Node.js + Express.js
## Comptes de démonstration
### Administrateur
* **Email :** admin@ismo.ma
* **Mot de passe :** adminpassword
### Étudiant
* **Email :** etudiant@ismo.ma
* **Mot de passe :** etudiantetudiant
---
# Prérequis
Avant de lancer l'application, assurez-vous d'avoir installé :
* Node.js (version 18 ou supérieure recommandée)
* npm
Vérifiez les versions installées :
```bash
node -v
npm -v
```
---
# Structure du projet
```text
ISMOFlow/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/
│   ├── src/
│   └── package.json
└── README.md
```
---
# Installation
## Installation des dépendances du Backend
```bash
cd backend
npm install
```
## Installation des dépendances du Frontend
```bash
cd ../frontend
npm install
```
---
# Exécution en local
L'application nécessite deux terminaux : un pour le backend et un pour le frontend.
## Démarrer le Backend
Dans un premier terminal :
```
cd backend
npm run dev
```
ou 
```
npm start
```
Le backend sera accessible sur :
```
http://localhost:3000
```
## Démarrer le Frontend
Dans un second terminal :
```bash
cd frontend
npm run dev
```
Le frontend sera accessible sur :
```text
http://localhost:5173
```
---
# Déploiement avec Docker
L'application est entièrement conteneurisée et peut être exécutée avec Docker Compose.
## Prérequis
* Docker
* Docker Compose
## Configuration
À la racine du projet, créez un fichier `.env` à partir du modèle fourni :
```bash
cp .env.docker.example .env
```
Modifiez ensuite les variables nécessaires dans le fichier `.env`.
## Démarrage des services
Depuis la racine du projet :
```bash
docker compose up --build
```
## Accès à l'application
Une fois les conteneurs démarrés :
* **Application Web :** http://localhost
* **API Backend :** http://localhost/api
* **Base de données MongoDB :** démarrée automatiquement via Docker Compose
## Arrêter les services
```bash
docker compose down
```
---
# Génération de la version de production
## Backend
```bash
cd backend
npm start
```
## Frontend
```bash
cd frontend
npm run build
```
---
# Résolution des problèmes
## S' il est impossible de se connecter ou d'accéder à l'API
Vérifiez que :
* Le backend est démarré.
* L'URL de l'API est correctement configurée.
* Les erreurs éventuelles dans les outils de développement du navigateur (F12 → Console et Réseau).
## Problèmes de dépendances
Réinstallez les dépendances :
```bash
npm install
```
## Port déjà utilisé
Modifiez le port de l'application ou arrêtez le processus qui utilise déjà ce port.
---
# Workflow de développement
1. Démarrer le backend.
2. Démarrer le frontend.
3. Ouvrir l'application dans le navigateur.
4. Effectuer les modifications nécessaires.
5. Le frontend est rechargé automatiquement grâce à Vite.
