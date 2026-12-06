import {rollCheck} from "./rules.js";
import {cloneState} from "./state.js";
export class GameEngine {
  constructor(state, content, bus){
    this.state=state; this.content=content; this.bus=bus;
    this.state.world.actionAttempts ||= {};
    this.bus.on("*",e=>{this.state.world.eventLog.unshift({type:e.type,text:this.describeEvent(e),at:e.timestamp});this.state.world.eventLog=this.state.world.eventLog.slice(0,12);});
  }
  describeEvent(e){const p=e.payload||{};return p.message||e.type.replaceAll("_"," ");}
  getPassage(){return this.content.passages[this.state.world.currentPassage];}
  availableActions(){return this.getPassage()?.actions||[];}
  attemptKey(action){return `${this.state.world.currentPassage}:${action.id}`;}
  getActionAvailability(action){
    const policy=action.attemptPolicy||"one_time", attempts=this.state.world.actionAttempts[this.attemptKey(action)]||0;
    if(action.requiresFlag&&!this.state.world.flags[action.requiresFlag])return {available:false,reason:action.unavailableText||"You don't yet have what is needed."};
    if(action.disableWhenFlag&&this.state.world.flags[action.disableWhenFlag])return {available:false,reason:action.spentText||"That option is no longer available."};
    if(policy==="one_time"&&attempts>0)return {available:false,reason:action.spentText||"You've already tried this."};
    if(policy==="state_dependent"&&attempts>0){const flag=action.retryWhen?.flag;if(!flag||!this.state.world.flags[flag])return {available:false,reason:action.retryWhen?.text||"The situation needs to change before you can try again."};}
    return {available:true,attempts,policy};
  }
  performAction(actionId){
    const action=this.availableActions().find(a=>a.id===actionId);if(!action)throw new Error("That action is not available here.");
    const availability=this.getActionAvailability(action);if(!availability.available)throw new Error(availability.reason);
    const key=this.attemptKey(action), attempts=this.state.world.actionAttempts[key]||0;
    if(attempts>0&&action.attemptPolicy==="repeatable_with_cost")this.applyEffects(action.retryCost||[]);
    const check=action.check?rollCheck(action.check,this.state.character):{outcome:"success",total:0,die:0,difficulty:0,attributeModifier:0,skillRank:0};
    this.state.world.actionAttempts[key]=attempts+1;
    const text=action.outcomes?.[check.outcome]||action[check.outcome]||action.success||"You complete the action.";
    this.applyEffects(action.effects?.[check.outcome]||[]);
    const result={actionId,actionLabel:action.label,text,check,attempt:attempts+1,attemptPolicy:action.attemptPolicy||"one_time"};
    this.bus.emit("action_resolved",{message:`${action.label}: ${check.outcome.replaceAll("_"," ")}`,result});
    this.state.world.journal.unshift(text);this.bus.emit("journal_updated",{message:"Journal updated"});return result;
  }
  applyEffects(effects){for(const effect of effects||[]){switch(effect.type){
    case "health_change":this.state.character.health=Math.max(0,Math.min(this.state.character.maxHealth,this.state.character.health+effect.amount));this.bus.emit("health_changed",{message:`Health ${effect.amount>=0?"restored":"lost"}: ${Math.abs(effect.amount)}`});break;
    case "item_add":this.addItem(effect.itemId);break;
    case "flag_set":this.state.world.flags[effect.flag]=true;this.bus.emit("world_flag_set",{message:`Discovery recorded: ${effect.flag.replaceAll("_"," ")}`});break;
    case "flag_clear":delete this.state.world.flags[effect.flag];this.bus.emit("world_flag_cleared",{message:`Condition changed: ${effect.flag.replaceAll("_"," ")}`});break;
    case "audience_change":this.state.world.audience=Math.max(0,this.state.world.audience+effect.amount);this.bus.emit("audience_changed",{message:`Audience ${effect.amount>=0?"increased":"decreased"} by ${Math.abs(effect.amount)}`});break;
    case "achievement":this.unlockAchievement(effect.achievementId);break;
    case "event":this.bus.emit("world_event",{message:effect.name});break;
  }}}
  addItem(id){const item=this.content.items[id];if(!item)return;const existing=this.state.world.inventory.find(i=>i.id===id);if(existing)existing.quantity+=item.quantity||1;else this.state.world.inventory.push({...item});this.bus.emit("item_acquired",{message:`Acquired: ${item.name}`});}
  unlockAchievement(id){if(this.state.world.achievements.includes(id))return;const a=this.content.achievements[id];if(!a)return;this.state.world.achievements.push(id);if(a.reward?.audience)this.state.world.audience+=a.reward.audience;this.bus.emit("achievement_unlocked",{message:`Achievement unlocked: ${a.title}`,achievement:a});if(a.commentary)this.bus.emit("announcer_commentary",{message:a.commentary,title:a.title});}
  moveTo(id){if(!this.content.passages[id])throw new Error("Unknown destination.");this.state.world.currentPassage=id;if(!this.state.world.visited.includes(id))this.state.world.visited.push(id);this.bus.emit("location_changed",{message:`Entered ${this.content.passages[id].title}`});}
  useItem(id){const item=this.state.world.inventory.find(i=>i.id===id);if(!item||!item.use)throw new Error("That item cannot be used here.");this.applyEffects([item.use]);item.quantity--;if(item.quantity<=0)this.state.world.inventory=this.state.world.inventory.filter(i=>i.id!==id);this.bus.emit("item_used",{message:`Used ${item.name}`});}
  snapshot(){return cloneState(this.state);}
}
