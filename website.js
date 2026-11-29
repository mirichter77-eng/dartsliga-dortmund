
(async () => {
 const response = await fetch('league-data.json', {cache:'no-cache'});
 if(!response.ok) throw new Error('Ligadaten nicht verfügbar');
 const {stats, champions, updated} = await response.json();
 document.querySelector('#rangliste .pill').textContent='Stand: '+updated;
 document.querySelector('#rangliste .ranking-note').textContent='Quelle: ewige Rangliste, Stand '+updated+'. 180er entsprechen den bisher erfassten Werten; ältere Einträge sind teilweise leer. Ein Strich beim Highfinish bedeutet: kein Wert erfasst. Jamie bleibt als ehemaliger Spieler in der historischen Wertung.';
 stats.forEach(p=>p.titles=champions.filter(c=>c.name===p.name).length);
 const history=document.getElementById('champion-history');
 champions.forEach(c=>{const tile=document.createElement('article');tile.className='tile';const label=document.createElement('div');label.className='eyebrow';label.textContent='Meister · Saison '+c.season;const name=document.createElement('strong');name.textContent=c.name;tile.append(label,name);history.append(tile);});
 const ranked = [...stats].sort((a,b)=>b.points-a.points);
 const body = document.getElementById('ranking-body');
 ranked.forEach((p,i)=>{
   const tr=document.createElement('tr');
   [i+1,p.name,p.points,p.maximums,p.finish??'–'].forEach((v,j)=>{
     const td=document.createElement('td');td.textContent=v;
     if(j===1&&!p.active){const small=document.createElement('small');small.textContent='Ehemaliger Spieler';td.append(small);}
     tr.append(td);
   });body.append(tr);
 });
 document.querySelectorAll('#spieler .player-card').forEach(card=>{
   const p=stats.find(s=>s.name===card.querySelector('h3').textContent.trim());
   if(!p)return;
   card.querySelectorAll('[data-stat]').forEach(el=>{el.textContent=p[el.dataset.stat]??(el.dataset.stat==='setup'?'Noch offen':'–');});
 });
})().catch(error=>{console.error(error);const msg=document.createElement('p');msg.className='ranking-note';msg.setAttribute('role','alert');msg.textContent='Ligadaten konnten nicht geladen werden. Bitte Seite neu laden.';document.querySelector('#rangliste .ranking-wrap').after(msg);});
