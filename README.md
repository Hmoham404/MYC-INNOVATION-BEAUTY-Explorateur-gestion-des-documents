# Naoures — Explorateur de documents (Node.js + Express + HTML)

Cette application web permet d'explorer et de gérer les documents dans :

Par défaut (si tu mets ton dossier dans le projet) :

`<projet>\public\Naoures`

ou via variable `BASE_DIR` (ex: `C:\Users\DELL\Desktop\Naoures\Naoures`).

## Fonctionnalités

- **Backend Express (port 3000)**
  - `GET /api/explore?path=` : explorer un dossier (chemin relatif)
  - `GET /api/stats` : statistiques (fichiers, dossiers, taille, dernière analyse)
  - `GET /api/download?path=` : téléchargement d'un fichier
  - `GET /files/<relPath>` : servir les fichiers pour la prévisualisation (PDF / images / texte)
- **Frontend**
  - UI moderne, couleur primaire **#9b2c2c**
  - Google Font **Inter**
  - Icônes **Font Awesome**
  - Barre de langues avec drapeaux via **flag-icons**
  - KPIs + fil d'Ariane + recherche temps réel
  - Tableau avec badges/types, tailles formatées, dates de modification
  - Modal de prévisualisation (PDF, images, texte)

## Installation & lancement

Dans le dossier du projet :

```bash
npm install
npm start
```

Puis ouvrir `http://localhost:3000`.

## Configuration (prêt pour hosting)

Le serveur utilise maintenant des variables d'environnement :

- `PORT` : port du serveur (par défaut 3000)
- `BASE_DIR` : dossier racine à explorer

Exemple (PowerShell) :

```powershell
$env:BASE_DIR="C:\Users\DELL\Desktop\Naoures\Naoures"
$env:PORT=3000
npm start
```

Ou copie `.env.example` en `.env` et utilise ton outil d'hébergement pour injecter les variables.

## Déploiement (Railway/Render/VPS)

- **Build**: `npm install`
- **Start**: `npm start`
- **Variables**: `BASE_DIR` (obligatoire en ligne), `PORT` (fourni par la plateforme)

> En ligne, `BASE_DIR` doit pointer vers un dossier existant **sur le serveur** (pas ton PC local).

## Déploiement sur Vercel

Important : sur Vercel, l'app ne peut lire que les fichiers **déployés** (le filesystem est éphémère).  
Donc pour explorer des documents sur Vercel, tu dois mettre tes documents dans :

`public/Naoures/`

Étapes :

- Installe Vercel CLI : `npm i -g vercel`
- Dans le projet : `vercel`
- Puis `vercel --prod`

Variables d'environnement (Vercel Project Settings → Environment Variables) :

- `BASE_DIR`: laisse vide (par défaut `public/Naoures`) ou mets `BASE_DIR=/var/task/public/Naoures` si nécessaire.

## Notes sécurité

Les paramètres `path` sont **normalisés** et toute tentative de sortie du dossier de base (`..`, chemins absolus, traversal) est refusée.

"# MYC-INNOVATION-BEAUTY-Explorateur-gestion-des-documents" 
