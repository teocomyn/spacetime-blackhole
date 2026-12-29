# AI Handoff

Updated: 2026-12-29
Agent/tool: Claude Code
Branch: main (feat/inner-pages fusionnée en avance rapide le 2026-12-29)

## Completed

- Lot 1 (commit bcebd9a) : moteur WebGL 2 maison à la place de la lentille three.js, images fixes calculées pour le premier affichage et le repli, 404 bilingues avec le bon statut, favicon, opacités Tailwind réparées, Next 14.2.35.
- Lot 2 (commit fba30da) : page « créer un trou noir » (réglages dans le lien, export d'image jusqu'à 2560 × 1440), fusion 3D synchronisée avec le son, module `/embed/fr` et `/embed/en`.
- Lot 3 : pages Interstellar, trous blancs et trous de ver (traversée en 3D), James Webb (graphique des masses) ; ondes gravitationnelles à jour (GW250114, GW231123, 490 détections) ; quiz de 24 questions en trois niveaux ; `/llms.txt`.

- Refonte de la section « Conflit » (branche `feat/conflict-cinematic`) : tissu 3D où le curseur a une masse, orbitale d'hydrogène à mesurer, face-à-face, plongée de 10⁰ à 10⁻³⁵ m, équations qui volent en éclats, débris en ∞. GSAP supprimé. Particules de la section Intuition réparties sur tout l'écran.

- Accueil unifié (branche `feat/coherent-journey`) : section Émergence réécrite (chaleur, molécules, liens, tissu), Laboratoire à trois expériences sur le moteur maison, final Horizon où l'on jette son nom dans le trou noir, Inconnus en « ce qu'on sait / ce qui manque », frise avec une analogie « En clair » par découverte, cartes illustrées, épilogue sur le trou noir du début. three.js et hls.js supprimés (68 paquets).

- Pages intérieures (branche `feat/inner-pages`) : ouverture plein écran en 3D pour les 8 sujets ; séquences « Un trou noir, pièce par pièce », « Un trou noir finit par fondre » et « Vous tombez » ; temps inversé (trou blanc) ; courbe de Page avec le trou noir qui fond ; horloge de Miller ; année cosmique ; schéma animé de LIGO ; comparateur, calculateur, quiz, créateur, glossaire, sources et enseignants redessinés ; blocs « En clair » dans les deux langues.

## Validation

- Pages intérieures, build de production : types et lint OK ; 36 adresses en 200 ; les 32 pages FR et EN sans débordement horizontal en 1440 × 860 et 390 × 844 ; aucune erreur en console sur les pages parcourues (sujets en FR sur ordinateur, séquences sur téléphone, en paysage 844 × 390 et sur tablette 768 × 1024, pages EN en captures) ; mouvement réduit vérifié sur 3 pages, sans carte graphique sur la page Hawking ; accueil reparcouru. Chiffres des séquences recalculés avec `lib/physics.ts`. Fréquence d'image : 30 images/s, soit le plafond du Mac en économie d'énergie (une page vide donne 31) ; à remesurer sur secteur. Non testé sur un vrai téléphone.

- Accueil unifié, build de production : lint et types OK ; 40 adresses et 34 images en 200 ; aucune erreur en console ; vérifié en 1440 × 860, 820 × 1180, 390 × 844 et 844 × 390, en français et sur une partie des sections en anglais, avec mouvement réduit et sans carte graphique. 49 à 60 images/s en 1440 × 860 densité 2 (M3 Pro, machine très chargée). Non testé sur un vrai téléphone.

- Refonte « Conflit » : 60 images/s en 2652 × 1584 sur toute la séquence, dans les deux sens (M3 Pro) ; vérifiée en 1440 × 860, 2000 × 1180, 820 × 1180, 390 × 844 et 844 × 390, FR et EN, mouvement réduit et rendu logiciel ; 32 pages en 200 ; aucune erreur en console. Non testée sur un vrai téléphone.

- `next build` (types et lint compris) OK, 42 pages statiques.
- 32 adresses du sitemap et 36 liens internes répondent 200, un seul `h1` par page.
- Chrome sans interface sur la carte graphique d'un M3 Pro : 60 images/s sur l'accueil et le créateur ; export 2560 × 1440 en 0,6 s ; repli vérifié en rendu logiciel. Pas de débordement à 390 px.
- PageSpeed mobile en production après le lot 1 : LCP 1,4 s (5,3 s avant), blocage 0 ms.
- Non mesuré : téléphones réels d'entrée de gamme, inclinaison du téléphone sur iOS et Android.

## Uncommitted or sensitive areas

- `.claude/launch.json` (configuration locale de prévisualisation) n'est pas suivi par Git.

## Blockers and decisions needed

- Search Console : à faire par Teo (seule l'accueil était indexé le 2026-12-26).
- Mesure d'audience Vercel : l'équipe est en offre Pro, où les événements sont facturés (0,03 USD les 1 000 au 2026-12-26). Pas activée sans accord.
- Diffusion, relecture scientifique, montée vers Next 16 (alertes `npm audit` restantes).

## Next concrete action

- Valider le site dans Search Console et y envoyer le sitemap, puis publier les textes de `docs/diffusion.md`.
