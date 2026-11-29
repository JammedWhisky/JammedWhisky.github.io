import {plates,reference,register,successfulRegistration} from './field.mjs';
import {emptyState,load,save,clear,recordFinding,compare} from './state.mjs';
const $=id=>document.getElementById(id);
const scene=$('scene'),info=$('inspector-content'),roomText=$('room-description'),tag=$('location-tag');
let session=load(sessionStorage),room='control';
const descriptions={
 control:'The control desk was left powered. No live receiver is connected. A maintenance plate rests beside the display.',
 plate:'Two reductions of Field 04. The printed centroids are not in the same reference frame.',
 office:'The desk is neat except for correspondence left under a cup. None of the notes is addressed to the visitor.',
 hall:'Four doors, a level floor and a returned shipping slip. Someone annotated the survey in a different hand.'
};
const backgrounds={
 control:`<rect width="800" height="520" fill="#13222c"/><path d="M0 400L190 330H620L800 410V520H0Z" fill="#273a42"/><rect x="140" y="105" width="520" height="250" rx="9" fill="#37464a"/><rect x="190" y="135" width="310" height="165" fill="#08141d" stroke="#627e82" stroke-width="7"/><circle cx="560" cy="195" r="47" fill="#1c3138" stroke="#779b93" stroke-width="7"/><path d="M193 250Q325 190 495 235" fill="none" stroke="#93c7ac" stroke-width="2"/><rect x="235" y="365" width="310" height="30" fill="#7c8073"/>`,
 plate:`<rect width="800" height="520" fill="#111e28"/><rect x="95" y="70" width="620" height="310" fill="#27343a" stroke="#60757a" stroke-width="10"/><rect x="160" y="105" width="235" height="245" fill="#070f17"/><rect x="405" y="105" width="235" height="245" fill="#070f17"/><g fill="#e1eeea"><circle cx="205" cy="165" r="3"/><circle cx="275" cy="220" r="2"/><circle cx="345" cy="155" r="4"/><circle cx="463" cy="240" r="3"/><circle cx="566" cy="151" r="4"/></g><rect x="200" y="400" width="400" height="25" fill="#8c8473"/>`,
 office:`<rect width="800" height="520" fill="#29313a"/><rect x="115" y="70" width="220" height="240" fill="#142a35" stroke="#7d8985" stroke-width="10"/><path d="M128 275L326 110" stroke="#81989e"/><rect x="350" y="265" width="350" height="55" fill="#786b55"/><rect x="390" y="205" width="170" height="55" fill="#d5c8aa" transform="rotate(-6 390 205)"/><rect x="545" y="210" width="55" height="47" rx="7" fill="#a09b87"/><rect x="570" y="240" width="45" height="10" fill="#a09b87"/>`,
 hall:`<rect width="800" height="520" fill="#303d43"/><path d="M140 80L660 80L800 500H0Z" fill="#1a2933"/><path d="M140 80L0 500M660 80L800 500" stroke="#768080" stroke-width="5"/><rect x="190" y="120" width="130" height="300" fill="#45555a" stroke="#93a0a0" stroke-width="7"/><rect x="485" y="120" width="130" height="300" fill="#45555a" stroke="#93a0a0" stroke-width="7"/><rect x="375" y="145" width="65" height="45" fill="#d1c6a6"/><path d="M0 490H800" stroke="#869196" stroke-width="6"/>`
};
const spots={
 control:[['console','Reduction console',43,44],['plate','Maintenance plate',50,74],['label','Unconnected receiver',72,48]],
 plate:[['field','Compare Field 04',49,52],['sleeve','Envelope sleeves',47,83]],
 office:[['letter','Unsent correspondence',57,48],['cup','Cup and repair note',73,49]],
 hall:[['survey','Floor survey',51,31],['return','Returned parcel',29,75]]
};
function el(tag,text){const n=document.createElement(tag);n.textContent=text;return n;}
function p(text){return el('p',text);}
function btn(text,fn){const b=el('button',text);b.type='button';b.addEventListener('click',fn);return b;}
function heading(t){return el('h2',t);}
function inspect(key,label){info.replaceChildren(heading(label));
 if(key==='console'){info.append(p('Field 04: nightly reduction copy. A magnetic label refers to two plates and an older reference grid.'),btn('Inspect reduction',()=>choose('plate','Plate laboratory')));}
 else if(key==='plate'||key==='sleeve')info.append(p('Two photographic envelopes were retained. Their centroids are recorded in different plate coordinates. The envelope dates agree.'),btn('Examine field data',()=>showField()));
 else if(key==='field')showField();
 else if(key==='letter')info.append(p('“The coffee cup is hers in one recollection, mine in another. I am not prepared to annotate either account.” — E. Voss'),p('Envelope marked A74 / B74. No explanation attached.'));
 else if(key==='cup')info.append(p('One handle was repaired. No invoice identifies the owner.'));
 else if(key==='survey')info.append(p('The interior schedule lists a landing. The retained exterior plan does not. No construction claim is established.'));
 else if(key==='return')info.append(p('RETURNED UNOPENED — one shipping label contains a comparison identifier: B74. This does not establish that an object was delivered.'));
 else if(key==='label')info.append(p('Receiver status: physically disconnected. The review station operates on retained synthetic files only.'));
}
function graph(which,dx,dy){let result=register(which,dx,dy);let dots=reference.map(([x,y])=>`<circle cx="${x*15+15}" cy="${230-y*15}" r="5" stroke="#8dc4ab" fill="none"/>`).join('');dots+=result.shifted.map(([x,y])=>`<circle cx="${x*15+15}" cy="${230-y*15}" r="2.8" fill="#f0ece2"/>`).join('');return `<svg viewBox="0 0 260 255" role="img" aria-label="Reference stars as green circles and translated centroids as white points"><rect width="260" height="255" fill="#08141d"/>${dots}</svg>`;}
let transforms={A:{dx:0,dy:0},B:{dx:0,dy:0}},which='A';
function showField(){info.replaceChildren(heading('Field 04 · Plate registration'),p('Reference stars are fixed. The reduction centroids are recorded in the plate’s own coordinate frame. Registered plate coordinates can be compared directly.'));
 const toggle=el('div','');toggle.append(btn('Plate A',()=>{which='A';showField()}),btn('Plate B',()=>{which='B';showField()}));info.append(toggle);
 const frame=el('div','');frame.className='instrument';frame.innerHTML=graph(which,transforms[which].dx,transforms[which].dy);info.append(frame);
 const output=p('');info.append(output);
 for(const axis of ['dx','dy']){let row=el('label',axis==='dx'?'X translation':'Y translation');row.className='adjust';let inp=document.createElement('input');inp.type='range';inp.min='-8';inp.max='8';inp.step='1';inp.value=transforms[which][axis];let val=el('span',String(inp.value));inp.addEventListener('input',()=>{transforms[which][axis]=Number(inp.value);showField();});row.append(inp,val);info.append(row);}
 const r=register(which,transforms[which].dx,transforms[which].dy);output.textContent=`Reference matches: ${r.matches}/4. Candidate comparison: ${r.calibrated?(r.candidate?'recorded':'not recorded'):'unregistered'}.`;
 if(r.calibrated){info.append(p('Coordinates registered. The original photographic record remains unchanged.'));if(session)info.append(btn('Retain comparison in notebook',()=>{session=recordFinding(session,`F04-${which}`);save(sessionStorage,session);renderNotebook();showField();}));}
 if(session?.findings['F04-A']&&session?.findings['F04-B'])info.append(btn('Compare retained reductions',()=>{const c=compare(session);session=c.state;save(sessionStorage,session);renderNotebook();showField();info.append(p('The two registered fields disagree on the candidate. The index preserves both observations.'))}));
 const table=document.createElement('table');table.className='data';let head=document.createElement('tr');for(const x of ['Mark','X','Y'])head.append(el('th',x));table.append(head);plates[which].forEach(([x,y],i)=>{let tr=document.createElement('tr');for(const v of [i+1,x,y])tr.append(el('td',String(v)));table.append(tr)});info.append(table,p('SYNTHETIC DATA · All numerical values are fictional test observations, not historical astronomy.'));
}
function choose(next,label){room=next;tag.textContent=label.toUpperCase();roomText.textContent=descriptions[room];for(const b of document.querySelectorAll('[data-room]'))b.setAttribute('aria-current',String(b.dataset.room===room));scene.replaceChildren();const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 800 520');svg.setAttribute('aria-hidden','true');svg.innerHTML=backgrounds[room];scene.append(svg);spots[room].forEach(([id,text,x,y])=>{const b=btn(text,()=>inspect(id,text));b.className='hotspot';b.style.left=x+'%';b.style.top=y+'%';scene.append(b)});info.replaceChildren(heading(label),p(descriptions[room]));}
function renderNotebook(){const entries=$('entries'),audit=$('audit');entries.replaceChildren();audit.replaceChildren();$('reset').hidden=!session;const b=$('session');b.textContent=session?'End local field notebook':'Begin local field notebook';$('notebook-status').textContent=session?'Stored in this tab only. No server transmission.':'No local notebook active. Exploration is still available.';if(session){for(const key of Object.keys(session.findings))entries.append(el('li',`${key} — registered coordinates retained`));for(const a of session.revisions)audit.append(el('li',a.note));}}
$('session').addEventListener('click',()=>{if(session){clear(sessionStorage);session=null}else{session=emptyState();save(sessionStorage,session)}renderNotebook();if(info.querySelector('.instrument'))showField();});
$('reset').addEventListener('click',()=>{clear(sessionStorage);session=emptyState();save(sessionStorage,session);renderNotebook();if(info.querySelector('.instrument'))showField()});
for(const b of document.querySelectorAll('[data-room]'))b.addEventListener('click',()=>choose(b.dataset.room,b.textContent.trim().replace(/^\d+\s+/,'')));
renderNotebook();choose('control','Control room');
