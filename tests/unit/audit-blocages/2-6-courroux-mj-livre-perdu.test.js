import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, priest, snap } from '../../helpers/divin-b5-fixture.mjs';

// Cas 2.6 de l'audit : un Courroux décidé par le MJ (gm-wrath) lié à un suivi quotidien
// du livre perdu (dailyWrathId) est bloqué dès que le résultat modifié tombe sur 6-15,
// ce qui empêche d'incrémenter resolvedDays. Une validation avec rappel journalisé
// « à jouer à la main » doit exister.

const daily=s=>priest(s).extensions.v5.divineDailyWraths||[];
const tome=(extra={})=>({cult:'Myrmidia',label:'Liber Bubonicus perdu',reason:'Perte constatée par le MJ',...extra});
const gm=(id,extra={})=>({actorId:'priest',kind:'gm-wrath',cult:'Myrmidia',reason:'Jour du livre perdu',wrathRoll:5,dailyWrathId:id,executionId:'l8-2-6-'+Math.random().toString(36).slice(2),...extra});
async function advance(s,seconds){const clock=snap(s).extensions.v5.gameClock,command={seconds,reason:'Temps L8',eventId:'clock-v1:'+clock.revision+':l8-'+seconds,clockBaseRevision:clock.revision};return s.advanceCampaignTime(command);}

test('2.6 — Courroux MJ lié au livre perdu sur 11-15 : validation avec rappel « à jouer à la main » et jour incrémenté',async()=>{
  const{store}=await fixture(1);
  await store.startDivineDailyWrath('priest',tome());
  const id=daily(store)[0].id;
  await advance(store,86400);
  assert.equal(store.getDivineDailyWrathStatus('priest',id).dueDays,1);
  // sin = 1 et wrathRoll = 5 -> résultat modifié 15 -> ligne wrath:11-15 (dépend d'un vrai Test de Prière).
  // Hors suivi quotidien, la ligne reste bloquée (comportement d’origine conservé).
  const free=store.previewDivineAbsolution({...gm(id),dailyWrathId:undefined});
  assert.equal(free.ready,false,'sans suivi quotidien lié, la ligne 6-15 reste à jouer à la main');
  assert.equal(free.status,'blocked');
  assert.match(free.error,/à jouer à la main/);
  // Avec le suivi quotidien lié, l’aperçu est appliquable et porte le rappel.
  const p=store.previewDivineAbsolution(gm(id));
  assert.equal(p.ready,true,p.error);
  assert.equal(p.wrath.resultId,'wrath:11-15');
  assert.match(p.wrath.manualPlay?.reminder||'',/à jouer à la main/);
  const r=await store.applyDivineAbsolution({preview:p});
  assert.equal(r.ok,true,r.error);
  assert.equal(daily(store)[0].resolvedDays,1,'le jour du suivi quotidien est incrémenté');
  assert.equal(store.getDivineDailyWrathStatus('priest',id).dueDays,0);
  assert.ok(snap(store).log.some(row=>/à jouer à la main/.test(row.text||'')),'le rappel est journalisé');
});
