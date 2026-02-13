# Compta Maison

Application web locale (HTML/CSS/JS) pour suivre simplement les dépenses du foyer.

## Fonctionnalités

- Ajout de dépenses (date, description, catégorie, montant).
- Stockage local dans le navigateur (`localStorage`).
- Tableau des dépenses avec suppression ligne par ligne.
- Résumé du mois en cours:
  - total mensuel;
  - répartition par catégorie.

## Lancer l'application

Option simple avec Python:

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Personnalisation rapide

- Catégories: modifier le `<select>` dans `index.html`.
- Styles: modifier `styles.css`.
- Logique de calcul: modifier `renderSummary` dans `app.js`.
