# Décisions à trancher — réunion collaborateur

Préparé le 2026-08-07, après les Phases 1, 3 et 4.

Chaque point suit la même structure : **la question**, **l'enjeu**, **ma proposition**, et **ce qui se passe si on ne tranche pas**. Les propositions sont là pour ouvrir la discussion, pas pour la clore.

---

## Résumé — par ordre d'urgence

| # | Sujet | Pourquoi maintenant |
|---|---|---|
| 1 | **Formule d'équilibrage — problème d'échelle** | La formule actuelle ne fait pas ce qu'elle prétend faire |
| 2 | **Barème de sanctions** | Bloque la Phase 5, et le barème actuel risque de vider l'app |
| 3 | **Seuils de paliers** | Actuellement `null` — aucun palier ne peut s'afficher |
| 4 | **Score comportemental initial** | Détermine si le score peut monter ou seulement descendre |
| 5 | Conversion questionnaire → μ | Bloque la Phase 2 |
| 6 | Visibilité des notes post-match | Choix produit, pas technique |
| 7 | Clarifications sur le brief | 16 ou 18 tables, nature des créneaux |
| 8 | Budget | Apple 99 €/an, plans Supabase et Expo |

---

# 1. Formule d'équilibrage — un problème d'échelle

## La question

Le brief définit le coût d'une répartition d'équipes ainsi :

```
score = |μ_moy_A − μ_moy_B| + λ × (variance_A + variance_B)
```

avec `balancing_lambda = 1.0`.

## L'enjeu

**Les deux termes ne sont pas dans la même unité, et l'écart est de deux ordres de grandeur.**

Un exemple concret. Deux équipes plausibles :

```
Équipe A : 1450, 1500, 1520, 1560, 1600   →  μ moyen 1526
Équipe B : 1430, 1480, 1540, 1580, 1610   →  μ moyen 1528

|Δμ|                    ≈  2
variance_A + variance_B ≈  6 800
```

Avec λ = 1.0, le score vaut `2 + 6 800`. Le déséquilibre entre équipes pèse **0,03 %** du total. Autrement dit, l'algorithme ne cherche plus du tout à équilibrer les équipes : il minimise uniquement l'hétérogénéité interne, et le critère principal devient invisible.

Ce n'est pas un réglage discutable, c'est un défaut de construction : une variance s'exprime en μ², une différence de moyennes en μ.

## Ma proposition

**Utiliser l'écart-type plutôt que la variance :**

```
score = |μ_moy_A − μ_moy_B| + λ × (σ_A + σ_B)
```

Les deux termes reviennent alors en unités de μ. Sur le même exemple : `2 + 1.0 × 116`. λ = 1.0 devient un arbitrage réel entre « équipes équilibrées entre elles » et « équipes homogènes en interne », et se règle intuitivement — λ = 0 ignore l'homogénéité, λ = 2 la privilégie fortement.

*Variante si vous préférez garder la variance :* λ doit alors valoir environ **0,015**, ce qui rend le paramètre beaucoup moins lisible.

## Si on ne tranche pas

L'équilibrage de la Phase 6 produira des équipes homogènes mais potentiellement très déséquilibrées entre elles — exactement l'inverse de l'objectif. Le défaut serait difficile à repérer, puisque l'algorithme fonctionnerait sans erreur.

---

# 2. Barème de sanctions

## La question

Le brief fixe `penalty_schedule` à :

```
1re infraction  →  avertissement
2e  infraction  →  30 jours de suspension
3e  infraction  →  90 jours
```

avec remise à zéro du compteur après 180 jours (`penalty_reset_days`).

## L'enjeu

**Trente jours à la deuxième infraction, c'est une exclusion de fait.**

Un joueur qui se désiste deux fois en six mois — un imprévu professionnel, un enfant malade — perd l'accès à l'application pendant un mois. En pratique, il ne revient pas.

Le problème dépasse le cas individuel. Une application de foot à 5 a besoin de **densité** : il faut dix joueurs compatibles, disponibles au même créneau, sur le même terrain. Chaque joueur suspendu dégrade la qualité du matching pour tous les autres. Un barème sévère se retourne contre l'ensemble des utilisateurs.

