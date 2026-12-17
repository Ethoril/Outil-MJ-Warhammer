import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, createStaticServer } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = createStaticServer({ root, pages: { '/blank': '<!doctype html><title>Test Campagne</title>', '/favicon.ico': { status: 204 } }, headers: { 'Access-Control-Allow-Origin': '*' } });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await blockExternalNetwork(page.context(), origin);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && !response.url().endsWith('/blank')) console.error(`HTTP ${response.status()} ${response.url()}`); });
  page.on('requestfailed', request => console.error(`Request failed ${request.url()}: ${request.failure()?.errorText}`));
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()); });
  await page.goto(`${origin}/blank`);
  await page.setContent('<section id="workspace-play"></section><main id="mount"></main>');
  for (const css of ['js/ui/workspace.css', 'js/ui/campaign-workspace.css', 'MJ.css', 'js/ui/style-maquette.css']) {
    await page.addStyleTag({ url: `${origin}/${css}` });
  }
  const maladies = [
    { critique: 'Blessure au ventre', terme: 'Blessure purulente', nomVO: 'Festering Wound', folio: 180 },
    { critique: 'Hémorragie interne', terme: 'pourriture du sang', nomVO: 'Blood Rot', folio: 179 }
  ];
  await page.evaluate(async ({ origin, maladies }) => {
    const { mountCampaignWorkspace } = await import(`${origin}/js/ui/campaign-workspace.js`);
    const { V5_CRIT_DATA } = await import(`${origin}/js/data/v5-crits.js`);
    const { criticalEffectLine } = await import(`${origin}/js/ui/resolution-panel/critical.js`);
    const { planSequelae } = await import(`${origin}/js/core/v5-sequelae.js`);
    const sequelles = maladies.map(({ critique }, index) => {
      const effect = V5_CRIT_DATA.BODY.find(row => row.name === critique);
      document.querySelector('#workspace-play').append(criticalEffectLine({ effect, effectRoll: effect.max }));
      const maladie = planSequelae({ sequela: effect.parsed }).find(row => row.kind === 'disease');
      return { ...maladie, id: `s${index + 2}`, participantId: 'p1', status: 'open' };
    });
    // Formes conformes à assertState et à la projection listAftermathSequelae du Store.
    const incident = (id, participantId, cause) => ({ id, participantId, source: { kind: 'wounds-lost', cause }, injuryDay: 0,
      status: 'open', bandaged: false, requiresSurgery: false, surgeryCompleted: false, subjectKind: 'person', infection: false, dailyChecks: [], treatments: [] });
    const state = { schemaVersion: 1, revision: 0, calendar: { schemaVersion: 1, originDay: 0, currentDay: 3 },
      incidents: [incident('w1', 'p1', 'Coup de lance'), incident('w2', 'absent', 'Chute')],
      diseases: ['Fièvre', 'Plaies purulentes', 'Pourriture du sang'].map((label, index) => ({
        id: `d${index + 1}`, participantId: 'p1', label, remainingDays: 2, status: 'active', careLog: []
      })),
      sequelae: [{ id: 's1', participantId: 'p1', kind: 'broken-bone', status: 'open', label: 'Fracture', phase: 'awaiting-test' }, ...sequelles], receipts: [] };
    const pending = [{ sequelaId: 's1', participantId: 'p1', kind: 'fracture-final-test', label: 'Fracture' }];
    const participants = [{ id: 'p1', name: 'Agnès', hp: 6, maxHp: 12 }, { id: 'p2', name: 'Bertin', hp: 10, maxHp: 10 }];
    const data = { state, pending, participants, calls: 0, seconds: 90061 };
    const Store = {
      getCampaignSeconds: () => data.seconds,
      getAftermathState: () => structuredClone(data.state),
      listAftermathSequelae: () => ({ day: data.state.calendar.currentDay, sequelae: structuredClone(data.state.sequelae), pending: structuredClone(data.pending), incidents: [], characteristics: {} }),
      listAftermathProposals: () => [{ participantId: 'p1', effectName: 'Entaille critique', criticalId: 'c1' }],
      listAftermathSubjects: () => structuredClone(data.participants),
      listFollowedCharacterConflicts: () => [],
      getAftermathRowLabel: () => '',
      getAftermathSubjectPlace: () => 'aucun'
    };
    window.campaignTest = { data, view: mountCampaignWorkspace({ root: document.querySelector('#mount'), Store, onAdvanceTime: () => { data.calls++; } }) };
  }, { origin, maladies });

  // Ressources locales déjà chargées. Le pseudo-élément doit être lisible dans Jouer et hors de sa palette (Campagne).
  await page.context().setOffline(true);
  assert.equal(await page.evaluate(() => navigator.onLine), false);
  async function verifierInfobulle(zone, nom, folio) {
    const terme = zone.locator('.terme-regle').and(zone.getByText(nom, { exact: true }));
    await expect(terme, nom).toHaveCount(1);
    await expect(terme).toBeVisible();
    const texte = await terme.getAttribute('data-infobulle');
    assert.match(texte, /fièvre.*malaise/i);
    assert.ok(texte.endsWith(` — Livre de base V5 p. ${folio}`), texte);
    await expect(terme).toHaveAttribute('aria-description', texte);
    const style = () => terme.evaluate(el => {
      const bulle = getComputedStyle(el, '::after');
      return { display: bulle.display, content: bulle.content, clic: bulle.pointerEvents, fond: bulle.backgroundColor };
    });
    const verifierAffichage = async () => {
      const bulle = await style();
      assert.equal(bulle.display, 'block', nom);
      assert.equal(bulle.content, JSON.stringify(texte), nom);
      assert.equal(bulle.clic, 'none', nom);
      assert.notEqual(bulle.fond, 'rgba(0, 0, 0, 0)', `Infobulle transparente : ${nom}`);
    };
    // Le Tab du contrôle précédent peut avoir donné le focus à ce terme.
    await terme.evaluate(el => el.blur());
    await terme.hover();
    await verifierAffichage();
    await page.mouse.move(0, 0);
    assert.equal((await style()).display, 'none');
    // Revenir par le clavier depuis le contrôle suivant, sans survol.
    await terme.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(terme).toBeFocused();
    await expect(terme).not.toHaveCSS('outline-style', 'none');
    await verifierAffichage();
    await page.keyboard.press('Tab');
    assert.equal((await style()).display, 'none');
  }
  for (const { critique, terme, folio } of maladies) {
    const ligne = page.locator('.workspace-critical-effect').filter({ hasText: critique });
    await verifierInfobulle(ligne, terme, folio);
    await expect(ligne).toContainText(`${terme}.`);
  }
  await page.locator('#workspace-play').evaluate(el => el.remove());
  const mount = page.locator('#mount');
  await expect(mount.getByRole('heading', { name: 'Campagne', exact: true })).toBeVisible();
  await expect(mount).toContainText('1 j 1 h 1 min 1 s');
  await expect(mount).toContainText('Convalescence : jour 3');
  await expect(mount).toContainText('Test de fin de guérison');
  await expect(mount).toContainText('Entaille critique');
  await expect(mount).toContainText('Coup de lance');
  await expect(mount).toContainText('Fièvre');
  await expect(mount).toContainText('Fracture');
  const detail = mount.getByLabel('Détail du suivi');
  const suivis = detail.locator('[data-campaign-fold-toggle="suivis"]');
  await suivis.click();
  const synthese = detail.locator('.campaign-detail-followups');
  for (const { nomVO, folio } of maladies) await verifierInfobulle(synthese, nomVO, folio);
  const soins = detail.locator('[data-campaign-fold-toggle="soins"]');
  // La dernière infobulle se déploie sur le haut du bouton suivant. Il doit rester cliquable.
  await synthese.getByText('Blood Rot', { exact: true }).focus();
  await soins.click({ position: { x: 120, y: 8 } });
  await expect(soins).toHaveAttribute('aria-expanded', 'true');
  await detail.locator('.workspace-aftermath-diseases > summary').click();
  for (const { nomVO, folio } of maladies) await verifierInfobulle(detail.locator('.workspace-aftermath-sequela h5'), nomVO, folio);
  for (const [nom, folio] of [['Plaies purulentes', 180], ['Pourriture du sang', 179]]) {
    await verifierInfobulle(detail.locator('.workspace-aftermath-disease p'), nom, folio);
  }
  await page.context().setOffline(false);
  const absent = mount.getByRole('button', { name: /Ancien suivi/ });
  await absent.click();
  await expect(mount.getByLabel('Détail du suivi')).toContainText('Chute');
  await expect(mount.getByLabel('Détail du suivi')).toContainText('Ancien suivi sans personnage');
  await mount.getByRole('button', { name: 'Avec suivi' }).click();
  await expect(mount.getByRole('button', { name: /Bertin/ })).toHaveCount(0);
  await expect(absent).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => window.campaignTest.view.render());
  await expect(mount.getByRole('button', { name: 'Avec suivi' })).toBeFocused();
  await expect(mount.getByRole('button', { name: 'Avec suivi' })).toHaveAttribute('aria-pressed', 'true');
  await absent.click();
  await page.evaluate(() => window.campaignTest.view.render());
  await expect(absent).toBeFocused();
  await expect(absent).toHaveAttribute('aria-pressed', 'true');
  await mount.getByRole('button', { name: 'Avancer le temps…' }).click();
  assert.equal(await page.evaluate(() => window.campaignTest.data.calls), 1);
  for (const width of [1440, 900, 520]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `débordement horizontal à ${width}px`);
  }

  // Un registre et une rencontre vides ne doivent pas être représentés comme un suivi fictif.
  await page.evaluate(async ({ origin }) => {
    const { createAftermathState } = await import(`${origin}/js/core/v5-aftermath.js`);
    const { mountCampaignWorkspace } = await import(`${origin}/js/ui/campaign-workspace.js`);
    window.campaignTest.view.destroy();
    const Store = { getCampaignSeconds: () => null, getAftermathState: () => createAftermathState(), listAftermathSubjects: () => [], listFollowedCharacterConflicts: () => [], getAftermathRowLabel: () => '', getAftermathSubjectPlace: () => 'aucun', listAftermathSequelae: () => ({ sequelae: [], pending: [] }), listAftermathProposals: () => [] };
    window.campaignTest.empty = mountCampaignWorkspace({ root: document.querySelector('#mount'), Store });
  }, { origin });
  await expect(mount).toContainText('Aucun participant ni personnage suivi');
  await expect(mount).toContainText('Aucun personnage sélectionné');
  await expect(mount).not.toContainText('Campagne indisponible');

  // « Retirer du suivi » : personnage suivi hors rencontre, soigné ; avec un suivi ouvert, il faut un second clic.
  await page.evaluate(async ({ origin }) => {
    const { createAftermathState } = await import(`${origin}/js/core/v5-aftermath.js`);
    const { mountCampaignWorkspace } = await import(`${origin}/js/ui/campaign-workspace.js`);
    window.campaignTest.empty.destroy();
    const data = { subjects: [{ id: 'suivi:pc1', name: 'Bhelgi', hp: 17, maxHp: 17, offEncounter: true }, { id: 'p9', name: 'Gunnar', hp: 8, maxHp: 8 }], deleted: [] };
    const Store = { getCampaignSeconds: () => null, getAftermathState: () => createAftermathState(), listAftermathSubjects: () => structuredClone(data.subjects), listFollowedCharacterConflicts: () => [], getAftermathRowLabel: () => '', getAftermathSubjectPlace: () => 'aucun', listAftermathSequelae: () => ({ sequelae: [], pending: [] }), listAftermathProposals: () => [],
      previewFollowedCharacterRemoval: id => ({ archived: id === 'pc1' ? 1 : 0 }),
      deletePersistentCharacter: async id => { data.deleted.push(id); data.subjects = data.subjects.filter(row => row.id !== `suivi:${id}`); } };
    window.campaignTest.release = { data, view: mountCampaignWorkspace({ root: document.querySelector('#mount'), Store }) };
  }, { origin });
  await mount.getByRole('button', { name: /Gunnar/ }).click();
  await expect(mount.getByRole('button', { name: 'Retirer du suivi' }), 'un participant de la rencontre ne se retire pas d’ici').toHaveCount(0);
  await mount.getByRole('button', { name: /Bhelgi/ }).click();
  await mount.getByRole('button', { name: 'Retirer du suivi' }).click();
  assert.deepEqual(await page.evaluate(() => window.campaignTest.release.data.deleted), [], 'un suivi ouvert : pas de retrait au premier clic');
  await mount.getByRole('button', { name: /Confirmer : retirer et archiver 1 suivi ouvert/ }).click();
  assert.deepEqual(await page.evaluate(() => window.campaignTest.release.data.deleted), ['pc1']);
  await expect(mount.getByRole('button', { name: /Bhelgi/ })).toHaveCount(0);
  assert.deepEqual(errors, []);
  console.log('Campagne : infobulles de maladies hors ligne, données, sélection, filtre, focus, temps, état vide et retrait du suivi : OK.');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
