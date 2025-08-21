import { loadTendencies, applyChoice, resetAI } from './ai.js';
import { generateRoom } from './dungeon.js';

let tendencies = loadTendencies();
let runState = {hp:100,stamina:100,gold:0,depth:1};
let paused = false;

const $ = sel => document.querySelector(sel);

function renderTendencies(){
  const list = $('#tend-list');
  list.innerHTML = '';
  for(const [k,v] of Object.entries(tendencies)){
    const li = document.createElement('li');
    li.textContent = `${k}: ${v}`;
    list.appendChild(li);
  }
}

function logEvent(text){
  const div = document.createElement('div');
  div.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
  $('#events').prepend(div);
}

function renderPlayer(){
  $('#hp').textContent = `HP: ${runState.hp}`;
  $('#stamina').textContent = `Stamina: ${runState.stamina}`;
  $('#gold').textContent = `Gold: ${runState.gold}`;
  $('#depth').textContent = `${runState.depth}`;
}

function renderRoom(room){
  $('#room-title').textContent = room.title;
  $('#room-desc').textContent = room.description;
  const enc = $('#encounter');
  enc.innerHTML = '';
  const p = document.createElement('p');
  p.textContent = room.encounter.description || JSON.stringify(room.encounter);
  enc.appendChild(p);

  const choices = $('#choices');
  choices.innerHTML = '';
  room.choices.forEach(c=>{
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = c.text;
    btn.onclick = () => handleChoice(c, room);
    choices.appendChild(btn);
  });
}

function handleChoice(choice, room){
  if(paused) return;
  // Apply tendency changes
  tendencies = applyChoice(tendencies, choice.deltas || {});
  renderTendencies();

  // Resolve a basic outcome using room.encounter and tendencies
  const enc = room.encounter;
  if(enc.type === 'enemy'){
    // simple combat resolution influenced by aggression weight
    const aggression = Math.max(0, tendencies.aggression);
    const playerRoll = Math.random()*1.5 + (0.5 + aggression*0.2);
    const enemyRoll = Math.random()*enc.power;
    if(playerRoll >= enemyRoll){
      const goldGain = Math.round(5 + Math.random()*10 * (1 + tendencies.hoarder*0.1));
      runState.gold += goldGain;
      logEvent(`You defeated ${enc.name}. Gained ${goldGain} gold.`);
    }else{
      runState.hp -= Math.round(10 + enc.power*4);
      logEvent(`You were wounded by ${enc.name}. Lost HP.`);
    }
  }else if(enc.type === 'treasure'){
    const loot = Math.round(enc.lootLevel * (1 + tendencies.hoarder*0.2));
    runState.gold += loot;
    logEvent(`You opened treasure and got ${loot} gold.`);
  }else if(enc.type === 'npc'){
    if(enc.friendly || choice.tag === 'mercy'){
      runState.stamina = Math.min(100, runState.stamina + 10);
      logEvent(`You aided the NPC. Stamina +10.`);
    }else{
      runState.hp -= 5;
      logEvent(`Conflict with NPC. HP -5.`);
    }
  } else {
    logEvent(`You chose: ${choice.text}`);
  }

  // small random depth increase and generate next room
  runState.depth += 1;
  renderPlayer();

  const nextRoom = generateRoom(tendencies, runState.depth);
  renderRoom(nextRoom);
}

/* Run / UI control */
function newRun(){
  runState = {hp:100,stamina:100,gold:0,depth:1};
  tendencies = loadTendencies();
  renderPlayer();
  renderTendencies();
  logEvent("New run started.");
  const room = generateRoom(tendencies, runState.depth);
  renderRoom(room);
}

