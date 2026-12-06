export class EventBus {
  constructor(){ this.listeners = new Map(); }
  on(type, callback){
    if(!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(callback);
    return () => this.listeners.get(type)?.delete(callback);
  }
  emit(type, payload={}){
    const event = {type, payload, timestamp:new Date().toISOString()};
    for(const callback of this.listeners.get(type) || []) callback(event);
    for(const callback of this.listeners.get("*") || []) callback(event);
    return event;
  }
}
