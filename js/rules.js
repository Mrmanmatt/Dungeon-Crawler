export function rollCheck({attribute, skill, difficulty}, character, rng=Math.random) {
  const die = Math.floor(rng()*20)+1;
  const score = Number(character.attributes[attribute] || 0);
  const attributeModifier = Math.floor((score-5)/2);
  const skillRank = Number(character.skillRanks?.[skill] ?? ((character.skills || []).includes(skill) ? 1 : 0));
  const total = die + attributeModifier + skillRank;
  let outcome;
  if(die === 20) outcome = "critical_success";
  else if(die === 1) outcome = "critical_failure";
  else if(total >= difficulty+4) outcome = "success";
  else if(total >= difficulty) outcome = "partial";
  else outcome = "failure";
  return {die, attribute, attributeModifier, skill, skillRank, total, difficulty, outcome};
}
