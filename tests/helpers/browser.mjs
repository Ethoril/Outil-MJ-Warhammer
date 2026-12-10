import { chromium } from 'playwright';
import { routeComptesConnectes } from './compte-connecte.mjs';

// Seul endroit qui choisit le navigateur des tests : PLAYWRIGHT_EXECUTABLE_PATH
// s'il est défini, sinon Chrome (macOS) ou Edge (Windows/Linux) via le canal Playwright.
//
// Plus de mode invité (10/12/2026) : l'outil n'apparaît que sur un compte ouvert. Chaque contexte reçoit donc un compte
// factice (bouchons de `js/core/sync.js` et `js/core/connexion-requise.js`, posés en premier : toute route posée ensuite par
// le test garde la priorité). `browser.newContext({ compteFactice: false })` garde les vrais modules de connexion.
function avecCompteFactice(browser) {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options = {}) => {
    const { compteFactice = true, ...reste } = options;
    const context = await newContext(reste);
    if (compteFactice) await routeComptesConnectes(context);
    return context;
  };
  browser.newPage = async (options = {}) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    // Comme Playwright : fermer la page ferme son contexte.
    page.once('close', () => { context.close().catch(() => {}); });
    return page;
  };
  return browser;
}

export async function launchBrowser(options = {}) {
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  const browser = executablePath
    ? await chromium.launch({ headless: true, ...options, executablePath })
    : await chromium.launch({ channel: process.platform === 'darwin' ? 'chrome' : 'msedge', headless: true, ...options });
  return avecCompteFactice(browser);
}
