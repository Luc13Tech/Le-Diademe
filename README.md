# Le Diadème — Site public (Next.js)

Site du **club d’affaires Le Diadème** : accueil « club d’affaires », annuaire des entreprises membres, fiches entreprises,
opportunités d’affaires, actualités et événements, **inscription des entreprises** et **espace membre**.
Le contenu vient du serveur ([Backend-Le-Diademe-](https://github.com/Luc13Tech/Backend-Le-Diademe-)) et se modifie entièrement depuis l’administration.

**Aucun sous-domaine** : le site appelle le serveur par `/api/…` sur son propre domaine (relais `proxy.js` vers Render, avec un secret partagé) ;
les fichiers (logo, images, pièces) partent directement au serveur avec un jeton personnel de 10 minutes.

## Pages

| Adresse | Contenu |
|---|---|
| `/` | Héros, chiffres clés, annonces, le club et le mot du fondateur, consortium Hassaman State, valeurs, entreprises à la une, secteurs, opportunités, actualités et événements, appel à l’adhésion |
| `/membres` · `/membres/<slug>` | Annuaire (recherche, secteur, pays, consortium) · fiche entreprise (coordonnées réservées aux membres connectés, mise en relation) |
| `/opportunites` · `/opportunites/<id>` | Opportunités d’affaires (détail réservé aux membres) |
| `/adhesion` | Inscription en 3 étapes : le responsable, l’entreprise, le code reçu par e-mail |
| `/connexion` · `/espace-membre` | Connexion par code · tableau de bord, fiche, logo et images, pièces justificatives, opportunités, mises en relation, compte |
| `/actualites` · `/evenements` · `/pages/<clé>` · `/contact` | Vie du club, pages de texte, formulaire de contact |
| `/sitemap.xml` · `/robots.txt` | Référencement |

Français par défaut, anglais via le bouton **EN** (cookie) ou `?lang=en`.

## SEO
Rendu serveur de toutes les pages publiques, titres et descriptions par page, adresses canoniques, versions FR/EN, Open Graph,
données structurées schema.org (club, entreprises membres, fil d’Ariane, articles, événements), `sitemap.xml` et `robots.txt`.
L’espace membre et la connexion ne sont pas indexés.

## Sécurité
En-têtes stricts (CSP, HSTS, X-Frame-Options, Permissions-Policy, Referrer-Policy), Cloudflare Turnstile sur l’inscription, la connexion et le contact,
champ piège anti-spam, cookie de session HttpOnly sur le domaine du site, aucun secret côté navigateur.

## Mise en ligne (Vercel)
1. **Add New → Project** → importer `Luc13Tech/Le-Diademe` (framework Next.js détecté).
2. Variables d’environnement (voir `.env.example`) : `BACKEND_URL`, `PROXY_SECRET`, `NEXT_PUBLIC_SITE_URL`.
3. **Domains** : ajouter le domaine du club (enregistrements DNS à créer chez Cloudflare).
4. Dans Render, `FRONTEND_ORIGIN` et `SITE_URL` doivent contenir l’adresse du site.

## Développement
```bash
npm install
BACKEND_URL=http://localhost:5000 npm run dev
```

## Organisation
```
app/          pages (App Router), sitemap.xml, robots.txt, manifest
components/   en-tête, pied de page, cartes, formulaires, espace membre, animations
lib/          appels du serveur (rendu) et du navigateur, textes FR/EN, outils
proxy.js      relais /api/* → serveur Render (IP et pays réels du visiteur)
```
