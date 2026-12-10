import {EventBus} from "./events.js";
import {Storage} from "./storage.js";
import {createInitialState} from "./state.js";
import {GameEngine} from "./engine.js";

// Increment BUILD_VERSION for every published patch.
const BUILD_VERSION = "0.6.0";
const ENGINE_VERSION = "0.6.0";

const $ = s => document.querySelector(s);
const bus = new EventBus();
let options, floor, content, state, engine, lastResult=null, achievementTimer=null, selectedMapLocation=null, mapZoom=1;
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
  const species=options.species.find(x=>x.id===$("#species-select").value);
  const background=options.backgrounds.find(x=>x.id===$("#background-select").value);
  const traits=["#trait-one-select","#trait-two-select","#trait-three-select"].map(s=>options.personalityTraits.find(x=>x.id===$(s).value));
  const cls=options.classes.find(x=>x.id===$("#class-select").value);
  const faction=options.factions.find(x=>x.id===$("#faction-select").value);
  const attributes={...options.baseAttributes};
  for(const source of [species,background,cls,...traits]) for(const [k,v] of Object.entries(source?.attributes||{})) attributes[k]=(attributes[k]||0)+v;
  const skills=[...new Set([...(species.skills||[]),...(background.skills||[]),...(cls.skills||[]),...traits.flatMap(t=>t.skills||[])])];
  const abilities=[...(species.abilities||[]),...(background.abilities||[]),...(cls.abilities||[])];
  return {name:$("#name-input").value.trim()||"Unnamed Crawler",speciesId:species.id,species:species.name,speciesDescription:species.description,backgroundId:background.id,background:background.name,backgroundDescription:background.description,originId:background.id,origin:background.name,originDescription:background.description,personalityTraits:traits.map(t=>t.id),personalityTraitNames:traits.map(t=>t.name),classId:cls.id,className:cls.name,classDescription:cls.description,classAbilities:cls.abilities||[],factionId:faction.id,faction:faction.name,factionDescription:faction.description,specialismId:null,specialism:"Undeveloped",specialismDescription:"Your future specialisation has not yet emerged.",attributes,skills,skillRanks:{},abilities};
}
function renderAttributePreview(){
  const c=selectedBuild();
  $("#attribute-preview").innerHTML=Object.entries(c.attributes).map(([k,v])=>`<span class="stat-pill">${k}<b>${v}</b></span>`).join("");
}
function startGame(){
  const traitIds=["#trait-one-select","#trait-two-select","#trait-three-select"].map(s=>$(s).value);if(new Set(traitIds).size!==3){toast("Choose three different personality traits before entering.");return;}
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
  try{Storage.save(state); $("#save-status").textContent="Saved locally";}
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
  const clock=document.getElementById("game-clock");if(clock)clock.textContent=`${Math.floor((state.world.gameMinutes||0)/60)}h ${(state.world.gameMinutes||0)%60}m`;
  const recoverButton=document.getElementById("recover-button");if(recoverButton)recoverButton.hidden=!state.character.incapacitated;
  const locMeta=document.getElementById("location-meta"); if(locMeta) locMeta.textContent=`${state.world.visited.length} locations discovered · ${state.world.audience} audience points`;
  const available=engine.availableActions(),roomActions=available.filter(a=>a.type!=="move"),exits=available.filter(a=>a.type==="move");
  const actionButton=a=>{const status=engine.getActionAvailability(a);return `<button class="action-button ${a.type==="move"?"exit-action":""}" data-action="${escapeHtml(a.id)}" ${status.available?"":"disabled"}><strong>${escapeHtml(a.label)}</strong><small>${status.available?escapeHtml(a.detail||"Explore this option"):escapeHtml(status.reason)}</small></button>`;};
  $("#action-list").innerHTML=`${roomActions.length?`<div class="action-group"><div class="section-kicker">ROOM ACTIONS</div>${roomActions.map(actionButton).join("")}</div>`:""}${exits.length?`<div class="action-group exit-group"><div class="section-kicker">EXITS & ROUTES</div>${exits.map(actionButton).join("")}</div>`:""}${!roomActions.length&&!exits.length?`<div class="info-card"><h3>${escapeHtml(p.completionTitle||"No further actions")}</h3><p>${escapeHtml(p.completionText||"There are no available actions in this location.")}</p></div>`:""}`;
  $("#event-log").innerHTML=state.world.eventLog.slice(0,5).map(e=>`<div class="log-entry">${escapeHtml(e.text)}</div>`).join("")||'<div class="log-entry">No events yet. Enjoy the silence while it lasts.</div>';
  renderCharacter(); renderInventory(); renderAchievements(); renderJournal(); renderSystem(); renderMap();
  $("#result-panel").hidden=!lastResult;
  if(lastResult){
    const r=lastResult, c=r.check;
    $("#result-panel").innerHTML=`<h3>${outcomeTitle(c.outcome)}</h3><p>${escapeHtml(r.text)}</p><div class="roll-line">D20: ${c.die} · Modifier: ${c.attributeModifier+c.skillRank} · Total: ${c.total} · Difficulty: ${c.difficulty}</div>`;
  }
  bindActions();
  const rest=document.getElementById("rest-button");if(rest)rest.onclick=()=>{try{engine.rest(60);saveGame();renderAll();toast("You rest for an hour.");}catch(e){toast(e.message)}};
  const recover=document.getElementById("recover-button");if(recover)recover.onclick=()=>{engine.recoverFromIncapacitation();saveGame();renderAll();toast("You regain consciousness.");};
}
function renderMap(){
  const host=$("#view-map");if(!host)return;
  const map=content.map;if(!map){host.innerHTML="<h2>Map unavailable</h2>";return;}
  const record=state.world.mapExploration?.[map.id]||{explored:[]},known=new Set(record.explored||[]);
  const locations=map.locations||[],connections=map.connections||[];
  if(!locations.length){host.innerHTML="<h2>Map unavailable</h2>";return;}
  const width=map.width||1800,height=map.height||720;
  const markerGroups=[["npcs","●","npc-marker","NPC"],["hostiles","▲","hostile-marker","Detected hostile"],["loot","◆","loot-marker","Loot"],["hazards","!","hazard-marker","Hazard"],["pointsOfInterest","■","poi-marker","Point of interest"],["stairs","⇩","stairs-marker","Staircase"]];
  const markerVisible=m=>(!m.visibleWhenFlag||Boolean(state.world.flags[m.visibleWhenFlag]))&&(!m.hideWhenFlag||!state.world.flags[m.hideWhenFlag])&&(!m.hideWhenFlags||!m.hideWhenFlags.some(f=>state.world.flags[f]))&&(!m.requiresAnyFlags||m.requiresAnyFlags.some(f=>state.world.flags[f]));
  const markersFor=id=>markerGroups.flatMap(([key,glyph,cls,label])=>(map.markers?.[key]||[]).filter(m=>m.locationId===id&&markerVisible(m)).map(m=>({...m,glyph:m.glyph||glyph,cls:m.className||cls,label:m.label||label})));
  const roomShapes=locations.map(loc=>{
    const seen=known.has(loc.id),here=loc.id===state.world.currentLocation;
    return `<rect class="map-room-shape ${seen?"explored":"unknown"} ${here?"current":""} ${loc.kind==="corridor"?"corridor":""}" x="${loc.x}" y="${loc.y}" width="${loc.w}" height="${loc.h}" rx="${loc.kind==="corridor"?8:13}"/>`;
  }).join("");
  const routeLines=connections.map(edge=>{
    const a=known.has(edge.from),b=known.has(edge.to);if(!(map.showOutline||a||b))return "";
    const pts=(edge.path||[]).map(p=>p.join(",")).join(" "),availability=engine.getConnectionAvailability(edge);
    const stateClass=a&&b?"known":a||b?"hinted":"unknown",locked=!availability.available&&(a||b),mid=(edge.path||[])[Math.floor((edge.path||[]).length/2)]||[0,0];
    return `<polyline class="map-connection ${stateClass} ${locked?"locked":""}" points="${pts}"/>${edge.door?`<circle class="map-door ${locked?"locked":""}" cx="${mid[0]}" cy="${mid[1]}" r="7"/>`:""}`;
  }).join("");
  const roomButtons=locations.filter(loc=>known.has(loc.id)).map(loc=>{
    const here=loc.id===state.world.currentLocation,selected=selectedMapLocation===loc.id;
    const passageId=loc.defaultPassageId||loc.passageIds?.[0]||loc.id,title=content.passages[passageId]?.title||loc.mapLabel||"Mapped location";
    const markerHtml=markersFor(loc.id).map(m=>`<i class="${m.cls}" title="${escapeHtml(m.label)}" aria-label="${escapeHtml(m.label)}">${m.glyph}</i>`).join("");
    return `<button type="button" class="map-location explored ${here?"current":""} ${selected?"selected":""} ${loc.kind==="corridor"?"corridor":""}" data-map-location="${escapeHtml(loc.id)}" style="left:${loc.x}px;top:${loc.y}px;width:${loc.w}px;height:${loc.h}px" aria-pressed="${selected}" aria-label="${escapeHtml(title)}"><b>${escapeHtml(title)}</b><div class="map-markers">${here?'<i class="player-marker" aria-label="You are here">◆</i>':""}${markerHtml}</div></button>`;
  }).join("");
  const remoteMarkers=locations.filter(loc=>!known.has(loc.id)).flatMap(loc=>markersFor(loc.id).filter(m=>m.revealInUnexplored).map(m=>`<div class="map-remote-marker ${m.cls}" style="left:${loc.x+loc.w/2-12}px;top:${loc.y+loc.h/2-12}px" title="${escapeHtml(m.label)}" aria-label="${escapeHtml(m.label)}">${m.glyph}</div>`)).join("");
  const active=locations.find(x=>x.id===selectedMapLocation&&known.has(x.id))||locations.find(x=>x.id===state.world.currentLocation&&known.has(x.id));
  const preview=active?(()=>{
    const passageId=active.defaultPassageId||active.passageIds?.[0]||active.id,title=content.passages[passageId]?.title||active.mapLabel||"Mapped location";
    const currentPassage=content.passages[state.world.currentPassage],description=state.world.currentLocation===active.id&&currentPassage?.locationId===active.id?currentPassage.description:content.passages[passageId]?.description;
    const markers=markersFor(active.id),details=[active.id===state.world.currentLocation?"Your current location":"Previously explored",...markers.map(m=>m.label)];
    return `<div class="map-preview"><div><div class="section-kicker">LOCATION DETAILS</div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description||"No further details have been recorded.")}</p><small>${escapeHtml(details.join(" · "))}</small></div><button type="button" class="map-preview-close" data-map-clear aria-label="Close location preview">×</button></div>`;
  })():'<div class="map-preview map-preview-empty">Select an explored location to inspect what you know. Unknown rooms retain their fogged labels and occupants.</div>';
  const stageWidth=Math.ceil(width*mapZoom),stageHeight=Math.ceil(height*mapZoom);
  host.innerHTML=`<div class="section-kicker">FLOOR 01 · EXPLORATION</div><h2>${escapeHtml(map.title)}</h2><p class="system-note">The faint outline is the authored floor plan. Room details, routes and occupants become clearer as you explore. Map inspection never moves you or advances time.</p><div class="map-toolbar"><span>${known.size} / ${locations.length} locations explored</span><div><button type="button" data-map-zoom="out" aria-label="Zoom out">−</button><button type="button" data-map-zoom="reset" aria-label="Reset zoom">${Math.round(mapZoom*100)}%</button><button type="button" data-map-zoom="in" aria-label="Zoom in">+</button></div></div><div class="map-scroll"><div class="map-stage" style="width:${stageWidth}px;height:${stageHeight}px"><div class="dungeon-map-spatial" style="width:${width}px;height:${height}px;transform:scale(${mapZoom})"><svg class="map-routes" viewBox="0 0 ${width} ${height}" role="img" aria-label="Physical floor plan showing explored rooms and concealed areas">${routeLines}${roomShapes}</svg>${roomButtons}${remoteMarkers}</div></div></div>${preview}<div class="map-legend"><span>◆ You</span><span>● NPC</span><span>▲ Detected hostile</span><span>◆ Loot</span><span>! Hazard</span><span>■ Point of interest</span><span>⇩ Staircase</span></div>`;
  host.querySelectorAll("[data-map-location]").forEach(button=>{
    const id=button.dataset.mapLocation;
    const inspect=(restoreFocus=false)=>{if(selectedMapLocation!==id){selectedMapLocation=id;renderMap();if(restoreFocus){const next=[...host.querySelectorAll("[data-map-location]")].find(el=>el.dataset.mapLocation===id);next?.focus();}}};
    button.addEventListener("mouseenter",()=>{if(selectedMapLocation!==id&&window.matchMedia("(hover: hover)").matches)inspect(false);});
    button.addEventListener("focus",()=>inspect(true));
    button.addEventListener("click",()=>inspect(false));
  });
  host.querySelectorAll("[data-map-zoom]").forEach(button=>button.addEventListener("click",()=>{
    const mode=button.dataset.mapZoom;mapZoom=mode==="reset"?1:Math.max(.65,Math.min(1.6,mapZoom+(mode==="in"?.15:-.15)));renderMap();
  }));
  const clear=host.querySelector("[data-map-clear]");if(clear)clear.addEventListener("click",()=>{selectedMapLocation=null;renderMap();});
}
function renderCharacter(){
  const c=state.character;const traits=c.personalityTraitNames||[];const abilities=c.abilities||[];
  $("#view-character").innerHTML=`<div class="section-kicker">CRAWLER PROFILE</div><h2>${escapeHtml(c.name)}</h2><div class="info-card"><h3>${escapeHtml(c.species||"Human")} · ${escapeHtml(c.background||c.origin)}</h3><p>${escapeHtml(c.speciesDescription||"")}</p><p><b>Previous life:</b> ${escapeHtml(c.backgroundDescription||c.originDescription||"")}</p><p><b>Starting class:</b> ${escapeHtml(c.className||c.specialism||"Unclassified")}</p><p><b>Faction:</b> ${escapeHtml(c.faction||"Unaffiliated")}</p><p><b>Personality:</b> ${escapeHtml(traits.join(" · ")||"Not recorded")}</p></div><div class="section-kicker" style="margin:22px 0 10px">ATTRIBUTES</div><div class="sheet-grid">${Object.entries(c.attributes).map(([k,v])=>`<div class="sheet-stat"><span>${pretty(k)}</span><strong>${v}</strong></div>`).join("")}</div><div class="info-card"><h3>Skills</h3><p>${c.skills.length?c.skills.map(pretty).join(" · "):"No trained skills yet."}</p></div><div class="info-card"><h3>Abilities</h3><p>${abilities.length?abilities.map(a=>`<b>${escapeHtml(a.name)}</b> — ${escapeHtml(a.description)}`).join("<br>"):"No special abilities yet."}</p></div>`;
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
      const result=engine.performAction(b.dataset.action);
      lastResult=result.movement?null:result;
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
  fillSelect("#species-select",options.species);fillSelect("#background-select",options.backgrounds);fillSelect("#faction-select",options.factions);fillSelect("#class-select",options.classes);
  ["#trait-one-select","#trait-two-select","#trait-three-select"].forEach(s=>fillSelect(s,options.personalityTraits));
  $("#trait-one-select").value="charismatic";$("#trait-two-select").value="observant";$("#trait-three-select").value="resourceful";
  ["#species-select","#background-select","#faction-select","#class-select","#trait-one-select","#trait-two-select","#trait-three-select"].forEach(s=>$(s).addEventListener("change",()=>{const ids=["#trait-one-select","#trait-two-select","#trait-three-select"].map(x=>$(x).value);if(new Set(ids).size!==3){toast("Choose three different personality traits.");return;}renderAttributePreview();}));
  $("#randomise-button").addEventListener("click",()=>{
    for(const [sel,list] of [["#species-select",options.species],["#background-select",options.backgrounds],["#faction-select",options.factions],["#class-select",options.classes],["#trait-one-select",options.personalityTraits],["#trait-two-select",options.personalityTraits],["#trait-three-select",options.personalityTraits]]) $(sel).value=list[Math.floor(Math.random()*list.length)].id;
    if(new Set(["#trait-one-select","#trait-two-select","#trait-three-select"].map(s=>$(s).value)).size!==3){$("#trait-one-select").value="charismatic";$("#trait-two-select").value="observant";$("#trait-three-select").value="resourceful";}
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
