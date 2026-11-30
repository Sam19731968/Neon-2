# NEON (neonrated.com) : design system extrait

Relevé le 29 novembre 2026 sur la page d'accueil de neonrated.com, à partir du code en ligne (Next.js + Tailwind, contenu DatoCMS, boutique Shopify, vidéos Mux, scroll fluide Lenis, animations Framer Motion).

## Ouvrir le projet

Ouvre `index.html` dans un navigateur, avec une connexion internet : les images, les polices, les vidéos et les librairies sont chargées depuis leurs serveurs d'origine.

| Fichier | Contenu |
|---|---|
| `css/tokens.css` | Polices, couleurs, courbes d'animation, espacements (les valeurs exactes du site) |
| `css/style.css` | Tous les composants : header, menu, hero, cartes, footer |
| `js/data.js` | Tout le contenu : slides, rangées, produits, liens, icônes SVG |
| `js/main.js` | Le rendu et toutes les animations |

Pour changer un texte, une image ou une couleur de slide, modifie `js/data.js`. Les liens pointent vers neonrated.com : change la constante `SITE` dans `main.js` pour les rediriger.

---

## 1. Typographie

**Base : `html { font-size: 10px }`, donc 1rem = 10px.**

| Rôle | Police | Graisses |
|---|---|---|
| Titres, display, chiffres | **Girott** | 400, 700 |
| Texte, UI, labels | **Focal** | 400, 500, 700 |

Ce sont deux polices commerciales. Le projet les charge depuis neonrated.com, ce qui suffit pour une maquette. Pour un site publié, il faut une licence ou une police de remplacement : Anton ou Oswald à la place de Girott, Inter ou Neue Haas à la place de Focal.

### Échelle (mobile → 768 → 1024 → 1280)

| Classe | Police | Taille | Interligne | Interlettrage | Usage |
|---|---|---|---|---|---|
| `.type-3xl` | Girott 700, majuscules | 80 → 100 → 160 → 190px | 80% | -3% | Très grand titre |
| `.type-2xl` | Girott 700, majuscules | 70 → 100 → 160px | 80% | -3% | Titres du hero et des grandes cartes |
| `.type-1xl` | Girott 700, majuscules | 60px | 85% | -3% | |
| `.type-xl` | Girott 700, majuscules | 40 → 60px (1280) | 85% | -3% | |
| `.type-m` | Girott 700, majuscules | 31 → 41px | 80% | -3.5% | Titres de rangées (« IN THEATERS ») |
| `.type-label` | Focal 700, majuscules | 12px | 100% | -1% | Étiquettes, CTA, années |
| Texte courant | Focal 400 | 14px | 100% (150% dans les listes) | -1% | |
| Liens du menu | Focal 500 | 24px | 1 | -4% | |
| Champ newsletter | Girott 400, majuscules | 36px (16px Focal sur mobile) | | -3% | |
| Mentions légales | Focal 500 | 9px | | -1% | |

L'interlettrage est toujours négatif, à environ -3 % de la taille pour Girott et -1 % pour Focal. Les titres ont un interligne très serré (80 %).

---

## 2. Couleurs

### Base
| Token | Valeur | Usage |
|---|---|---|
| `--background` | `#ffffff` | Fond de page |
| `--foreground` | `#000000` | Texte |
| `--color-grey` | `#f3f3f3` | Fond des cartes et des produits |
| `--color-red` | `#d50000` | |
| `--color-blue` | `#2195d8` | |
| `--color-green` | `#aeff00` | |
| `--color-pink` | `#ec71da` | |
| `#b20000` | | Message d'erreur |

### Lignes et voiles
- Bordures : `rgba(0,0,0,.05)` pour le header et les boutons flèches, `rgba(0,0,0,.10)` pour les boîtes du footer et les séparateurs du menu, `rgba(0,0,0,.5)` au survol.
- Voile sur les images : `rgba(0,0,0,.2)`.
- Dégradé en bas des cartes : `linear-gradient(191deg, transparent 65.48%, rgba(0,0,0,.4) 86.5%)`.
- Fond derrière le menu ouvert : noir à 40 %.

### Thème dynamique (l'idée centrale du site)
Chaque film du hero impose sa couleur à `--theme-primary`, posée sur `<html>`. Cette couleur colore le header, le menu, les dots, la barre de progression, le CTA et le titre. `--theme-secondary` reste noir.

| Film | Couleur |
|---|---|
| Paper Tiger, All Of A Sudden, Naza, Once Upon A Time In Harlem | `#FFFFFF` |
| Fjord | `#95CFE3` |
| Hope | `#AB0D0D` |
| It Ends | `#2C8529` |
| The Wrong Girls | `#4DE335` |
| Her Private Hell | `#FD0DBA` |
| Leviticus | `#A6E2FB` |
| Sheep In The Box | `#FFE40D` |
| I Love Boosters | `#0DCFE0` |
| Hokum | `#821E1E` |
| Exit 8 | `#FFDB00` |
| The Christophers | `#6D8E95` |
| EPiC: Elvis Presley in Concert | `#E31612` |
| Alpha | `#FF3F02` |
| Nirvanna The Band The Show The Movie | `#2416C4` |

Le changement de couleur est animé : transition de 500 ms sur le fond et le texte.

---

## 3. Animations

