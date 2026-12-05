// Catalogue commun des sorts : livre de base (LDB) + supplément Philosophie occulte (PHI).
import { SORTS_LDB } from './sorts-ldb.js';
import { SORTS_PHI } from './sorts-phi.js';

export const SORTS = Object.freeze([...SORTS_LDB, ...SORTS_PHI]);