Il y a un second point : le brief traite le **désistement** et le **no-show** à égalité. Ils ne coûtent pourtant pas la même chose. Un désistement à T−5h laisse une chance de reformer un groupe et libère la soirée des autres. Un no-show à T=0 laisse neuf personnes sur un terrain à quatre contre cinq.

## Ma proposition

**Un barème plus progressif, sur quatre paliers :**

```
1re  →  avertissement
2e   →  7 jours
3e   →  30 jours
4e   →  90 jours
```

**Et une distinction par gravité :**

| Comportement | Poids |
|---|---|
| Désistement avant T−4h (avec préavis) | 1 point |
| Désistement après le verrouillage | 2 points |
| No-show | 3 points |

Le palier s'applique alors sur le total de points, pas sur le nombre d'incidents. Un no-show isolé (3 points) pèse plus qu'un désistement avec préavis répété trois fois.

Avec ce barème, `penalty_reset_days = 180` reste cohérent. Avec le barème d'origine, il faudrait le descendre à 90.

## Si on ne tranche pas

La Phase 5 code `withdrawAfterConfirmation`, qui applique la sanction. On peut développer avec les valeurs par défaut — elles sont en base, pas dans le code — mais changer la **structure** (points pondérés plutôt que compteur simple) après coup demanderait une migration et une reprise de la fonction.

C'est le seul point de cette liste dont la structure, et pas seulement la valeur, dépend de votre décision.

---

# 3. Seuils de paliers

## La question

`palier_thresholds` vaut aujourd'hui `{"hysteresis": 25, "seuils": null}`. Les seuils n'ont jamais été fixés. Combien de paliers, et à quels μ ?

## L'enjeu

Sans seuils, `computePalier` ne peut rien renvoyer et aucun palier ne s'affiche. C'est le seul paramètre ouvert qui **bloque une fonctionnalité entière** plutôt que d'en ajuster le comportement.

Difficulté de fond : les bons seuils dépendent de la distribution réelle des joueurs, qu'on ne connaîtra pas avant plusieurs centaines d'inscrits. Les fixer aujourd'hui, c'est deviner.

## Ma proposition

**Cinq paliers, seuils provisoires :**

```
< 1300          Palier 1
1300 – 1449     Palier 2
1450 – 1599     Palier 3    ← μ initial 1500
1600 – 1749     Palier 4
≥ 1750          Palier 5
```

Trois paliers seraient trop grossiers pour donner un sentiment de progression ; sept trop fins pour être lisibles. Cinq est le compromis habituel.

**Et surtout : prévoir un recalibrage.** Ces seuils devraient être recalculés sur les **percentiles réels** une fois quelques centaines de joueurs inscrits — par exemple 10 / 30 / 70 / 90 %. C'est précisément ce que permet `system_config` : la recalibration sera une mise à jour de ligne, sans migration ni redéploiement.

Les **noms** des paliers restent à définir. C'est un choix de marque plus que de technique, et il mérite votre avis à tous les deux.

## Si on ne tranche pas

L'affichage du palier reste indisponible. Le calcul Glicko-2 fonctionne quand même : le μ est calculé et stocké, seule sa traduction en palier manque.

---

# 4. Score comportemental initial

## La question

J'ai fixé `behavior_score` à **100** par défaut, sur une échelle 0-100. Le brief ne le précisait pas.

## L'enjeu

À 100, le score ne peut que **descendre**. Un nouveau joueur démarre au maximum, ce qui pose deux problèmes.

D'abord, il n'y a aucune récompense possible : bien se comporter ne fait rien gagner, seulement éviter de perdre. Or `awardBadges` et la valorisation du bon comportement font partie du projet.

Ensuite, un nouveau venu inconnu est traité comme un joueur exemplaire ayant fait ses preuves sur cinquante matchs. C'est incohérent avec l'esprit du système de placement, où l'on assume qu'on ne sait rien d'un nouveau joueur.

## Ma proposition

**Démarrer à 75.**

Avec les seuils `behavior_categories` à 35 / 65, un nouveau joueur se situe confortablement dans le palier supérieur — il n'est pas pénalisé — mais dispose de 25 points de marge de progression.

