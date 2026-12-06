const SAVE_KEY = "dungeonCrawler.foundation.save.v1";
export const Storage = {
  save(state){
    const snapshot = JSON.parse(JSON.stringify(state));
    snapshot.updatedAt = new Date().toISOString();
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    return snapshot;
  },
  load(){
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(parsed.schemaVersion !== 1) throw new Error("This save uses an unsupported version.");
    return parsed;
  },
  export(state){
    const blob = new Blob([JSON.stringify(state,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `dungeon-crawler-${state.character.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.json`;
    a.click(); URL.revokeObjectURL(url);
  },
  async import(file){
    const parsed = JSON.parse(await file.text());
    if(parsed.schemaVersion !== 1 || !parsed.character || !parsed.world) throw new Error("That file is not a compatible crawler save.");
    return parsed;
  },
  clear(){ localStorage.removeItem(SAVE_KEY); }
};