function hookUI(){
  $('#new-run').addEventListener('click', newRun);
  $('#reset-ai').addEventListener('click', ()=>{ resetAI(); tendencies = loadTendencies(); renderTendencies(); logEvent("AI reset."); });
  $('#pause-btn').addEventListener('click', (e)=>{ togglePause(e.clientX, e.clientY); });

  // keyboard P to pause/resume
  window.addEventListener('keydown', (ev)=>{
    if(ev.key.toLowerCase() === 'p'){
      togglePause(window.innerWidth/2, window.innerHeight/2);
    }
  });

  // resume button
  $('#resume-btn').addEventListener('click', ()=>{ closePause(); });

  // click outside radial menu to close
  $('#pause-overlay').addEventListener('pointerdown', (ev)=>{
    // if clicking the overlay background (not menu items), close
    if(ev.target.id === 'pause-overlay' || ev.target.id === 'explosion-origin') closePause();
  });
}

/* Pause menu: "mouse exploding into a menu" */
function togglePause(x,y){
  const overlay = $('#pause-overlay');
  if(paused){
    closePause();
    return;
  }
  paused = true;
  overlay.classList.remove('hidden');
  overlay.style.pointerEvents = 'auto';
  overlay.setAttribute('aria-hidden', 'false');
  const origin = $('#explosion-origin');
  origin.style.left = `${x}px`;
  origin.style.top = `${y}px`;
  origin.style.opacity = '1';
  // animate origin "explosion"
  origin.animate([
    { transform: 'translate(-50%,-50%) scale(0.2)', opacity: 1 },
    { transform: 'translate(-50%,-50%) scale(6)', opacity: 0 }
  ], {duration: 420, easing: 'cubic-bezier(.2,.9,.2,1)'});

  // build radial items
  buildRadialMenu(x,y);
}

function buildRadialMenu(cx, cy){
  const menu = $('#radial-menu');
  menu.innerHTML = '';
  menu.style.left = '0px';
  menu.style.top = '0px';

  const items = [
    {id:'resume',label:'Resume',color:'stealth',action:closePause},
    {id:'save',label:'Save Run',color:'hoarder',action:()=>{ logEvent('Saved run (prototype, localStorage)'); }},
    {id:'settings',label:'Settings',color:'mercy',action:()=>{ logEvent('Settings opened (placeholder)'); }},
    {id:'quit',label:'Quit',color:'aggression',action:()=>{ logEvent('Quit to title (prototype)'); }}
  ];

  // radial spread angles around 360 degrees, offset to feel natural
  const spread = Math.min(220, 60 + runState.depth*6);
  const startAngle = -90 - spread/2;
  const step = spread / (items.length - 1 || 1);

  items.forEach((it, idx)=>{
    const angle = (startAngle + step * idx) * (Math.PI/180);
    // target radius scaled by viewport
    const r = Math.min(160, 80 + runState.depth*4);
    const tx = Math.round(cx + Math.cos(angle)*r);
    const ty = Math.round(cy + Math.sin(angle)*r);

    const div = document.createElement('button');
    div.className = 'radial-item';
    div.setAttribute('role','menuitem');
    div.style.left = `${cx}px`;
    div.style.top = `${cy}px`;
    div.innerHTML = `<span class="dot ${it.color}"></span>${it.label}`;
    div.addEventListener('click', (e)=>{
      e.stopPropagation();
      it.action();
      closePause();
    });

    menu.appendChild(div);

    // cause a small stagger so they pop outward
    requestAnimationFrame(()=>{
      // set transform target after a short delay to animate outwards
      setTimeout(()=>{
        div.style.left = `${tx}px`;
        div.style.top = `${ty}px`;
        div.classList.add('show');
      }, 30 + idx * 40);
    });
  });

  // show resume central button after a beat
  setTimeout(()=>{
    $('#resume-btn').style.display = 'block';
  }, 260);
}

function closePause(){
  const overlay = $('#pause-overlay');
  paused = false;
  overlay.classList.add('hidden');
  overlay.style.pointerEvents = 'none';
  overlay.setAttribute('aria-hidden', 'true');
  $('#resume-btn').style.display = 'none';
  // clear radial items for next time
  $('#radial-menu').innerHTML = '';
}

/* init */
function init(){
  hookUI();
  renderPlayer();
  renderTendencies();
  const room = generateRoom(tendencies, runState.depth);
  renderRoom(room);
  logEvent("Prototype loaded. Make choices to teach the dungeon your style.");
}

init();