Cohérence supplémentaire : Glicko-2 démarre à 1500 avec une incertitude maximale, précisément parce qu'on ne sait rien. Le comportement mérite le même traitement.

## Si on ne tranche pas

Modifiable par migration plus tard, mais il faudra alors décider quoi faire des joueurs existants — les recalculer ou les laisser à 100 ? Autant trancher avant les premiers utilisateurs.

---

# 5. Conversion questionnaire → μ initial

## La question

`onboarding_mu_mapping` prévoit une conversion linéaire du score du questionnaire (0-100) vers μ **1100-1900**.

## L'enjeu

Un intervalle de 800 points de μ, c'est considérable : entre 1100 et 1900, le joueur fort gagne contre le faible dans plus de 99 % des cas. Fonder un tel écart sur une **auto-évaluation** est risqué — les gens se jugent mal, dans les deux sens, et un débutant qui se surestime gâchera le match de neuf personnes.

La réponse dépend entièrement de ce que demandent les 5 questions. « Note ton niveau sur 10 » et « Depuis combien d'années joues-tu en compétition ? » n'ont pas la même fiabilité.

## Ma proposition

**Resserrer à 1300-1700**, soit ±200 autour de 1500.

Les 5 matchs de placement font le vrai travail : avec un RD initial de 350, le μ bouge très vite — plus de 100 points sur un seul match. Un joueur mal placé au départ se recale en deux ou trois rencontres. À l'inverse, un joueur placé à tort à 1100 subira plusieurs matchs déséquilibrés avant d'être rattrapé, et ces matchs sont gâchés pour tout le monde.

**Question préalable pour vous deux :** quelles sont les 5 questions ? Si elles portent sur des faits vérifiables (années de pratique, niveau de compétition, fréquence de jeu) plutôt que sur une auto-évaluation, l'intervalle large redevient défendable.

## Si on ne tranche pas

Bloque la Phase 2 : `computeInitialRating` a besoin de cette conversion, et le questionnaire ne peut pas être écrit sans savoir ce qu'il mesure.

---

# 6. Visibilité des notes post-match

## La question

En construisant la base, j'ai décidé qu'un joueur voit les notes qu'il a **données**, jamais celles qu'il a **reçues**. Le brief ne tranchait pas.

## L'enjeu

C'est un arbitrage entre honnêteté de la notation et transparence.

**Masquer les notes reçues** préserve la sincérité : personne ne craint de représailles, et on évite les échanges de bons procédés. C'est le choix d'Uber et de BlaBlaCar pour les notes individuelles.

**Les montrer** permet de comprendre pourquoi son score baisse, et de corriger son comportement. Mais dans un groupe de dix personnes, une note négative est souvent attribuable — surtout si l'on ne joue qu'avec cinq coéquipiers.

## Ma proposition

**Garder les notes reçues masquées, mais rendre le score visible.**

Le joueur voit son `behavior_score` et son palier évoluer. Il sait donc s'il descend, sans pouvoir désigner qui l'a mal noté. On conserve la sincérité tout en donnant un signal actionnable.

Complément possible : lorsqu'un score franchit un seuil vers le bas, un message explicite l'informe et rappelle les critères. Le joueur comprend sans savoir de qui vient la note.

## Si on ne tranche pas

Facile à changer — c'est une policy RLS d'une dizaine de lignes. Aucune urgence, mais le sujet ressort en Phase 9.

---

# 7. Clarifications sur le brief

## 7.1 — Seize ou dix-huit tables ?

Le brief annonce « 16 tables » et en énumère 18. J'ai implémenté les 18 nommées.

**Question :** erreur de comptage, ou deux tables devaient-elles fusionner ? Les candidates les plus plausibles seraient `search_venues` + `search_slots`, ou `behavior_reports` + `post_match_ratings`.

**Mon avis :** garder 18. Les fusionner mélangerait des choses de natures différentes — un signalement est un acte de modération, une note est une évaluation continue.

## 7.2 — Les créneaux de recherche sont-ils datés ou récurrents ?

`player_availabilities` est **récurrent** (jour 0-6 × heure 8-23). J'ai modélisé `search_slots` en créneaux **datés** (`timestamptz`).

