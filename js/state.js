export function createInitialState(character, floor, content) {
  const attrs = {...character.attributes};
  return {
    schemaVersion: 1,
    engineVersion: "0.4.0",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    character: {
      ...character,
      attributes: attrs,
      health: 20,
      maxHealth: 20,
      skills: [...new Set(character.skills || [])],
      abilities: [...(character.abilities || [])],
      personalityTraits: [...(character.personalityTraits || [])],
      personalityTraitNames: [...(character.personalityTraitNames || [])],
      speciesId: character.speciesId || "human",
      backgroundId: character.backgroundId || character.originId || null,
      classId: character.classId || null
    },
    world: {
      floorId: floor.id,
      currentPassage: floor.startPassage,
      flags: {},
      visited: [floor.startPassage],
      inventory: [],
      audience: 0,
      achievements: [],
      journal: ["You entered the dungeon. The welcome package was presumably lost in transit."],
      eventLog: []
    },
    settings: {rollMode:"random", showRollDetails:true}
  };
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}
