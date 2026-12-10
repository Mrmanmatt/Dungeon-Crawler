export function calculateMaxHealth(character){const endurance=Number(character.attributes?.endurance||5);return Math.max(12,24+(endurance-5)*3+Number(character.healthBonus||0)+Number(character.classHealthBonus||0));}
export function createInitialState(character,floor,content){
 const attrs={...character.attributes},startLocation=floor.startLocation||floor.startPassage,startPassage=content.map?.locations?.find(x=>x.id===startLocation)?.defaultPassageId||startLocation;
 return {schemaVersion:1,engineVersion:"0.6.0",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),
 character:{...character,attributes:attrs,health:calculateMaxHealth(character),maxHealth:calculateMaxHealth(character),incapacitated:false,recoveryUntil:null,skills:[...new Set(character.skills||[])],abilities:[...(character.abilities||[])],personalityTraits:[...(character.personalityTraits||[])],personalityTraitNames:[...(character.personalityTraitNames||[])],speciesId:character.speciesId||"human",backgroundId:character.backgroundId||character.originId||null,classId:character.classId||null},
 world:{floorId:floor.id,currentLocation:startLocation,currentPassage:startPassage,gameMinutes:0,mapExploration:{[content.map?.id||"map_first_descent"]:{explored:[startLocation],pointsOfInterest:[]}},locationStates:{},flags:{},visited:[startLocation],inventory:[],audience:0,achievements:[],journal:["You entered the dungeon. The welcome package was presumably lost in transit."],eventLog:[]},
 settings:{rollMode:"random",showRollDetails:true}};
}
export function cloneState(state){return JSON.parse(JSON.stringify(state));}