### Courbes (tokens)
| Token | Valeur | Caractère |
|---|---|---|
| `--ease-snappy` | `cubic-bezier(0.19, 1, 0.22, 1)` | Expo-out vif. C'est la courbe par défaut du site. |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Expo-out plus doux |
| `--ease-anticipate` | `cubic-bezier(1, -0.4, 0.35, 0.95)` | Petit recul avant de partir |
| `--ease-spring` | `linear(...)` sur 100 points | Ressort qui dépasse de 4 % puis se stabilise |
| Tailwind par défaut | `cubic-bezier(0.4, 0, 0.2, 1)` | Survols simples |

`--motion` passe à `0` et toutes les animations sont coupées quand l'utilisateur active « réduire les animations ».

### Catalogue
| Animation | Détail | Durée et courbe |
|---|---|---|
| **Transition du hero (volet)** | La slide entrante glisse de 100 % à 0 pendant que son contenu glisse de -50 % à 0. La slide sortante part à -100 % avec son contenu à +50 %. On obtient un effet de rideau à double parallaxe. | 1000 ms, ease-in-out (`0.76, 0, 0.24, 1`, mesurée image par image) |
| **Autoplay du hero** | Barre de 5px en bas, `scaleX` de 0 à 1 | 10 s par slide, linéaire |
| **Dots** | Le dot actif devient une pilule de 30px, les autres font 10px | 600 ms, ease-snappy |
| **Parallaxe du hero** | L'image descend à la moitié de la vitesse du scroll | Liée au scroll |
| **Vidéo du hero** | La bande-annonce Mux (HLS) apparaît par-dessus l'image | Fondu de 600 ms |
| **Soulignement des titres** | Trait épais (4, 6 puis 8px) qui se dessine de gauche à droite au survol (`background-size` de 0 à 100 %) | 700 ms, ease-snappy |
| **Boutons icônes** | L'icône (play, cœur) monte de -100 % et le texte (« PLAY TRAILER ») arrive du bas | 300 ms, ease-out |
| **Intro du header** | Fondu et légère descente au chargement | 600 à 800 ms, ease-out |
| **Menu** | Le header s'agrandit vers le bas, les icônes se décalent de 8px, les liens entrent un par un (flou de 6px → net, opacité, +10px) | 500 à 600 ms, 50 ms entre chaque lien |
| **Cartes film** | Au survol, une flèche ↗ apparaît et le titre glisse de 2rem vers la droite. Les boutons apparaissent en fondu. | 300 ms (la flèche a 100 ms de retard) |
| **Grandes cartes** | L'image se décale horizontalement selon la position de la carte dans le carrousel | Liée au scroll horizontal |
| **Cartes produit** | La deuxième photo remplace la première au survol (`mix-blend-mode: darken`) | Instantané |
| **Carrousels** | Glisser à la souris avec inertie, curseur `grab`/`grabbing`, boutons ← → | |
| **Fenêtre du « O » (footer)** | Le O du logo géant devient une fenêtre arrondie (80px) où défilent 4 films : l'actuel sort vers le haut, le suivant entre par le bas. Zoom de 1,05 au survol. | Toutes les 5 s, 1000 ms, ease-out |
| **@starting-style** | Classe `.starting-stagger` : entrée native en CSS, paramétrable par variables (`--starting-y`, `--starting-opacity`, `--delay`…) | 400 ms pour l'opacité, 750 ms pour le transform |
| **Marquee** | Keyframe `marquee` : translateX de 0 à -100 % | 10 s, linéaire, en boucle |
| **Scroll fluide** | Lenis, `lerp` 0.1 | |

---

## 4. Templates et composants

**Mise en page**
- `--page-gap-x` : 20px, puis 30px dès 768px (marges latérales)
- `--page-gap-y` : 70px, puis 140px dès 1024px (espace entre sections)
- `--card-gap` : 16, 24 puis 32px
- Rayons : 8px pour les cartes, 3px pour le header, 4px pour les boutons et le CTA
- Écart entre les cartes d'un carrousel : 4px

**Composants**
1. **Header flottant** : pilule de 350px centrée, à 20px du haut (35px dès 768px), fond `--theme-primary`. Il contient un burger à deux traits, le logo NEON (59×16), et les icônes recherche, wishlist, compte et panier.
2. **Menu** : il se déplie dans le header. Liens Focal 24px séparés par des lignes, icônes sociales en bas, voile noir à 40 % sur la page.
3. **Hero plein écran** (`100svh`) : image ou vidéo, voile à 20 %, titre `.type-2xl` dans la couleur du film, année ou statut en `.type-label`. On y trouve aussi les boutons play et wishlist, 8 dots et la barre de progression.
4. **CTA collant** : sous le header pendant le hero. Bloc noir avec vignette de 51×30px, label (« GET TICKETS », « WATCH NOW ») et flèche, plus un second bouton facultatif.
5. **Rangée** : titre `.type-m`, boutons flèches de 28px, puis un carrousel horizontal. Quatre variantes :
   - `medium` : cartes 16:9 de 50 % de la largeur
   - `large` : cartes pleine largeur (340/590 sur mobile, 630/480 sur tablette, 16:9 sur desktop) avec le titre géant dedans
   - `small` : cartes 16:9 de 347px
   - `product` : cartes 688/878, quatre par ligne, nom et prix centrés dessous
6. **Newsletter** : grand bloc noir (ratio 1382/541) avec vidéo de fond, logo et « NEWSLETTER », champ souligné en Girott 36px et flèche.
7. **Footer** : trois boîtes de liens bordées et une grille de 5 réseaux sociaux, puis le logo NEON en pleine largeur avec la fenêtre « O », et une ligne de mentions légales.
