import {rollCheck} from "./rules.js";
import {cloneState} from "./state.js";
export class GameEngine {
 constructor(state,content,bus){
  this.state=state;this.content=content;this.bus=bus;const w=state.world;
  w.actionAttempts||={};w.achievementHistory||=[];w.relationships||={};w.flags||={};w.visited||=[w.currentPassage];w.eventLog||=[];w.journal||=[];w.gameMinutes||=0;w.mapExploration||={};w.locationStates||={};
  const mapId=content.map?.id||"map_first_descent";w.mapExploration[mapId]||={explored:[],pointsOfInterest:[]};w.mapExploration[mapId].explored||=[];
  w.currentLocation||=w.currentPassage||content.map?.startLocation;
  if(!this.getLocation(w.currentLocation))w.currentLocation=content.map?.startLocation||content.map?.locations?.[0]?.id;
  const current=content.passages[w.currentPassage];if(!current||(current.locationId&&current.locationId!==w.currentLocation))w.currentPassage=this.defaultPassageFor(w.currentLocation);
  if(!w.mapExploration[mapId].explored.includes(w.currentLocation))w.mapExploration[mapId].explored.push(w.currentLocation);
  if(!w.visited.includes(w.currentLocation))w.visited.push(w.currentLocation);
  state.character.maxHealth||=24;state.character.health=Math.min(state.character.health??state.character.maxHealth,state.character.maxHealth);state.character.incapacitated||=false;
  bus.on("*",e=>{this.state.world.eventLog.unshift({type:e.type,text:this.describeEvent(e),at:e.timestamp});this.state.world.eventLog=this.state.world.eventLog.slice(0,20);});
 }
 describeEvent(e){const p=e.payload||{};return p.message||e.type.replaceAll("_"," ");}
 getLocation(id){return (this.content.map?.locations||[]).find(x=>x.id===id);}
 defaultPassageFor(locationId){const loc=this.getLocation(locationId),id=loc?.defaultPassageId||loc?.passageIds?.[0]||locationId;return this.content.passages[id]?id:Object.keys(this.content.passages).find(k=>this.content.passages[k].locationId===locationId);}
 getPassage(){return this.content.passages[this.state.world.currentPassage]||this.content.passages[this.state.world.currentLocation];}
 getCurrentLocation(){return this.getLocation(this.state.world.currentLocation);}
 attemptKey(action){return `${this.state.world.currentPassage}:${action.id}`;}
 hasItem(id){return this.state.world.inventory.some(i=>i.id===id&&i.quantity>0);}
 hasSkill(id){return (this.state.character.skills||[]).includes(id)||Number(this.state.character.skillRanks?.[id]||0)>0;}
 getConnection(fromId,toId,connectionId=null){return (this.content.map?.connections||[]).find(e=>(!connectionId||e.id===connectionId)&&((e.from===fromId&&e.to===toId)||(!e.oneWay&&e.to===fromId&&e.from===toId)));}
 getConnectionAvailability(edge){
  const w=this.state.world;
  if(edge.requiresFlags&&!edge.requiresFlags.every(f=>!!w.flags[f]))return {available:false,reason:edge.lockedText||"This route is still locked."};
  if(edge.requiresAnyFlags&&!edge.requiresAnyFlags.some(f=>!!w.flags[f]))return {available:false,reason:edge.lockedText||"This route is still locked."};
  if(edge.requiresItem&&!this.hasItem(edge.requiresItem))return {available:false,reason:edge.lockedText||`Requires ${this.content.items[edge.requiresItem]?.name||"a required item"}.`};
  if(edge.blockedWhenFlag&&w.flags[edge.blockedWhenFlag])return {available:false,reason:edge.blockedText||"This route is blocked."};
  if(edge.blocked&&!edge.blockedWhenFlag)return {available:false,reason:edge.blockedText||"This route is blocked."};
  return {available:true};
 }
 getExitActions(){
  const here=this.state.world.currentLocation;
  return (this.content.map?.connections||[]).filter(e=>e.from===here||(!e.oneWay&&e.to===here)).map(edge=>{
   const destination=edge.from===here?edge.to:edge.from;
   return {id:`exit_${edge.id}_${destination}`,type:"move",destination,connectionId:edge.id,label:edge.label||`Travel to ${this.getLocation(destination)?.mapLabel||"the next area"}`,detail:edge.detail||"Move through this route. You can normally return the same way.",timeCostMinutes:edge.timeCostMinutes??5};
  });
 }
 availableActions(){return [...(this.getPassage()?.actions||[]),...this.getExitActions()];}
 getActionAvailability(action){
  const w=this.state.world,attempts=w.actionAttempts[this.attemptKey(action)]||0,policy=action.attemptPolicy||"one_time";
  if(action.type==="move"){const edge=(this.content.map?.connections||[]).find(e=>e.id===action.connectionId);return edge?this.getConnectionAvailability(edge):{available:false,reason:"That route no longer exists."};}
  if(action.requiresFlags&&!action.requiresFlags.every(f=>!!w.flags[f]))return {available:false,reason:action.lockedText||"You don't yet have what is needed."};
  if(action.requiresAnyFlag&&!action.requiresAnyFlag.some(f=>!!w.flags[f]))return {available:false,reason:action.lockedText||"You don't yet have what is needed."};
  if(action.requiresAnyFlags&&!action.requiresAnyFlags.some(f=>!!w.flags[f]))return {available:false,reason:action.lockedText||"You don't yet have what is needed."};
  if(action.hideIfFlag&&w.flags[action.hideIfFlag])return {available:false,reason:action.hiddenText||"That opportunity has passed."};
  if(action.requiresSkill&&!this.hasSkill(action.requiresSkill))return {available:false,reason:action.lockedText||`Requires ${action.requiresSkill.replaceAll("_"," ")}.`};
  if(action.requiresItem&&!this.hasItem(action.requiresItem))return {available:false,reason:action.lockedText||`Requires ${this.content.items[action.requiresItem]?.name||"a required item"}.`};
  if(action.disableWhenFlag&&w.flags[action.disableWhenFlag])return {available:false,reason:action.spentText||"That option is no longer available."};
  if(policy==="one_time"&&attempts>0)return {available:false,reason:action.spentText||"You've already tried this."};
  if(policy==="state_dependent"&&attempts>0){const retry=action.retryWhen||{};if(retry.flag&&!w.flags[retry.flag])return {available:false,reason:retry.text||"The situation must change before you can try again."};}
  return {available:true,attempts,policy};
 }
 performAction(actionId){
  if(this.state.character.incapacitated)throw new Error("You are incapacitated. Recover before taking another action.");
  const action=this.availableActions().find(a=>a.id===actionId);if(!action)throw new Error("That action is not available here.");
  const availability=this.getActionAvailability(action);if(!availability.available)throw new Error(availability.reason);
  if(action.type==="move"){
   this.advanceTime(action.timeCostMinutes||5);this.moveTo(action.destination,action.connectionId);
   const text=`You travel to ${this.getPassage()?.title||action.destination}.`;this.state.world.journal.unshift(text);
   this.bus.emit("action_resolved",{message:action.label,result:{actionId,actionLabel:action.label,text}});
   return {actionId,actionLabel:action.label,text,movement:true};
  }
  const key=this.attemptKey(action),attempts=this.state.world.actionAttempts[key]||0;
  if(attempts>0&&action.attemptPolicy==="repeatable_with_cost")this.applyEffects(action.retryCost||[]);
  const check=action.check?rollCheck(action.check,this.state.character):{outcome:"success",total:0,die:0,difficulty:0,attributeModifier:0,skillRank:0},outcome=check.outcome;
  const destination=action.destinations?.[outcome]||action.destinations?.[outcome==="critical_success"?"success":outcome==="critical_failure"?"failure":outcome]||action.destination;
  const passageDestination=action.passageDestinations?.[outcome]||action.passageDestinations?.[outcome==="critical_success"?"success":outcome==="critical_failure"?"failure":outcome]||action.passageDestination;
  if(destination&&destination!==this.state.world.currentLocation&&!this.getConnection(this.state.world.currentLocation,destination))throw new Error("That action points to a location that is not physically connected.");
  if(passageDestination){const target=this.content.passages[passageDestination];if(!target||(target.locationId||passageDestination)!==this.state.world.currentLocation)throw new Error("That story passage is not part of this location.");}
  this.state.world.actionAttempts[key]=attempts+1;
  const text=action.outcomes?.[outcome]||action.outcomes?.[outcome==="critical_success"?"success":outcome==="critical_failure"?"failure":outcome]||action[outcome]||action.success||"You complete the action.";
  this.applyEffects(action.effects?.[outcome]||action.effects?.[outcome==="critical_success"?"success":outcome==="critical_failure"?"failure":outcome]||[]);
  this.advanceTime(action.timeCostMinutes??10);
  const result={actionId,actionLabel:action.label,text,check,attempt:attempts+1,attemptPolicy:action.attemptPolicy||"one_time"};
  this.state.world.journal.unshift(text);this.bus.emit("action_resolved",{message:`${action.label}: ${outcome.replaceAll("_"," ")}`,result});
  if(destination)this.moveTo(destination);if(passageDestination)this.switchPassage(passageDestination);return result;
 }
 switchPassage(id){const p=this.content.passages[id];if(!p||(p.locationId||id)!==this.state.world.currentLocation)throw new Error("That passage is not available in this location.");this.state.world.currentPassage=id;this.bus.emit("passage_changed",{message:`You focus on ${p.title}.`});}
 moveTo(id,connectionId=null){
  const from=this.state.world.currentLocation;
  if(id!==from){const edge=this.getConnection(from,id,connectionId);if(!edge)throw new Error("There is no physical route between these locations.");const status=this.getConnectionAvailability(edge);if(!status.available)throw new Error(status.reason);}
  const loc=this.getLocation(id);if(!loc)throw new Error(`Unknown location: ${id}`);
  this.state.world.currentLocation=id;this.state.world.currentPassage=this.defaultPassageFor(id);
  if(!this.state.world.visited.includes(id))this.state.world.visited.push(id);
  const map=this.state.world.mapExploration[this.content.map?.id||"map_first_descent"];if(map&&!map.explored.includes(id))map.explored.push(id);
  for(const flag of loc.onEnterFlags||[])if(!this.state.world.flags[flag]){this.state.world.flags[flag]=true;this.bus.emit("world_flag_set",{message:`Discovery recorded: ${flag.replaceAll("_"," ")}`});}
  this.bus.emit("location_changed",{message:`Entered ${this.getPassage()?.title||id}`});
 }
 applyEffects(effects){
  for(const effect of effects||[])switch(effect.type){
   case "health_change":{
    const before=this.state.character.health,endurance=Number(this.state.character.attributes?.endurance||5);
    const damage=effect.amount<0?Math.max(1,Math.ceil(Math.abs(effect.amount)*(1-Math.max(-0.25,Math.min(0.25,(endurance-5)*0.05))))):0,applied=effect.amount<0?-damage:effect.amount;
    this.state.character.health=Math.max(0,Math.min(this.state.character.maxHealth,before+applied));
    if(this.state.character.health===0&&before>0){this.state.character.incapacitated=true;this.bus.emit("crawler_incapacitated",{message:"You have been incapacitated."});}
    if(this.state.character.health>0)this.state.character.incapacitated=false;
    this.bus.emit("health_changed",{message:`Health ${effect.amount>=0?"restored":"lost"}: ${Math.abs(effect.amount)}`});break;
   }
   case "item_add":this.addItem(effect.itemId);break;
   case "item_remove":this.removeItem(effect.itemId,effect.quantity||1);break;
   case "flag_set":this.state.world.flags[effect.flag]=true;this.bus.emit("world_flag_set",{message:`Discovery recorded: ${effect.flag.replaceAll("_"," ")}`});break;
   case "flag_clear":delete this.state.world.flags[effect.flag];break;
   case "audience_change":this.state.world.audience=Math.max(0,this.state.world.audience+effect.amount);this.bus.emit("audience_changed",{message:`Audience ${effect.amount>=0?"increased":"decreased"} by ${Math.abs(effect.amount)}`});break;
   case "achievement":this.unlockAchievement(effect.achievementId);break;
   case "relationship":this.state.world.relationships[effect.characterId]=(this.state.world.relationships[effect.characterId]||0)+effect.amount;this.bus.emit("relationship_changed",{message:`Your standing with ${effect.characterId.replaceAll("_"," ")} changed`});break;
   case "event":this.bus.emit("world_event",{message:effect.name});break;
  }
 }
 advanceTime(minutes=10){const w=this.state.world,before=Math.floor((w.gameMinutes||0)/60);w.gameMinutes=(w.gameMinutes||0)+minutes;const hours=Math.floor(w.gameMinutes/60)-before;if(hours>0&&!this.state.character.incapacitated){const heal=Math.min(hours,this.state.character.maxHealth-this.state.character.health);if(heal>0){this.state.character.health+=heal;this.bus.emit("health_changed",{message:`Natural recovery: +${heal} HP`});}}}
 rest(minutes=60){if(this.state.character.incapacitated)throw new Error("You cannot rest while incapacitated.");this.advanceTime(minutes);const before=this.state.character.health;this.state.character.health=Math.min(this.state.character.maxHealth,before+Math.max(3,Math.floor(this.state.character.maxHealth*.2)));const healed=this.state.character.health-before;this.state.world.journal.unshift(`Rested for ${minutes} minutes; recovered ${healed} HP.`);this.bus.emit("rest_completed",{message:`Rested for ${minutes} minutes; recovered ${healed} HP.`});return healed;}
 recoverFromIncapacitation(){const c=this.state.character;if(!c.incapacitated)return false;this.advanceTime(60);c.health=Math.max(1,Math.ceil(c.maxHealth*.25));c.incapacitated=false;const item=this.state.world.inventory.find(i=>i.type!=="key_item"&&i.quantity>0);if(item){item.quantity--;if(item.quantity<=0)this.state.world.inventory=this.state.world.inventory.filter(x=>x!==item);}this.state.world.journal.unshift("You regained consciousness after an enforced recovery. Some supplies are missing.");this.bus.emit("crawler_recovered",{message:"You regain consciousness. The dungeon has not been kind."});return true;}
 addItem(id){const item=this.content.items[id];if(!item)return;const existing=this.state.world.inventory.find(i=>i.id===id);if(existing)existing.quantity+=item.quantity||1;else this.state.world.inventory.push({...item});this.bus.emit("item_acquired",{message:`Acquired: ${item.name}`});}
 removeItem(id,quantity=1){const item=this.state.world.inventory.find(i=>i.id===id);if(!item)return;item.quantity-=quantity;if(item.quantity<=0)this.state.world.inventory=this.state.world.inventory.filter(i=>i.id!==id);}
 unlockAchievement(id){if(this.state.world.achievements.includes(id))return;const a=this.content.achievements[id];if(!a)return;this.state.world.achievements.push(id);this.state.world.achievementHistory.push({id,at:new Date().toISOString()});if(a.reward?.audience){this.state.world.audience+=a.reward.audience;this.bus.emit("audience_changed",{message:`Achievement reward: +${a.reward.audience} audience points`});}this.state.world.journal.unshift(`Achievement unlocked: ${a.title}`);this.bus.emit("achievement_unlocked",{message:`NEW ACHIEVEMENT! ${a.title}`,achievement:a});if(a.commentary)this.bus.emit("announcer_commentary",{message:a.commentary,title:a.title});}
 useItem(id){if(this.state.character.incapacitated)throw new Error("You cannot use items while incapacitated.");const item=this.state.world.inventory.find(i=>i.id===id);if(!item||!item.use)throw new Error("That item cannot be used here.");if((item.use.type==="health_change"||item.use.type==="health_percent")&&this.state.character.health>=this.state.character.maxHealth)throw new Error("Your health is already full.");if(item.use.type==="health_percent")this.applyEffects([{type:"health_change",amount:Math.ceil(this.state.character.maxHealth*item.use.amount)}]);else this.applyEffects([item.use]);this.removeItem(id,1);this.state.world.journal.unshift("Used "+item.name+".");this.bus.emit("item_used",{message:"Used "+item.name});}
 snapshot(){return cloneState(this.state);}
}
