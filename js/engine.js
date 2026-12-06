import {rollCheck} from "./rules.js";
import {cloneState} from "./state.js";

export class GameEngine {
  constructor(state, content, bus){
    this.state = state; this.content = content; this.bus = bus;
    this.bus.on("*", e => {
      this.state.world.eventLog.unshift({type:e.type, text:this.describeEvent(e), at:e.timestamp});
      this.state.world.eventLog = this.state.world.eventLog.slice(0,12);
    });
  }
  describeEvent(e){
    const p=e.payload||{};
    return p.message || e.type.replaceAll("_"," ");
  }
  getPassage(){ return this.content.passages[this.state.world.currentPassage]; }
  availableActions(){ return this.getPassage()?.actions || []; }
  performAction(actionId){
    const action=this.availableActions().find(a=>a.id===actionId);
    if(!action) throw new Error("That action is not available here.");
    const check=action.check ? rollCheck(action.check,this.state.character) : {outcome:"success",total:0,die:0,difficulty:0};
    const text=action.outcomes?.[check.outcome] || action[check.outcome] || action.success || "You complete the action.";
    this.applyEffects(action.effects?.[check.outcome] || []);
    const result={actionId,actionLabel:action.label,text,check};
    this.bus.emit("action_resolved",{message:`${action.label}: ${check.outcome.replaceAll("_"," ")}`,result});
    this.state.world.journal.unshift(text);
    this.bus.emit("journal_updated",{message:"Journal updated"});
    return result;
  }
  applyEffects(effects){
    for(const effect of effects || []){
      switch(effect.type){
        case "health_change":
          this.state.character.health=Math.max(0,Math.min(this.state.character.maxHealth,this.state.character.health+effect.amount));
          this.bus.emit("health_changed",{message:`Health ${effect.amount>=0?"restored":"lost"}: ${Math.abs(effect.amount)}`});
          break;
        case "item_add":
          this.addItem(effect.itemId);
          break;
        case "flag_set":
          this.state.world.flags[effect.flag]=true;
          this.bus.emit("world_flag_set",{message:`Discovery recorded: ${effect.flag.replaceAll("_"," ")}`});
          break;
        case "audience_change":
          this.state.world.audience=Math.max(0,this.state.world.audience+effect.amount);
          this.bus.emit("audience_changed",{message:`Audience ${effect.amount>=0?"increased":"decreased"} by ${Math.abs(effect.amount)}`});
          break;
        case "achievement":
          this.unlockAchievement(effect.achievementId);
          break;
        case "event":
          this.bus.emit("world_event",{message:effect.name});
          break;
      }
    }
  }
  addItem(id){
    const item=this.content.items[id]; if(!item) return;
    const existing=this.state.world.inventory.find(i=>i.id===id);
    if(existing) existing.quantity += item.quantity || 1;
    else this.state.world.inventory.push({...item});
    this.bus.emit("item_acquired",{message:`Acquired: ${item.name}`});
  }
  unlockAchievement(id){
    if(this.state.world.achievements.includes(id)) return;
    const achievement=this.content.achievements[id]; if(!achievement) return;
    this.state.world.achievements.push(id);
    if(achievement.reward?.audience) this.state.world.audience += achievement.reward.audience;
    this.bus.emit("achievement_unlocked",{message:`Achievement unlocked: ${achievement.title}`,achievement});
    if(achievement.commentary) this.bus.emit("announcer_commentary",{message:achievement.commentary,title:achievement.title});
  }
  moveTo(passageId){
    if(!this.content.passages[passageId]) throw new Error("Unknown destination.");
    this.state.world.currentPassage=passageId;
    if(!this.state.world.visited.includes(passageId)) this.state.world.visited.push(passageId);
    this.bus.emit("location_changed",{message:`Entered ${this.content.passages[passageId].title}`});
  }
  useItem(id){
    const item=this.state.world.inventory.find(i=>i.id===id);
    if(!item || !item.use) throw new Error("That item cannot be used here.");
    this.applyEffects([item.use]);
    item.quantity--;
    if(item.quantity<=0) this.state.world.inventory=this.state.world.inventory.filter(i=>i.id!==id);
    this.bus.emit("item_used",{message:`Used ${item.name}`});
  }
  snapshot(){ return cloneState(this.state); }
}
