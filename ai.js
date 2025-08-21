// Tiny "AI" module: records tendencies and influences encounters.
// Stores state in localStorage so it "learns" across runs.

const STORAGE_KEY = "infdungeon:ai";

const defaultTendencies = {
  stealth: 0,
  aggression: 0,
  hoarder: 0,
  mercy: 0
};

export function loadTendencies(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return {...defaultTendencies};
    return {...defaultTendencies, ...JSON.parse(raw)};
  }catch(e){
    console.warn("ai load error", e);
    return {...defaultTendencies};
  }
}

export function saveTendencies(t){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(t));
}

// Apply a choice effect to tendencies
export function applyChoice(tendencies, deltas){
  const next = {...tendencies};
  for(const k of Object.keys(defaultTendencies)){
    if(deltas[k]) next[k] = (next[k] || 0) + deltas[k];
  }
  saveTendencies(next);
  return next;
}

// Derive adaptation parameters from tendencies
export function adaptationParams(tendencies){
  // Convert raw scores into normalized 0..1 weights
  const max = Math.max(1, Math.abs(tendencies.stealth), Math.abs(tendencies.aggression), Math.abs(tendencies.hoarder), Math.abs(tendencies.mercy));
  return {
    stealthWeight: Math.tanh(tendencies.stealth / (max*1.5)),
    aggressionWeight: Math.tanh(tendencies.aggression / (max*1.5)),
    hoarderWeight: Math.tanh(tendencies.hoarder / (max*1.5)),
    mercyWeight: Math.tanh(tendencies.mercy / (max*1.5))
  };
}

export function resetAI(){
  saveTendencies({...defaultTendencies});
}