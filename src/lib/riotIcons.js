
// Attempt to get agent icons from valorant-api.com; fallback to initials badge
export async function fetchAgentIcons() {
  const map = {};
  try {
    const res = await fetch('https://valorant-api.com/v1/agents?isPlayableCharacter=true');
    const json = await res.json();
    json.data.forEach(a => {
      map[a.displayName] = a.displayIcon || a.fullPortrait || a.displayIconSmall;
    });
  } catch (e) {
    console.warn('Could not fetch valorant-api icons. Using initials.');
  }
  return map;
}

export function initials(name){
  return name.split(' ').map(p=>p[0]).join('').slice(0,3).toUpperCase();
}
