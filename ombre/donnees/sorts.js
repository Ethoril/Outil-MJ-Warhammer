// Catalogue commun des sorts : livre de base (LDB), suppléments Philosophie occulte (PHI), Victimes (VIC),
// Secrets (SEC), Compagnon (CMP), Atlas vol. 2 (AT2) et Arcanes (ARC).
import { SORTS_LDB } from './sorts-ldb.js';
import { SORTS_PHI } from './sorts-phi.js';
import { SORTS_VIC } from './sorts-vic.js';
import { SORTS_SEC } from './sorts-sec.js';
import { SORTS_CMP } from './sorts-cmp.js';
import { SORTS_AT2 } from './sorts-at2.js';
import { SORTS_ARC } from './sorts-arc.js';

export const SORTS = Object.freeze([...SORTS_LDB, ...SORTS_PHI, ...SORTS_VIC, ...SORTS_SEC, ...SORTS_CMP, ...SORTS_AT2, ...SORTS_ARC]);
