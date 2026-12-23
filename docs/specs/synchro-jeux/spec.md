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
6. Une séance en ligne d'un format plus récent n'est ni lue ni écrasée ; l'outil demande la mise à jour.
7. Une séance en ligne illisible n'est jamais écrasée sans accord.
8. Si le serveur refuse (règle absente), le jeu continue comme avant, enregistré sur le poste, et le dit.
9. Un arrêt du poste entre l'envoi et son accusé ne fait perdre aucune action et n'écrase rien sans question.
10. Une réception ordinaire ne consomme pas les dix versions précédentes.
11. Un compte ne lit ni n'écrit la séance d'un autre.

## Fonctionnement

- Emplacement : `jeux-v1/<compte>/<jeu>` = `{ revision, version, ecriture, date, etat }`. `etat` est un texte (JSON compressé) : la base
  Firebase retire les valeurs nulles et les tableaux vides, et change les nombres trop grands ; un texte y échappe.
- `ecriture` est un identifiant tiré à chaque envoi. Le poste garde celui de son dernier point commun (`curseur`) dans le même
  enregistrement local que la séance, donc jamais l'un sans l'autre.
- Chaque modification locale tire un jeton. Jeton différent de celui du curseur = modification à envoyer.
- L'envoi est une transaction : elle n'écrit que si l'écriture en ligne est encore celle du curseur. Sinon, conflit.
- Modules : `js/core/synchro-jeux.js` (décisions, sans réseau ni page), `js/core/depot-jeux.js` (Firebase),
  `js/ui/synchro-jeu.js` (état affiché et question), port `seance.synchro` dans `js/core/seance-locale.js`.
