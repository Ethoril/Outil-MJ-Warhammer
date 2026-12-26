import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const CALM_LABEL = 'Test de Calme de l’attaquant (Bénédiction de Protection)';
const REVERSE_LABEL = 'Inverser les dés de ce Test (Fortune généreuse : 82 devient 28)';
const QUICK_LABEL = 'Attaque rapide (Myrmidia) : attaque gratuite hors séquence';


const failures = [];
const pageErrors = [];
const check = (ok, description) => {
  if (ok) console.log('PASS — ' + description);
  else { failures.push(description); console.log('FAIL — ' + description); }
};

const { server, port } = await startStaticServer({ root, pages: { '/': '<!doctype html><title>Page vierge</title>' } });
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.setContent('<main><div id="mount"></div></main>');
  await page.evaluate(async ({ moduleUrl }) => {
    const { renderResolutionPanel } = await import(moduleUrl);
    const { previewResolution } = await import('/js/core/resolution.js');
    // Rend le panneau avec un harnais minimal et enregistre les appels de handlers dans window.__calls.
    window.__render = spec => {
      document.querySelector('#mount').textContent = '';
      const calls = [];
      const handlers = {
        select: payload => { calls.push({ kind: 'select', payload }); if (spec.interactive && payload.v5Context) window.__render({ ...spec, calm: payload.v5Context.protectionCalm }); if (spec.rerenderAdvantage && 'v5Advantages' in payload) window.__render({ ...spec, advantage: payload.v5Advantages }); },
        input: (key, value) => calls.push({ kind: 'input', key, value }),
        roll: () => {}, calculate: () => {}, compare: () => {}, choose: () => {}, apply: () => calls.push({ kind: 'apply' }), cancel: () => {}
      };
      const actor = { id: 'actor', name: 'Attaquant', kind: 'PNJ', camp: spec.actorCamp, caracs: { CC: 50, Ag: 40, E: 40, F: 40 } };
      if (spec.actorDivine || spec.actorQuick) {
        const layers = [];
        if (spec.actorDivine) layers.push({ id: 'l1', reverseDice: { remaining: 1 } });
        if (spec.actorQuick) layers.push({ id: 'l2', freeAttack: { scope: 'round', test: { attr: 'I', slModifier: 0 } } });
        actor.extensions = { v5: { divineEffects: layers } };
      }
      const target = { id: 'target', name: 'Cible', kind: 'PJ', camp: spec.targetCamp, caracs: { CC: 45, Ag: 40, E: 40, F: 40 } };
      if (spec.targetDivine) target.extensions = { v5: { divineEffects: [{ id: 'l1', attackDeterrent: { skill: 'Calme', slBonus: 2, ...(spec.passedActor ? { passedAttackerIds: ['actor'] } : {}), ...(spec.passedOther ? { passedAttackerIds: ['other'] } : {}) } }] } };
      const actions = [{ id: 'a1', type: 'attack', attr: spec.ranged ? 'CT' : 'CC', note: 'Attaque', base: 50, damage: 5 }];
      const section = renderResolutionPanel({
        draft: { v5Advantages: spec.advantage, v5Context: { protectionCalm: spec.calm }, ...(spec.interactive ? { preview: previewResolution({ actor, target, action: actions[0], roll: 20, attackContext: { ranged: true }, v5: { kind: 'ranged', context: { protectionCalm: spec.calm } } }) } : {}) },
        actor,
        participants: [actor, target],
        actions,
        actionKey: 'a1',
        type: 'attack',
        target,
        groups: { allies: [], adversaries: [target] },
        defense: { options: [], option: { value: 'CC', statLabel: 'CC' } },
        canCalculate: true,
        canApply: true,
        handlers
      });
      document.querySelector('#mount').appendChild(section);
      if (!spec.interactive) {
        section.querySelector('.workspace-resolution-settings').open = true;
        // Refonte E4b : panneau « autres… » replié par défaut, réglages détaillés repliés dessous.
        if (section.querySelector('.workspace-resolution-drawer').hidden) section.querySelector('[data-circumstances-toggle]').click();
        section.querySelector('.workspace-circumstances-more').open = true;
      }
      window.__calls = calls;
    };
  }, { moduleUrl: `http://127.0.0.1:${port}/js/ui/resolution-panel.js` });

  const calmSelect = page.locator(`select[aria-label="${CALM_LABEL}"]`);
  const reverseCheckbox = page.locator(`input[type="checkbox"][aria-label="${REVERSE_LABEL}"]`);
  const lastCall = () => page.evaluate(() => window.__calls[window.__calls.length - 1]);

  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj', targetDivine: true, interactive: true }));
  check((await page.locator('.workspace-resolution-step > h4').allTextContents()).join('|') === '1 · Action et cible|2 · Jets|3 · Résultat', 'U1-1 : les trois étapes sont présentes et ordonnées');
  check((await page.locator('.workspace-resolution-rolls .workspace-roll-owner').allTextContents()).join('|') === 'PNJ|PJ', 'U1-1 : les jets indiquent le type du combattant');
  check(await page.locator('[data-circumstances-toggle]').count() === 1, 'U1-2 : un bouton ouvre le tiroir des circonstances');
  // Refonte E4b : le panneau « autres… » est replié par défaut (circonstances utiles en puces).
  check(await page.locator('.workspace-resolution-drawer').isHidden(), 'U1-2 : en attaque, le panneau « autres… » est replié par défaut');
  const applyButton = page.locator('[data-focus-key="apply"]');
  const reason = page.getByRole('button', { name: /Protection : Test de Calme/ });
  check(await applyButton.isDisabled() && await reason.count() === 1, 'C1 : la saisie manquante est expliquée près du bouton');
  // Règle G2-d : le champ demandé est ramené à côté de son motif, sans ouvrir le panneau « autres… ».
  await reason.click();
  check(await page.locator('[data-circumstances-toggle]').getAttribute('aria-expanded') === 'false' && await calmSelect.isVisible(), 'U1-2 : le champ demandé est visible sans ouvrir le tiroir');
  check(await calmSelect.evaluate(el => document.activeElement === el) && await calmSelect.getAttribute('aria-required') === 'true', 'C1 : le motif dirige vers le champ obligatoire');
  await calmSelect.selectOption('pass');
  check(await applyButton.isEnabled(), 'C1 : la réussite active l’application (' + await applyButton.getAttribute('title') + ')');
  await applyButton.click();
  check((await lastCall())?.kind === 'apply', 'C1 : le bouton actif transmet la demande d’application');

  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj' }));
  const circumstances = page.locator('[data-circumstances-toggle]');
  const advantages = page.locator('[data-focus-key="v5Advantages"]');
  const beforeCount = await circumstances.textContent();
  await advantages.fill('1');
  await advantages.dispatchEvent('change');
  check(beforeCount !== await circumstances.textContent() && /\(1\)$/.test(await circumstances.textContent()), 'U1-2 : une valeur modifiée augmente le compteur');

  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj', ranged: true, rerenderAdvantage: true }));
  check(/^\+ autres…$/.test(await circumstances.textContent()), 'U1-2 : la nature de tir par défaut ne compte pas comme circonstance');
  await advantages.fill('1'); await advantages.dispatchEvent('change');
  check(/\(1\)$/.test(await circumstances.textContent()), 'U1-2 : le compteur survit au nouveau rendu');
  await advantages.fill('0'); await advantages.dispatchEvent('change');
  check(/^\+ autres…$/.test(await circumstances.textContent()), 'U1-2 : revenir à la valeur par défaut retire la circonstance');

  // a) Attaque d’un ennemi sur une cible porteuse d’une couche attackDeterrent.
  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj', targetDivine: true }));
  check(await calmSelect.count() === 1, 'attaque ennemie sur cible avec attackDeterrent : le sélecteur de Test de Calme de l’attaquant est affiché');
  await calmSelect.selectOption('pass');
  let call = await lastCall();
  check(call?.kind === 'select' && call.payload?.v5Context?.protectionCalm?.success === true,
    'choisir « Réussite » appelle handlers.select avec protectionCalm { success: true }');
  await calmSelect.selectOption('fail');
  call = await lastCall();
  check(call?.kind === 'select' && call.payload?.v5Context?.protectionCalm?.success === false,
    'choisir « Échec » appelle handlers.select avec protectionCalm { success: false }');

  // b) Cible sans couche divine, puis attaquant et cible du même camp.
  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj', targetDivine: false }));
  check(await calmSelect.count() === 0, 'cible sans couche divine : aucun sélecteur de Test de Calme de l’attaquant');
  await page.evaluate(() => window.__render({ actorCamp: 'pj', targetCamp: 'pj', targetDivine: true }));
  check(await calmSelect.count() === 0, 'attaquant et cible du même camp : aucun sélecteur de Test de Calme de l’attaquant');

  // c) Attaquant déjà enregistré (ou non) dans passedAttackerIds de la couche attackDeterrent.
  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj', targetDivine: true, passedActor: true }));
  check(await calmSelect.count() === 0, 'attaquant déjà dans passedAttackerIds : aucun sélecteur de Test de Calme de l’attaquant');
  await page.evaluate(() => window.__render({ actorCamp: 'ennemi', targetCamp: 'pj', targetDivine: true, passedOther: true }));
  check(await calmSelect.count() === 1, 'passedAttackerIds ne contenant que l’attaquant : le sélecteur de Test de Calme de l’attaquant reste affiché');

  // d) Acteur porteur (ou non) d’une faveur d’inversion reverseDice.
  await page.evaluate(() => window.__render({ actorCamp: 'pj', targetCamp: 'ennemi', actorDivine: true }));
  check(await reverseCheckbox.count() === 1, 'acteur avec une couche reverseDice : la case « Inverser les dés » est affichée');
  await reverseCheckbox.check();
  call = await lastCall();
  check(call?.kind === 'select' && call.payload?.reverseDice === true,
    'cocher la case appelle handlers.select avec reverseDice: true');
  await page.evaluate(() => window.__render({ actorCamp: 'pj', targetCamp: 'ennemi', actorDivine: false }));
  check(await reverseCheckbox.count() === 0, 'acteur sans couche reverseDice : aucune case « Inverser les dés »');

  // e) Attaque rapide (Myrmidia) : case affichée seulement si l’acteur porte la couche freeAttack du miracle.
  const quickCheckbox = page.locator(`input[type="checkbox"][aria-label="${QUICK_LABEL}"]`);
  await page.evaluate(() => window.__render({ actorCamp: 'pj', targetCamp: 'ennemi', actorQuick: true }));
  check(await quickCheckbox.count() === 1, 'acteur avec la couche freeAttack : la case « Attaque rapide » est affichée');
  await quickCheckbox.check();
  call = await lastCall();
  check(call?.kind === 'select' && call.payload?.extraAttack === true && call.payload?.v5Context?.freeAttackTalent === 'divine-free-attack',
    'cocher la case appelle handlers.select avec extraAttack et freeAttackTalent \'divine-free-attack\'');
  await page.evaluate(() => window.__render({ actorCamp: 'pj', targetCamp: 'ennemi', actorQuick: false }));
  check(await quickCheckbox.count() === 0, 'acteur sans couche freeAttack : aucune case « Attaque rapide »');

  // A11 : fiche réelle, commande publique du Store observée, puis Annuler par un geste.
  await blockExternalNetwork(context, server);
  const appPage = await context.newPage();
  appPage.on('pageerror', error => pageErrors.push(error.message));
  await appPage.goto(`http://127.0.0.1:${port}/index.html`);
  await appPage.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  await appPage.evaluate(async () => {
    const {Store} = await import('/js/main.js');
    await Store.loadFromJSON({schemaVersion:3,reserve:[],combat:{round:1,currentActorId:'guard',order:['guard'],participants:[
      {id:'guard',name:'Garde',kind:'PJ',camp:'pj',zone:'active',hp:20,maxHp:20,caracs:{I:40,CC:40,E:30},states:[{id:'bleed',key:'hemorragique',name:'Hémorragique',level:1}],
        extensions:{v5:{criticalWounds:[{id:'c1',name:'Entaille',location:'Bras gauche',round:2,stateIds:['bleed']}]}}}
    ]},log:[],diceLines:[],extensions:{v5:{turnIndex:1}}});
  });
  await appPage.getByRole('tab',{name:'Jouer',exact:true}).click();
  // Refonte E3 : les Blessures Critiques sont dans la fiche complète, ouverte par le menu ⋯.
  const openFull=async()=>{if(await appPage.locator('.workspace-fullsheet').count())return;await appPage.locator('.workspace-sheet-actor [data-sheet-menu-button]').click();await appPage.getByRole('menuitem',{name:'Fiche complète'}).click();};
  await openFull();
  const registry=appPage.locator('.workspace-fullsheet .workspace-critical-wounds');
  check(await registry.count()===1 && /Entaille.*Bras gauche.*Round 2/.test(await registry.innerText()),'A11 : nom, localisation et Round visibles sur la fiche');
  await appPage.getByRole('button',{name:'Guérir Entaille de Garde',exact:true}).click();
  await registry.waitFor({state:'detached',timeout:7000});
  check(await appPage.evaluate(async()=>{const {Store}=await import('/js/main.js');await Store.whenIdle();return Store.listParticipants()[0].states.some(s=>s.id==='bleed') && Store.getLog().some(l=>l.detail?.kind==='heal-critical-wound' && l.actorId==='guard' && l.detail.critical?.id==='c1');}),'A11 : le bouton appelle la commande et conserve les États');
  await appPage.locator('.workspace-fullsheet').getByRole('button',{name:'Fermer',exact:true}).click();
  await appPage.getByRole('button',{name:'Annuler',exact:true}).click();
  await openFull();
  await registry.waitFor();
  check(await registry.count()===1,'A11 : Annuler restaure le registre dans la fiche');
  await appPage.close();
  check(pageErrors.length === 0, 'aucune erreur de page pendant le rendu (' + (pageErrors[0] || 'rien à signaler') + ')');
  await context.close();
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}

if (failures.length) {
  console.error(failures.length + ' contrôle(s) en échec.');
  process.exit(1);
}
console.log('divin-v5-p5-ui-browser : tous les contrôles sont au vert.');