**Ma justification :** une recherche vit 72 h et vise des matchs concrets. « Mardi 20h » sans date serait ambigu dès que la recherche chevauche deux semaines.

L'application dérive automatiquement les créneaux datés depuis les disponibilités récurrentes, en excluant les 6 prochaines heures — c'est déjà implémenté et fonctionnel.

**À confirmer :** est-ce bien l'intention ?

## 7.3 — Échelle de notation post-match

J'ai retenu **1 à 5**, non spécifié dans le brief. Une échelle sur 5 est familière et suffisamment fine. À confirmer, notamment si le score comportemental 0-100 doit s'en déduire par une formule particulière.

---

# 8. Budget

## 8.1 — Compte Apple Developer, 99 €/an

**Obligatoire à terme, pas immédiatement.** Point important : Apple impose Sign in with Apple à toute application proposant un autre connecteur social. Choisir « Google seulement » pour économiser n'est donc pas une option viable pour la publication.

Ce qu'il débloque : Sign in with Apple, TestFlight, l'App Store, les dev builds — et le test sur iPhone, aujourd'hui impossible car l'Expo Go compatible SDK 57 est encore en validation chez Apple.

**Recommandation :** souscrire avant d'attaquer la Phase 2, en comptant 24 à 48 h de validation.

## 8.2 — Supabase

Le plan gratuit limite à **2 projets actifs par organisation**. Un seul projet existe aujourd'hui, `sajoo-dev`. `sajoo-staging` et `sajoo-prod` imposeront un plan payant, mais seulement au moment du déploiement.

## 8.3 — Expo / EAS

Le plan gratuit couvre le développement. Les compilations iOS cloud ont un quota mensuel. **Elles ne sont pas optionnelles ici** : le MacBook Pro 2017 ne peut pas installer un Xcode assez récent pour soumettre à l'App Store — le plafond matériel est sous le plancher d'Apple. C'est une dépendance structurelle du projet, à connaître.

## 8.4 — Google Play Console

25 $ une fois, uniquement pour la publication Android. Sans objet avant la Phase 12.

---

# Annexe — valeurs actuellement en base

Tout ceci est modifiable par une simple mise à jour de ligne dans `system_config`, sans migration ni redéploiement.

| Clé | Valeur actuelle | Statut |
|---|---|---|
| `onboarding_mu_mapping` | linéaire 0-100 → 1100-1900 | ouvert — cf. §5 |
| `team_weighting_criterion` | `rd_inverse` | ouvert — pas d'objection de ma part |
| `rebalance_threshold_mu` | 150 | ouvert — raisonnable |
| `penalty_schedule` | 1: avertissement · 2: 30j · 3: 90j | ouvert — cf. §2 |
| `penalty_reset_days` | 180 | ouvert — cf. §2 |
| `behavior_categories` | 3 paliers, seuils 35 / 65 | ouvert — cf. §4 |
| `rd_inactivity_job` | quotidien · 30j · +25 · plafond 350 | ouvert — conforme aux usages Glicko |
| `palier_thresholds` | hystérésis 25, seuils **null** | ouvert — cf. §3, **bloquant** |
| `balancing_lambda` | 1.0 | ouvert — cf. §1, **la formule est à revoir** |
| `glicko_defaults` | μ 1500 · RD 350 · σ 0.06 · τ 0.6 | tranché |
| `placement_matches` | 5 | tranché |
| `match_lifecycle` | 6h / 2h / 4h / 24h | tranché |
| `search_lifetime_hours` | 72 | tranché |
| `max_active_searches` | 5 | tranché |

## Deux points sur lesquels je n'ai pas d'objection

**`team_weighting_criterion = rd_inverse`** est bien vu. Pondérer par l'inverse du RD revient à donner plus de poids aux joueurs dont le niveau est connu avec certitude. Le 1500 d'un débutant ne signifie rien et ne doit pas tirer la moyenne de son équipe.

**`rd_inactivity_job`** correspond aux usages Glicko standards. Après 30 jours d'inactivité, le RD remonte de 25 par jour jusqu'à 350 — soit environ 12 jours pour revenir à l'incertitude maximale. Un joueur absent deux mois est donc traité comme un inconnu, ce qui est le comportement souhaitable.
