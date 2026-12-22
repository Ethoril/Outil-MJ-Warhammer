/** Immunité à la Psychologie et Peur ressentie (livre de base V5 p. 119, 183, 184, 356, 358) : module feuille, sans import du cœur des règles. */
import{acquiredV5Talents}from'./v5-talent-registry.js';
import{sourceActive}from'./v5-talent-source.js';
import{participantKeywords,specializationMatches,traitTargetMatches}from'./creature-keywords.js';
export const hasTrait=(subject,pattern)=>[...(subject?.traits||[]),...(subject?.states||[]).map(s=>s?.name||s?.key||'')].some(t=>pattern.test(String(t?.name||t?.label||t||'')));
/** Cible d'une spécialisation : saisie explicite du MJ (`enemyGroup`) ou mots-clés de l'ennemi (`enemy`, participant). */
const enemyTarget=(enemyGroup,enemy)=>{const keywords=enemy?participantKeywords(enemy).ids:[];return{enemyGroup:enemyGroup||undefined,enemyKeywords:keywords.length?keywords:undefined};};
export function isPsychologyImmune(subject,{kind='fear',enemyGroup=null,enemy=null,ignoreUndeadImmunity=false,ignorePsychologyImmunity=false}={}){
 if(!subject||ignorePsychologyImmunity===true)return false;
 if((subject.states||[]).some(s=>s.key==='frenzy'&&sourceActive(s)))return true;
 const undead=hasTrait(subject,/mort[- ]vivant|undead/i);
 const psychImmune=hasTrait(subject,/immunit[eé].*psycholog|immune to psychology|nu[eé]e|swarm/i)||subject.extensions?.v5?.specialStates?.immuneToPsychology===true;
 if(psychImmune&&!(ignoreUndeadImmunity===true&&undead))return true;
 if((subject.states||[]).some(s=>['heart-of-the-wolf','ox-stands','beacon-of-virtue'].includes(s.key)))return true;
 const flags=subject.extensions?.v5?.specialStates;
 if(kind==='fear'&&(flags?.fearTerrorImmunity===true||flags?.fearImmune===true))return true;
 if(kind==='terror'&&(flags?.fearTerrorImmunity===true||flags?.fearImmune===true&&flags?.terrorAsFear===true))return true;
 if(kind==='fear'||kind==='intimidate'){
  if(hasTrait(subject,/marque de slaanesh|mark of slaanesh|sans peur.*tout/i))return true;
  if(hasTrait(subject,/belliqueux|belligerent/i)&&subject.extensions?.v5?.hasMomentum===true)return true;
  const target=enemyTarget(enemyGroup,enemy);
  // « Tout » vaut contre n'importe qui ; un talent sans cible notée, seulement contre un ennemi connu.
  const fearless=acquiredV5Talents(subject).some(t=>t.talentId==='talent-fearless'&&(t.specialization?specializationMatches(t.specialization,target):Boolean(target.enemyGroup||target.enemyKeywords)));
  const hatred=acquiredV5Talents(subject).some(t=>t.talentId==='talent-hatred'&&specializationMatches(t.specialization,target))||(subject.states||[]).some(s=>s.key==='hatred'&&specializationMatches(s.specialization,target));
  const hatredTrait=enemy&&traitTargetMatches(subject,['hatred','haine'],enemy);
  if(fearless||hatred||hatredTrait)return true;
 }
 return false;
}
/**
 * Peurs en cours dont le personnage subit les effets : une Peur dont il est devenu immunisé (Sans peur, Haine, Belliqueux avec l'Élan,
 * miracle ou sort) reste posée sans effet et reprend si l'immunité cesse. Les mots-clés de la source sont ceux notés à la rencontre.
 */
export function feltFears(subject){
 return(subject?.states||[]).filter(s=>s?.key==='fear-of-talent'&&sourceActive(s)&&!immuneToFearState(subject,s));
}
export function immuneToFearState(subject,s){
 return isPsychologyImmune(subject,{kind:'fear',enemyGroup:s.enemyGroup||null,enemy:s.enemyKeywords?.length?{keywords:s.enemyKeywords}:null,ignoreUndeadImmunity:s.ignoreUndeadImmunity===true,ignorePsychologyImmunity:s.ignorePsychologyImmunity===true});
}
