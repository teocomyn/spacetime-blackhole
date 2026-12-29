# emergent-spacetime — AI Context

Updated: 2026-12-29

## Purpose

Site bilingue (FR/EN) de vulgarisation sur les trous noirs : une expérience immersive en scrollytelling sur l'espace-temps émergent, plus des pages thématiques, des outils interactifs et des ressources pour les enseignants. Projet personnel de Teo Comyn, vitrine et support de liens vers teocomyn.com et experaise.com.

## Project classification

content-only (prototype conservé). Aucune base de données, aucun compte utilisateur, aucune donnée personnelle.

## Architecture

- Next.js 14 App Router avec deux mises en page racines : `app/(fr)` (URL sans préfixe) et `app/(en)/en`. Les deux rendent `components/layout/RootShell.tsx`. La langue vient de l'URL, transmise à `AppProvider`.
- `lib/routes.ts` est la source unique des pages (chemins FR/EN, titres, descriptions, type). Les fichiers `page.tsx` des deux langues ne font qu'appeler un composant de `components/pages/` avec `locale`.
- Pages thématiques via `components/topic/TopicLayout.tsx` (en-tête, fil d'Ariane, FAQ, sources, pages liées, JSON-LD).
- Outils dans `components/tools/` ; calculs dans `lib/physics.ts` ; données de trous noirs dans `lib/blackHoles.ts` ; bibliographie, sources d'observation et glossaire dans `lib/content.ts`.
- Moteur de rendu `lib/render/` (WebGL 2 sans three.js) : lancer de rayons par pixel, tampon HDR, halo, courbe filmique, qualité adaptative (`quality.ts`, médiane du temps d'image), compilation des shaders en arrière-plan. Shaders : `schwarzschild.ts`, `kerr.ts` (rotation, disque, jets, `uDoppler`), `binary.ts` (déviations additionnées, approximation signalée à l'écran), `wormhole.ts` (Ellis). `RayEngine.still()` produit les images fixes et les exports.
- Scènes dans `components/blackhole/` via `RayCanvas.tsx`. `hooks/useRayTracing.ts` dit si l'appareil peut calculer en direct ; sinon `Still.tsx` affiche une image de `public/renders/` (rendus du même moteur, version `-960` pour mobile) et le badge devient « image calculée ».
- three.js, r3f, drei, GSAP et hls.js ont été retirés : tout le 3D passe par le moteur maison, et le site ne diffuse plus de vidéo.
- Grammaire commune des séquences de l'accueil (Conflit, Émergence, Horizon) : section de N×100vh, scène épinglée, `hooks/useScrollStage.ts` (repères `CUES` = [début, plein, plein, fin] appliqués aux éléments `data-cue`), textes dans `components/cinematic/Panel.tsx`, mise en scène dans `lib/*Timeline.ts` en fonction de p, shaders dans `lib/render/`. Chaque séquence a un texte complet pour lecteur d'écran, une version fixe (mouvement réduit, effets réduits, sans carte graphique) et une image de secours.
- Ordre de l'accueil : Accueil, Conflit, Émergence (`#intuition`), Laboratoire (`#simulation`), Frise, Horizon (`#singularity`), Observés, Inconnus, Explorer, épilogue. Le glossaire et la bibliographie n'existent plus que sur leurs pages.
- Émergence (`lib/render/emergence.ts`) : les mêmes points sont tour à tour molécules d'air, réseau de liens et fils du tissu. `lib/weave.ts` est un vrai modèle de percolation : `heldTogether()` donne la part du réseau encore d'un seul bloc.
- Laboratoire (`SimulationSection.tsx`) : trois expériences, `?mode=entanglement | blackhole | wormhole` (`decoherence` reste accepté et ouvre le tissu déjà coupé).
- Horizon (`HorizonSection.tsx`, `lib/render/horizon.ts`) : le mot du visiteur est transformé en points dans le navigateur et n'est envoyé nulle part. Bits = octets UTF-8 × 8 ; croissance minimale de l'horizon = 4 ln 2 × aire de Planck par bit (`horizonGrowth`).
- Pages intérieures : `PageHero.tsx` ouvre chaque page (scène en direct par sujet dans `lib/heroes.ts` et `HeroScene.tsx`, image fixe pour outils et références). Séquences plein écran via `components/cinematic/Sequence.tsx` (`Statement`, `Dashboard`, `Panel`) : `AnatomySequence`, `EvaporationSequence`, `FallSequence` ; mise en scène dans `lib/anatomyTimeline.ts`, `lib/evaporationTimeline.ts`, `lib/fallTimeline.ts`. `TimeReversal`, `PageCurve`, `WormholeTravel` et `ChirpPlayer` ont leur propre scène. `lib/render/flow.ts` (`FLOW`) dessine les particules émises ou qui tombent : c'est une illustration, badge « illustration artistique ».
- Blocs de contenu partagés : `Plain` (« En clair »), `Cards`, `Milestone`, `HoleFigure`, `CosmicYear`, `LigoArms`. Classe `.breakout` pour dépasser la colonne de texte. `ChirpPlayer` occupe toute la largeur de l'écran : le poser dans un bloc centré, jamais dans une colonne de grille. Les vignettes `public/renders/trous/*.webp` sortent du moteur du site.
- Textes français : espace insécable (U+00A0) avant « : ; ? ! » et dans les nombres.
- `lib/stills.ts` associe une image calculée à chaque page (bandeau et cartes `components/ui/PageCard.tsx`).
- Accueil : `components/effects/SpacetimeBackdrop.tsx` et `BackdropScene.tsx` affichent en fond fixe le trou noir en direct ; caméra pilotée par le défilement (accueil, frise, plongée au début d'Horizon, retour à la vue du début dans l'épilogue), calcul arrêté ailleurs, parallaxe souris, inclinaison du téléphone (`lib/tilt.ts`).
- Section « Conflit » de l'accueil (`#problem`, `ProblemSection.tsx`) : séquence 3D pilotée par le défilement. `lib/conflictTimeline.ts` contient toute la mise en scène en fonction de p (0 à 1), `lib/render/conflict.ts` les shaders (tissu de la relativité, faille, points), `lib/orbitals.ts` le tirage selon |ψ|² de l'hydrogène. Textes et équations sont positionnés en direct via `data-cue`/`CUES`. Le seuil portrait/paysage `TALL` (0,85) doit rester égal à la variante Tailwind `wide`. Nappe = analogie, nuage = calcul : les notes à l'écran le disent. Pas de clignotement : un seul éclair, lié au défilement et concentré au centre.
- Le moteur accepte un nuage de points (`PointsLayer`, option `points`) dessiné en additif dans le tampon HDR. GSAP a été retiré du projet.
- Créateur (`/creer-un-trou-noir`) : réglages dans `lib/holeConfig.ts`, écrits dans l'adresse (`?m&a&i&t&z&d&j&v`). Le module à intégrer `/embed/fr` et `/embed/en` lit les mêmes paramètres ; il a sa propre mise en page racine `app/(embed)` et n'est pas indexé.
- Fusion de GW150914 : `lib/chirp.ts` est l'horloge commune du son (`ChirpPlayer.tsx`) et de la scène 3D (`MergerScene.tsx`).
- Images de partage servies par `/social/fr` et `/social/en` (`lib/brandImages.tsx`, fond `lib/brand/social.jpg`). Icônes fixes : `public/favicon.ico` et `public/brand/`. Les fichiers `opengraph-image`/`icon` à la racine d'`app/` ne s'appliquent pas avec plusieurs mises en page racines.
- `/llms.txt` et le sitemap sont générés depuis `lib/routes.ts`.

## Infrastructure

- Dépôt : github.com/teocomyn/spacetime-blackhole (public), branche `main`.
- Hébergement : Vercel (équipe « T4C2's projects », projet `spacetime-blackhole`). Production sur https://blackhole.the42laws.fr depuis le 2026-10-08 ; https://spacetime-blackhole.vercel.app reste l'adresse technique. Un push sur `main` déploie en environ une minute.
- DNS : the42laws.fr est géré chez Hostinger (hPanel, serveurs dns-parking.com). Enregistrement `CNAME blackhole → 65ca587fbc94be25.vercel-dns-017.com` (TTL 300), valeur recommandée par Vercel.
- Le connecteur MCP Vercel est en lecture seule ; les écritures passent par la CLI `vercel` connectée en local.
- `emergent-spacetime.vercel.app` n'est PAS ce site : il sert une autre application (Rust/WASM).
- Variables optionnelles : `NEXT_PUBLIC_SITE_URL` (domaine personnalisé), `GOOGLE_SITE_VERIFICATION` (Search Console).

## Commands

- Install : `npm ci`
- Dev : `npm run dev`
- Lint : `npx next lint`
- Types : `npx tsc --noEmit`
- Build : `npm run build`, puis `npx next start -p 3100` pour tester le build (config `.claude/launch.json` locale)
- Deploy : push sur `main`. Accord permanent de Teo pour ce dépôt (2026-12-29) une fois le travail vérifié.

## Stable decisions

- Les couleurs du thème sont déclarées en hexadécimal dans `PALETTE` (`tailwind.config.ts`), qui publie aussi les variables CSS. Avec des `var(--…)`, Tailwind ne génère pas les classes d'opacité (`bg-…/50`).
- Ce qui est simplifié est dit à l'écran : jets illustrés, contraste du disque adouci, onde exagérée, ciel imaginaire derrière le trou de ver.
- Chaque page existe en FR et en EN avec hreflang ; `x-default` pointe vers le FR.
- Le paramètre `?mode=` de la simulation n'est écrit qu'après une action du visiteur.
- Les scènes 3D ne tournent que proches de l'écran (IntersectionObserver). Le rendu par lancer de rayons a une résolution plafonnée.
- Pas de zoom molette ni de contrôles tactiles sur la simulation, pour que la page reste défilable.
- Toute affirmation scientifique débattue est au conditionnel ; chaque chiffre d'observation a une source liée ; les médias portent un badge « image réelle », « rendu en temps réel », « image calculée », « illustration artistique » ou « son synthétisé ».
- Images EHT affichées sans recadrage ni modification, avec le crédit « EHT Collaboration » et la licence CC BY 4.0 à côté.
- Pas d'outil d'audience tant que le prix et l'impact RGPD ne sont pas validés.

## Known risks and constraints

- Les images EHT sont chargées depuis cdn.eso.org (lien direct) ; si l'URL change, elles disparaissent.
- Next 14 signalé « critique » par `npm audit` ; correction proposée uniquement en Next 16 (montée majeure, React 19). Le site est entièrement statique.
- Pages 404 : routes `[...slug]` par langue qui appellent `notFound()`. Ne pas ajouter de `loading.tsx` aux mises en page racines : les 404 répondraient alors 200.
- Pas encore de relecture par un physicien professionnel (appel affiché sur `/sources`).

## Current delivery milestone

Livré le 2026-12-29 (second lot) : les 15 pages intérieures reprises dans le style de l'accueil. Livré le 2026-12-27 : nouveau moteur de rendu, créateur de trou noir à partager, fusion 3D sonore, trou de ver, pages Interstellar, trous blancs et trous de ver, James Webb, quiz à trois niveaux. Livré le 2026-12-29 : accueil unifié (Émergence, Laboratoire, Horizon, Inconnus, Explorer, épilogue). Prochaine étape : Search Console et diffusion (`docs/diffusion.md`), relecture scientifique, puis montée vers Next 16.
