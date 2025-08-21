// Simple procedural room generator influenced by adaptation params
import { adaptationParams } from './ai.js';

// Utility
function randChoice(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function clamp(n,min,max){ return Math.max(min,Math.min(max,n)); }

export function generateRoom(tendencies, depth=1){
  const adapt = adaptationParams(tendencies);
  // base themes
  const themes = [
    {id:'trap',weight:0.2 + adapt.stealthWeight*0.5, title:"Trap-filled Corridor"},
    {id:'ambush',weight:0.2 + adapt.aggressionWeight*0.6, title:"Ambush Site"},
    {id:'treasure',weight:0.2 + adapt.hoarderWeight*0.7, title:"Hidden Chamber"},
    {id:'sanctum',weight:0.1 + adapt.mercyWeight*0.6, title:"Quiet Sanctum"},
    {id:'mystery',weight:0.3, title:"Strange Antechamber"},
  ];

  // weighted pick
  const total = themes.reduce((s,t)=>s+t.weight,0);
  let r = Math.random()*total;
  let chosen = themes.find(t => { r -= t.weight; return r <= 0; }) || themes[0];

  // encounter details adapt to tendencies
  const baseEnemyPower = clamp(1 + adapt.aggressionWeight*1.5 + depth*0.2, 0.5, 5);
  const lootQuality = clamp(1 + adapt.hoarderWeight*1.2 - adapt.stealthWeight*0.3 + depth*0.1, 0.5, 4);

  const room = {
    id: `room-${Date.now()}-${Math.floor(Math.random()*1000)}`,
    title: chosen.title,
    description: generateDescription(chosen.id, adapt),
    encounter: generateEncounter(chosen.id, baseEnemyPower, lootQuality),
    choices: generateChoices(chosen.id, adapt)
  };
  return room;
}

function generateDescription(id, adapt){
  switch(id){
    case 'trap': return `You notice faint scratch marks and tripwires. The dungeon seems to reward caution.`;
    case 'ambush': return `Shadows shift in the corners — something is waiting to test your blade.`;
    case 'treasure': return `You sense wealth hidden here, but traps may guard it jealously.`;
    case 'sanctum': return `A calm room with old carvings; it feels like a place to catch your breath.`;
    default: return `The corridor is oddly quiet, the air tastes like old magic.`;
  }
}

function generateEncounter(id, power, lootQuality){
  const rand = Math.random();
  if(id === 'treasure' && rand < 0.6){
    return {type:'treasure',lootLevel: Math.round(lootQuality*10), description:`Chest with loot quality ${lootQuality.toFixed(2)}`};
  }
  if(id === 'sanctum' && rand < 0.5){
    return {type:'npc',friendly: Math.random() < 0.5, description: 'A weary traveler sits here.'};
  }
  // default enemy
  return {
    type:'enemy',
    name: randChoice(['Skeleton Warden','Cave Stalker','Hollow Guard','Acolyte']),
    power: +(power + Math.random()*0.8).toFixed(2),
    description: 'A hostile entity sizing you up.'
  };
}

function generateChoices(id, adapt){
  // Generic choice templates; effects increment tendencies
  const common = [
    {text:'Sneak past',deltas:{stealth:1},tag:'sneak'},
    {text:'Charge in',deltas:{aggression:1},tag:'charge'},
    {text:'Search for loot',deltas:{hoarder:1},tag:'loot'},
    {text:'Spare / Help',deltas:{mercy:1},tag:'mercy'}
  ];
  // bias which are shown depending on room type
  if(id === 'trap') return shuffleAndPick(common, 3);
  if(id === 'ambush') return shuffleAndPick(common, 3);
  if(id === 'treasure') return shuffleAndPick(common, 4);
  if(id === 'sanctum') return shuffleAndPick(common, 3);
  return shuffleAndPick(common, 3);
}

function shuffleAndPick(arr, n){
  const out = arr.slice().sort(()=>Math.random()-0.5).slice(0,n);
  return out;
}