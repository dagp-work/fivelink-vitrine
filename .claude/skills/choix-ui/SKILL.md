---
name: choix-ui
description: Choisit les bonnes bibliothèques de composants et d'animation (shadcn/ui, Magic UI, React Bits, Aceternity, Uiverse, GSAP, Motion, 21st.dev…) selon la pile technique du projet et le type de site, et dit comment les combiner avec Impeccable et Taste Skill sans conflit. À consulter avant d'ajouter un composant tout fait, une animation, un effet visuel ou une bibliothèque d'interface à un projet, ou quand on demande « quelle librairie UI », « ajoute une animation », « un effet sympa », « un composant plus joli ».
---

# Choix UI : les bons ingrédients selon le projet

Objectif : ne jamais empiler les bibliothèques. Un projet = **une** base de composants, **une** bibliothèque d'animation au plus, **une** source d'effets au plus. Chaque ajout se justifie par un besoin de la page, pas par la mode.

## Étape 1 : identifier la pile du projet

Lire `package.json` et la structure avant de proposer quoi que ce soit.

| Indice | Pile |
|---|---|
| `react` dans les dépendances (Vite, Next.js…) | **React** |
| `@11ty/eleventy`, fichiers `.njk`, Alpine.js, HTML statique | **Sans React** |
| `tailwindcss` présent, et sa version (3 ou 4) | conditionne shadcn/ui |

Les bibliothèques React ne s'utilisent **jamais** dans un projet sans React : ne pas ajouter React pour un seul composant.

## Étape 2 : choisir dans la bonne colonne

| Besoin | Projet **sans React** (ex. autoflowgp-site) | Projet **React** (ex. fivelink-vitrine) |
|---|---|---|
| Base de composants (boutons, formulaires, dialogues) | Composants maison du projet + Tailwind | **shadcn/ui** (exige Tailwind ; l'ajouter d'abord s'il manque) |
| Animation (apparition, défilement, transitions) | **GSAP** (JavaScript pur, gratuit avec ses extensions) | **Motion** (`motion/react`) |
| Effets « wow » ponctuels | **Uiverse** (HTML/CSS à copier ; qualité inégale, relire et adapter aux couleurs du projet) | **Magic UI** *ou* **React Bits** : un seul des deux par projet |
| Chercher un composant précis | 21st.dev comme moteur de recherche, puis copier à la main en HTML/CSS | **21st.dev** (catalogue qui regroupe plusieurs bibliothèques) |

Règles de combinaison :
- **GSAP ou Motion, jamais les deux** dans le même projet.
- **Magic UI ou React Bits, jamais les deux.**
- Tout composant copié reprend les couleurs, polices et espacements du projet (charte de la marque si elle existe). Un composant qui garde son style d'origine est un corps étranger.

## Étape 3 : adapter au type de site

| Type de site | Effets autorisés |
|---|---|
| Commerce local, restaurant, salon, service aux personnes, artisan | Photos, typographie, micro-animations discrètes au survol. **Pas** de rayons lumineux, paillettes, halos, fonds animés. |
| Logiciel, application, outil tech, IA, jeu vidéo | Effets plus poussés acceptés, avec mesure : un ou deux moments forts par page. |

## Les outils à écarter

- **Aceternity UI** : ses effets signature (rayons, paillettes, halos, dégradés animés) donnent le look « généré par une IA ». À n'utiliser qu'exceptionnellement, sur une page tech ou jeu vidéo, et jamais avec Taste Skill sans l'accord d'Axel.
- **Rare UI** : redondant avec Magic UI et React Bits, projet d'un seul développeur.
- **Fluid Functionalism** : exige shadcn/ui et Tailwind 4 ; à reconsidérer seulement si un projet a déjà cette base.
- **UI Skills** (216 skills) : ne pas l'installer en bloc, cela ajouterait un troisième avis de design. Un skill précis peut entrer dans la bibliothèque du hub si un besoin réel apparaît.

## Avec les skills de design

- **Impeccable** et **Taste Skill** donnent la direction ; `choix-ui` ne choisit que les ingrédients techniques.
- Si le projet utilise **Taste Skill** : il a ses propres composants (`assets/components/fx-*`) et sa propre couche d'animation. Les utiliser en priorité ; n'ajouter ni GSAP, ni Motion, ni bibliothèque d'effets sans l'accord d'Axel, pour éviter les conflits.
- Si le projet utilise **Impeccable** : ajouter l'ingrédient choisi, puis lancer une critique Impeccable de la page.

## Avant d'ajouter une bibliothèque

1. Dire en une phrase quel besoin de la page elle couvre et pourquoi le projet ne le couvre pas déjà.
2. Vérifier sa licence et sa documentation à jour sur son site officiel (les commandes d'installation changent).
3. Ajouter seulement les composants utilisés, pas toute la bibliothèque.
4. Vérifier le poids de la page et l'affichage sur téléphone après l'ajout.
