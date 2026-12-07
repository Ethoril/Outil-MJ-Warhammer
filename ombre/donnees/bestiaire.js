// Catalogue commun des créatures et PNJ : livre de base (LDB p. 218-274), puis les suppléments Secrets (SEC),
// Compagnon (CMP), Atlas (ATL), Atlas vol. 2 (AT2), Arcanes (ARC), L’Appel du Nécromancien (NEC), Avis de tempête (TEM),
// Victimes (VIC) et L’Épreuve de la foi (EPR). Décision du MJ du 04/12/2026 : les créatures de tous les livres dès la v1.
import { BESTIAIRE_LDB } from './bestiaire-ldb.js';
import { BESTIAIRE_SEC } from './bestiaire-sec.js';
import { BESTIAIRE_CMP } from './bestiaire-cmp.js';
import { BESTIAIRE_ATL } from './bestiaire-atl.js';
import { BESTIAIRE_AT2 } from './bestiaire-at2.js';
import { BESTIAIRE_ARC } from './bestiaire-arc.js';
import { BESTIAIRE_NEC } from './bestiaire-nec.js';
import { BESTIAIRE_TEM } from './bestiaire-tem.js';
import { BESTIAIRE_VIC } from './bestiaire-vic.js';
import { BESTIAIRE_EPR } from './bestiaire-epr.js';

export const BESTIAIRE = Object.freeze([
  ...BESTIAIRE_LDB, ...BESTIAIRE_SEC, ...BESTIAIRE_CMP, ...BESTIAIRE_ATL, ...BESTIAIRE_AT2,
  ...BESTIAIRE_ARC, ...BESTIAIRE_NEC, ...BESTIAIRE_TEM, ...BESTIAIRE_VIC, ...BESTIAIRE_EPR
]);
