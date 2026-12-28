# Synchronisation entre postes de Cthulhu, d'Imperium et de L'Ombre (lot 8 du plan du 22/12/2026)

Choix de David (23/12/2026) : 1A séance entière, 2A automatique, 3A la question est posée en cas de conflit.

## Ce que ça fait

- La séance d'un jeu (réserve, rencontre en cours, campagne d'Imperium) suit le compte Google d'un poste à l'autre.
- L'envoi part tout seul après chaque action. Sans réseau, le travail continue et part au retour du réseau, même après avoir fermé la page.
- Un poste ouvert et sans modification en attente reçoit ce que l'autre vient de faire.
- L'annulation et les préférences d'écran restent propres à chaque poste. Recevoir une séance vide l'annulation du poste.
- La synchronisation de Warhammer n'est pas touchée.

## Critères d'acceptation

1. Une action sur le poste A apparaît sur le poste B ouvert, et sur un poste C neuf, sans question.
2. Hors ligne, les actions s'enregistrent sur le poste ; elles partent au retour du réseau ou à la réouverture.
3. Si les deux postes ont changé depuis leur dernier point commun, l'outil demande laquelle garder. Rien n'est écrasé avant la réponse. « Décider plus tard » laisse jouer sans envoyer.
4. La version écartée reste dans « Versions précédentes » du poste où le choix est fait.
5. Première connexion : poste neuf, il reçoit sans question ; compte vide, le poste envoie ; les deux remplis et différents, la question ; identiques, aucune question.
6. Une séance écrite par un outil plus récent, ou dans un format plus récent, n'est ni lue ni écrasée ; l'outil demande la mise à jour.
7. Une séance en ligne illisible n'est jamais écrasée sans accord.
8. Si le serveur refuse (règle absente), le jeu continue comme avant, enregistré sur le poste, et le dit.
9. Un arrêt du poste entre l'envoi et son accusé ne fait perdre aucune action et n'écrase rien sans question.
10. Une réception ordinaire ne consomme pas les dix versions précédentes.
11. Un compte ne lit ni n'écrit la séance d'un autre.
12. Un second onglet du même poste ne recouvre jamais, par une réception ou un accusé, ce que l'autre a enregistré.
13. Sans enregistrement local, rien n'est écarté sans que le MJ ait d'abord pu l'enregistrer dans un fichier.
14. Après « Décider plus tard », la question ne se rouvre que par le bouton de l'en-tête.

15. Sur un réseau qui ne répond pas, un navigateur déjà connecté ouvre la séance de l'appareil en quelques secondes, sans attendre la vérification du compte (`js/core/connexion-requise.js`) ; si ce compte n'est plus ouvert, la page se referme dès que Firebase répond.
16. Une action (ou « ↶ ») faite pendant qu'une séance arrive du compte n'est ni refusée ni recouverte : elle reste, et la question se pose.

## Essai entre deux appareils simulés

`tests/synchro-deux-appareils-emulator.mjs` (Java et firebase-tools requis) : deux navigateurs, vraies pages, vrai SDK et vraies règles sur l'émulateur local, réseau
coupé, gelé ou muet, page rouverte hors ligne, veille, même instant, rencontre en cours, partie au hasard. Non couverts : la connexion
Google, le projet Firebase de production, Safari et les navigateurs de tablette, une vraie mise en veille.

## Fonctionnement

- Emplacement : `jeux-v1/<compte>/<jeu>` = `{ revision, version, outil, ecriture, suite, date, etat }`. `etat` est un texte (JSON compressé) : la base
  Firebase retire les valeurs nulles et les tableaux vides, et change les nombres trop grands ; un texte y échappe.
- `ecriture` est le jeton de la modification envoyée, `suite` les 50 précédents : un poste qui y retrouve son propre jeton n'a rien
  à perdre et reçoit sans question. `outil` est la version de l'outil : un outil plus ancien s'abstient, il pourrait perdre des champs
  qu'il ne connaît pas. Le poste garde celui de son dernier point commun (`curseur`) dans le même
  enregistrement local que la séance, donc jamais l'un sans l'autre.
- Chaque modification locale tire un jeton. Jeton différent de celui du curseur = modification à envoyer.
- L'envoi est une transaction : elle n'écrit que si l'écriture en ligne est encore celle du curseur. Sinon, conflit.
- Modules : `js/core/synchro-jeux.js` (décisions, sans réseau ni page), `js/core/depot-jeux.js` (Firebase),
  `js/ui/synchro-jeu.js` (état affiché et question), port `seance.synchro` dans `js/core/seance-locale.js`.

## Limites connues

- Après une coupure que l'appareil n'a pas signalée au navigateur, la reprise attend le prochain essai de Firebase : 14 à 19 s mesurées
  après 1 à 3 minutes de coupure, 5 minutes au plus. Masquer puis rouvrir la page la hâte.
- Les postes doivent avoir la même version de l'outil : le plus ancien demande la mise à jour avant de synchroniser.
- Une séance reçue pendant qu'une fiche est ouverte ferme cette fiche ; la saisie non enregistrée est perdue.
- La séance enregistrée sur un poste est commune à tous les comptes qui s'y connectent.
- Deux onglets du même poste où l'on agit (y compris importer, effacer, restaurer) avant que l'un ait reçu l'action de l'autre : le
  dernier enregistré l'emporte sur le poste, comme avant ce lot.
- Sans enregistrement local, l'import est refusé après une réception : il se fait depuis un autre poste.
