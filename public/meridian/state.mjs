export const KEY='meridian-fictional-session-v1';
const clone = value => JSON.parse(JSON.stringify(value));
export function emptyState(){return {version:1,active:true,findings:{},revisions:[]};}
export function normalize(candidate){
 if(!candidate||candidate.version!==1||candidate.active!==true)return null;
 const f=candidate.findings;
 const revisions=candidate.revisions;
 if(!f||typeof f!=='object'||Array.isArray(f)||!Array.isArray(revisions))return null;
 const allowed=['F04-A','F04-B'];
 const findings=Object.fromEntries(allowed.filter(k=>f[k]===true).map(k=>[k,true]));
 const safeRevisions=revisions.filter(r=>r&&['compare','reset-record'].includes(r.action)&&typeof r.note==='string').slice(-30).map(r=>({action:r.action,note:r.note.slice(0,250)}));
 return {version:1,active:true,findings,revisions:safeRevisions};
}
export function load(storage){try{return normalize(JSON.parse(storage.getItem(KEY)));}catch{return null;}}
export function save(storage,s){try{storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
export function clear(storage){try{storage.removeItem(KEY);return true;}catch{return false;}}
export function recordFinding(s,key){if(!['F04-A','F04-B'].includes(key))throw Error('Invalid finding');const n=clone(s);n.findings[key]=true;return n;}
export function compare(s){if(!(s.findings['F04-A']&&s.findings['F04-B']))return {state:s,accepted:false};const n=clone(s);if(!n.revisions.some(r=>r.action==='compare'))n.revisions.push({action:'compare',note:'Two local registrations compared. Original centroids retained.'});return {state:n,accepted:true};}
