import {EventBus} from "./events.js";
import {Storage} from "./storage.js";
import {createInitialState} from "./state.js";
import {GameEngine} from "./engine.js";

// Increment BUILD_VERSION for every published patch.
const BUILD_VERSION = "0.3.1";
const ENGINE_VERSION = "0.3.1";

const $ = s => document.querySelector(s);
const bus = new EventBus();
let options, floor, content, state, engine, lastResult=null, achievementTimer=null;
bus.on("achievement_unlocked", e => showAchievement(e.payload.achievement));

async function loadData(){
  [options,floor,content]=await Promise.all([
    fetch("./data/shared/character-options.json").then(r=>r.json()),
    fetch("./data/test-floor/floor.json").then(r=>r.json()),
    fetch("./data/test-floor/content.json").then(r=>r.json())
  ]);
}
function fillSelect(selector,items){
  $(selector).innerHTML=items.map(x=>`<option value="${x.id}">${x.name}</option>`).join("");
}
function selectedBuild(){
  const origin=options.origins.find(x=>x.id===$("#origin-select").value);
  const faction=options.factions.find(x=>x.id===$("#faction-select").value);
  const spec=options.specialisms.find(x=>x.id===$("#specialism-select").value);
  const attributes={...options.baseAttributes};
  for(const source of [origin,spec]) for(const [k,v] of Object.entries(source.attributes||{})) attributes[k]+=v;
  return {name:$("#name-input").value.trim()||"Unnamed Crawler",originId:origin.id,origin:origin.name,originDescription:origin.description,factionId:faction.id,faction:faction.name,specialismId:spec.id,specialism:spec.name,specialismDescription:spec.description,attributes,skills:[...new Set([...(origin.skills||[]),...(spec.skills||[])])],skillRanks:{}};
}
function renderAttributePreview(){
  const c=selectedBuild();
  $("#attribute-preview").innerHTML=Object.entries(c.attributes).map(([k,v])=>`<span class="stat-pill">${k}<b>${v}</b></span>`).join("");
}
function startGame(){
  state=createInitialState(selectedBuild(),floor,content);
  engine=new GameEngine(state,content,bus);
  $("#setup-screen").hidden=true; $("#game-screen").hidden=false;
  lastResult=null; renderAll(); saveGame();
}
function continueGame(saved){
  state=saved; engine=new GameEngine(state,content,bus);
  $("#setup-screen").hidden=true; $("#game-screen").hidden=false;
  renderAll(); toast("Saved crawler loaded");
}
function saveGame(){
  if(!state) return;
  try{state=Storage.save(state); $("#save-status").textContent="Saved locally";}
  catch(e){$("#save-status").textContent="Save unavailable";}
}
function showAchievement(achievement){
  if(!achievement) return;
  const banner=$("#achievement-banner");
  $("#achievement-title").textContent=achievement.title;
  $("#achievement-commentary").textContent=achievement.commentary||achievement.description||"The system has noticed. Try not to make it regret that.";
  const reward=achievement.reward||{};
  const rewardText=[];
  if(reward.audience) rewardText.push(`${reward.audience} audience points`);
  if(reward.xp) rewardText.push(`${reward.xp} XP`);
  if(reward.title) rewardText.push(`Title: ${reward.title}`);
  $("#achievement-reward").textContent=rewardText.length?`REWARD: ${rewardText.join(" · ")}`:"REWARD: Acknowledgement. Don't get used to it.";
  banner.hidden=false; banner.classList.remove("show"); requestAnimationFrame(()=>banner.classList.add("show"));
  if(achievementTimer) clearTimeout(achievementTimer);
  achievementTimer=setTimeout(()=>{banner.classList.remove("show");setTimeout(()=>banner.hidden=true,350);},9500);
}
function toast(message){
  const el=$("#toast"); el.textContent=message; el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"),1800);
}
function renderAll(){
  const p=engine.getPassage();
  $("#floor-label").textContent=`FLOOR 01 · ${floor.name.toUpperCase()}`;
  $("#location-title").textContent=p.title;
  $("#passage-title").textContent=p.title;
  $("#passage-description").textContent=p.description;
  $("#passage-tags").innerHTML=(p.tags||[]).map(t=>`<span class="tag">${t}</span>`).join("");
  $("#health-value").textContent=`${state.character.health} / ${state.character.maxHealth}`;
  const locMeta=document.getElementById("location-meta"); if(locMeta) locMeta.textContent=`${state.world.visited.length} locations discovered · ${state.world.audience} audience points`;
  $("#action-list").innerHTML=p.actions.map(a=>{const status=engine.getActionAvailability(a);return `<button class="action-button" data-action="${a.id}" ${status.available?"":"disabled"}><strong>${a.label}</strong><small>${status.available?(a.detail||"Explore this option"):status.reason}</small></button>`}).join("");
  $("#event-log").innerHTML=state.world.eventLog.slice(0,5).map(e=>`<div class="log-entry">${escapeHtml(e.text)}</div>`).join("")||'<div class="log-entry">No events yet. Enjoy the silence while it lasts.</div>';
  renderCharacter(); renderInventory(); renderAchievements(); renderJournal(); renderSystem();
  $("#result-panel").hidden=!lastResult;
  if(lastResult){
    const r=lastResult, c=r.check;
    $("#result-panel").innerHTML=`<h3>${outcomeTitle(c.outcome)}</h3><p>${escapeHtml(r.text)}</p><div class="roll-line">D20: ${c.die} · Modifier: ${c.attributeModifier+c.skillRank} · Total: ${c.total} · Difficulty: ${c.difficulty}</div>`;
  }
  bindActions();
}
function renderCharacter(){
  const c=state.character;
  $("#view-character").innerHTML=`<div class="section-kicker">CRAWLER PROFILE</div><h2>${escapeHtml(c.name)}</h2><div class="info-card"><h3>${escapeHtml(c.origin)} · ${escapeHtml(c.faction)}</h3><p>${escapeHtml(c.originDescription)}</p><p><b>Specialism:</b> ${escapeHtml(c.specialism)} — ${escapeHtml(c.specialismDescription)}</p></div><div class="section-kicker" style="margin:22px 0 10px">ATTRIBUTES</div><div class="sheet-grid">${Object.entries(c.attributes).map(([k,v])=>`<div class="sheet-stat"><span>${k}</span><strong>${v}</strong></div>`).join("")}</div><div class="info-card"><h3>Skills</h3><p>${c.skills.length?c.skills.map(pretty).join(" · "):"No trained skills yet."}</p><p class="system-note">Skill bonuses are applied automatically when a matching check is made.</p></div>`;
}
function renderInventory(){
  const inv=state.world.inventory;
  $("#view-inventory").innerHTML=`<div class="section-kicker">CARRIED EQUIPMENT</div><h2>Inventory</h2><div class="info-card">${inv.length?inv.map(i=>`<div class="item-row"><div><b>${escapeHtml(i.name)}</b><small>${escapeHtml(i.description)}</small></div><div><b>×${i.quantity}</b>${i.use?`<button class="use-item" data-item="${i.id}">Use</button>`:""}</div></div>`).join(""):'<p>Your pockets are empty. A rare moment of organisation.</p>'}</div>`;
  document.querySelectorAll(".use-item").forEach(b=>b.addEventListener("click",()=>{try{engine.useItem(b.dataset.item);lastResult=null;saveGame();renderAll();toast("Item used");}catch(e){toast(e.message)}}));
}
function renderAchievements(){
  const unlocked=state.world.achievements||[];
  const all=Object.values(content.achievements||{});
  const count=$("#achievement-count"); if(count) count.textContent=unlocked.length;
  const cards=all.map(a=>{
    const earned=unlocked.includes(a.id);
    const record=(state.world.achievementHistory||[]).find(x=>x.id===a.id);
    const reward=a.reward?.audience?`${a.reward.audience} audience points`:"Special recognition";
    return `<article class="achievement-card ${earned?"earned":"locked"}"><div class="achievement-symbol">${earned?"★":"?"}</div><div class="achievement-card-copy"><div class="achievement-card-top"><b>${earned?escapeHtml(a.title):"Undisclosed achievement"}</b><span>${earned?"UNLOCKED":"LOCKED"}</span></div><p>${earned?escapeHtml(a.description):"The system has not seen you do this yet. It is watching."}</p>${earned&&a.commentary?`<small>${escapeHtml(a.commentary)}</small>`:""}<div class="achievement-card-reward">${earned?`Earned${record?.at?` · ${new Date(record.at).toLocaleString()}`:""}`:`Potential reward · ${escapeHtml(reward)}`}</div></div></article>`;
  }).join("");
  $("#view-achievements").innerHTML=`<div class="section-kicker">SYSTEM RECOGNITION</div><h2>Achievements</h2><div class="achievement-summary"><strong>${unlocked.length} <span>/ ${all.length}</span></strong><div><b>Recognised accomplishments</b><small>The system remembers. Unfortunately for you, it remembers everything.</small></div></div><div class="achievement-list">${cards}</div>`;
}
function renderJournal(){
  $("#view-journal").innerHTML=`<div class="section-kicker">FIELD NOTES</div><h2>Journal & discoveries</h2><div class="info-card"><h3>Journal</h3>${state.world.journal.slice(0,20).map(x=>`<div class="journal-row"><span>${escapeHtml(x)}</span></div>`).join("")}</div><div class="info-card"><h3>Audience</h3><p>${state.world.audience} audience points</p></div>`;
}
function renderSystem(){
  $("#view-system").innerHTML=`<div class="section-kicker">GAME SYSTEM</div><h2>Save & system tools</h2><div class="info-card"><h3>Local save</h3><p>Your progress is stored in this browser. Export a backup before clearing browser data or moving devices.</p><div class="system-actions"><button id="export-save">Export save JSON</button><button id="import-save">Import save JSON</button><button id="reset-save">Reset crawler</button><input type="file" id="import-file" accept="application/json" hidden></div></div><div class="info-card"><h3>Build identification</h3><p><b>Build:</b> ${BUILD_VERSION}</p><p><b>Engine:</b> ${ENGINE_VERSION}</p><p><b>Content:</b> ${floor.version}</p><p><b>Save schema:</b> ${state.schemaVersion}</p><p class="system-note">Compare these numbers with the latest release note when checking whether GitHub Pages has deployed an update.</p></div><div class="info-card"><h3>Prototype diagnostics</h3><p>${state.world.visited.length} locations visited · ${state.world.eventLog.length} recent events · ${Object.keys(state.world.flags).length} world flags</p><p class="system-note">Developer controls will be separated from player-facing tools later.</p></div>`;
  $("#export-save").addEventListener("click",()=>Storage.export(state));
  $("#import-save").addEventListener("click",()=>$("#import-file").click());
  $("#import-file").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const imported=await Storage.import(f);continueGame(imported);saveGame();}catch(err){toast(err.message)}});
  $("#reset-save").addEventListener("click",()=>{if(confirm("Reset this crawler and start again?")){Storage.clear();state=null;$("#game-screen").hidden=true;$("#setup-screen").hidden=false;toast("Save cleared");}});
}
function bindActions(){
  document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{
    try{
      lastResult=engine.performAction(b.dataset.action);
      saveGame();renderAll();
    }catch(e){toast(e.message)}
  }));
}
function switchView(view){
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  document.querySelectorAll(".view").forEach(v=>{v.hidden=v.id!==`view-${view}`;v.classList.toggle("active",!v.hidden)});
}
function outcomeTitle(o){return ({critical_success:"Exceptional result",success:"Success",partial:"Partial success",failure:"Failure",critical_failure:"Critical failure"})[o]||o}
function pretty(s){return s.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

async function init(){
  await loadData();
  fillSelect("#origin-select",options.origins);fillSelect("#faction-select",options.factions);fillSelect("#specialism-select",options.specialisms);
  ["#origin-select","#faction-select","#specialism-select"].forEach(s=>$(s).addEventListener("change",renderAttributePreview));
  $("#randomise-button").addEventListener("click",()=>{
    for(const [sel,list] of [["#origin-select",options.origins],["#faction-select",options.factions],["#specialism-select",options.specialisms]]) $(sel).value=list[Math.floor(Math.random()*list.length)].id;
    renderAttributePreview();
  });
  $("#start-button").addEventListener("click",startGame);
  $("#save-button").addEventListener("click",()=>{saveGame();toast("Game saved");});
  document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
  $("#achievement-dismiss").addEventListener("click",()=>{const b=$("#achievement-banner");b.classList.remove("show");setTimeout(()=>b.hidden=true,350);});
  renderAttributePreview();
  try{const saved=Storage.load();if(saved){$("#load-existing-button").hidden=false;$("#load-existing-button").addEventListener("click",()=>continueGame(saved));}}catch(e){toast("Existing save could not be loaded");}
  bus.on("announcer_commentary",e=>{lastResult={...lastResult,text:`${lastResult?.text||""}\n\nANNOUNCER: ${e.payload.message}`.trim()};});
}
init().catch(e=>{console.error(e);$("#setup-screen").innerHTML=`<h1>Unable to load game data</h1><p>Run this project from a local web server or GitHub Pages so its data files can be loaded.</p><p>${escapeHtml(e.message)}</p>`;});
