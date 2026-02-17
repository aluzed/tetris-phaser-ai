# Tetris avec Phaser + TypeScript + Vite

Un jeu Tetris complet et fonctionnel développé avec Phaser 3, TypeScript et Vite.

## 🎮 Fonctionnalités

- **Jeu complet de Tetris** avec toutes les 7 pièces classiques (I, O, T, S, Z, J, L)
- **Mécaniques de jeu** : rotation, mouvement, collision, élimination de lignes
- **Système de score** avec niveaux et progression de difficulté
- **Contrôles au clavier** : 
  - Flèches ← → pour déplacer
  - Flèche ↑ pour tourner
  - Flèche ↓ pour descendre
  - Espace pour mettre en pause
  - R pour redémarrer
- **Affichage en temps réel** de la prochaine pièce, score, niveau et lignes complétées
- **Interface responsive** avec design moderne
- **Pause et redémarrage** du jeu

## 🛠️ Technologies utilisées

- **Phaser 3** - Framework de jeu
- **TypeScript** - Typage statique
- **Vite** - Outil de build et serveur de développement
- **HTML/CSS** - Interface utilisateur

## 🚀 Démarrage

### Prérequis

- Node.js (version 16 ou supérieure)
- npm ou yarn

### Installation

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Ouvrir dans le navigateur
# http://localhost:5173/
```

### Build pour la production

```bash
npm run build
```

## 📦 Structure du projet

```
src/
├── game/
│   ├── constants.ts      # Constantes et types
│   ├── TetrisPieceData.ts # Données des pièces
│   └── BoardManager.ts    # Logique du jeu
├── scenes/
│   └── GameScene.ts       # Scène Phaser
├── main.ts                # Point d'entrée
└── style.css             # Styles CSS
```

## 🎯 Règles du jeu

- Les pièces tombent automatiquement
- Compléter une ligne l'efface et rapporte des points
- Le niveau augmente toutes les 10 lignes
- La vitesse de chute augmente avec le niveau
- Le jeu se termine quand les pièces atteignent le haut

## ⌨️ Contrôles

| Touche | Action |
|--------|--------|
| ← →    | Déplacer la pièce |
| ↑      | Tourner la pièce |
| ↓      | Descendre plus vite |
| Espace | Mettre en pause/reprendre |
| R      | Redémarrer le jeu |

## 🎨 Personnalisation

Vous pouvez facilement modifier les paramètres du jeu dans `src/game/constants.ts` :

- `BLOCK_SIZE` : Taille des blocs (pixels)
- `BOARD_WIDTH` : Largeur du plateau (blocs)
- `BOARD_HEIGHT` : Hauteur du plateau (blocs)
- `COLORS` : Couleurs des pièces
- `INITIAL_DROP_DELAY` : Vitesse initiale de chute

## 📄 Licence

MIT

## 🎉 Amusez-vous bien !

Un projet créé pour apprendre Phaser 3 avec TypeScript dans un environnement Vite moderne.