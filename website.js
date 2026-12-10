
(async () => {
 const response = await fetch('league-data.json', {cache:'no-cache'});
 if(!response.ok) throw new Error('Ligadaten nicht verfügbar');
 const {stats, champions, updated, tournaments = []} = await response.json();
 document.querySelector('#rangliste .pill').textContent='Stand: '+updated;
 document.querySelector('#rangliste .ranking-note').textContent='Wertung seit Saison II: Ligasaisons und offizielle Abschlussturniere. Quelle: ewige Rangliste, Stand '+updated+'. 180er entsprechen den bisher erfassten Werten; ältere Einträge sind teilweise leer. Ein Strich beim Highfinish bedeutet: kein Wert erfasst. Jamie bleibt als ehemaliger Spieler in der historischen Wertung.';
 stats.forEach(p=>p.titles=champions.filter(c=>c.name===p.name).length);
 stats.forEach(p=>p.tournamentTitles=tournaments.filter(t=>t.name===p.name).length);
 const th=document.getElementById('tournament-history');
 const rankPoints=i=>[5,4,3][i]??1;
 tournaments.forEach(t=>{
   if(!t.name)return;
   const tile=document.createElement('article');tile.className='tile';const label=document.createElement('div');label.className='eyebrow';label.textContent='Turniersieger · Saison '+t.season;const name=document.createElement('strong');name.textContent='🏆 '+t.name;tile.append(label,name);th.append(tile);
   let tb=document.getElementById('tournament-'+t.season.toLowerCase()+'-body');
   if(t.season==='III'){
     document.getElementById('tournament-iii-winner').textContent='🏆 Sieger: '+t.name;
     const content=document.getElementById('tournament-iii-content');content.replaceChildren();const wrap=document.createElement('div');wrap.className='ranking-wrap';const table=document.createElement('table');table.className='ranking-table';table.innerHTML='<caption>Abschlussturnier III · Platzierungen</caption><thead><tr><th scope="col">Platz</th><th scope="col">Spieler</th><th scope="col">Ranglistenpunkte</th></tr></thead><tbody></tbody>';tb=table.querySelector('tbody');wrap.append(table);content.append(wrap);
   }
   if(tb)t.placements.forEach((n,i)=>{const tr=document.createElement('tr');[i+1,n,rankPoints(i)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td);});tb.append(tr);});
 });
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

// News: separate data source, independent of league statistics.
(async()=>{
 const nav=document.getElementById('news-nav'),badge=document.getElementById('news-new'),feed=document.getElementById('news-feed');
 const res=await fetch('news.json',{cache:'no-cache'});if(!res.ok)throw new Error('News nicht verfügbar');
 const {posts=[]}=await res.json();posts.sort((a,b)=>b.date.localeCompare(a.date));
 if(!posts.length){feed.textContent='Noch keine News.';return;}
 const key='dartsliga-dortmund-news-read';let seen=[];try{seen=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(seen))seen=[];}catch{}
 const refresh=()=>{const unread=posts.some(p=>!seen.includes(p.id));nav.classList.toggle('unread',unread);badge.hidden=!unread;};
 const mark=()=>{seen=[...new Set([...seen,...posts.map(p=>p.id)])];try{localStorage.setItem(key,JSON.stringify(seen));}catch{}refresh();};
 function card(p){const a=document.createElement('article');a.className='news-card';if(p.image){const img=document.createElement('img');img.src=p.image;img.alt=p.alt||p.title;img.loading='lazy';a.append(img);}const c=document.createElement('div');c.className='news-copy';for(const [tag,cls,value] of [['div','eyebrow',p.date.split('-').reverse().join('.')+' · '+p.category],['h3','',p.title],['h4','',p.subtitle],['p','',p.text],['p','tagline',p.tagline]]){if(!value)continue;const el=document.createElement(tag);el.className=cls;el.textContent=value;c.append(el);}a.append(c);return a;}
 feed.replaceChildren(card(posts[0]));if(posts.length>1){const older=document.createElement('details');older.className='news-older';const sum=document.createElement('summary');sum.textContent='Ältere Nachrichten';older.append(sum,...posts.slice(1).map(card));feed.append(older);}refresh();nav.addEventListener('click',mark);if(location.hash==='#news')mark();window.addEventListener('hashchange',()=>{if(location.hash==='#news')mark();});
})().catch(e=>{console.error(e);document.getElementById('news-feed').textContent='News konnten nicht geladen werden. Bitte Seite neu laden.';});

// Season IV – A New Chapter
(async () => {
  const container = document.getElementById('season-iv-matchdays');
  if (!container) return;

  try {
    const response = await fetch('league-data.json', {
      cache: 'no-cache'
    });

    if (!response.ok) {
      throw new Error('Spielplan nicht verfügbar');
    }

    const { seasonIV } = await response.json();

    if (!seasonIV || !Array.isArray(seasonIV.matchdays)) {
      throw new Error('Saison IV nicht verfügbar');
    }

    container.replaceChildren();

    for (const [title, days] of [
      ['Hinrunde', seasonIV.matchdays.filter(d => d.day <= 5)],
      ['Rückrunde', seasonIV.matchdays.filter(d => d.day > 5)]
    ]) {
      const heading = document.createElement('h4');
      heading.className = 'season-round-title';
      heading.textContent = title;

      const grid = document.createElement('div');
      grid.className = 'season-matchdays';

      days.forEach(day => {
        const card = document.createElement('article');
        card.className = 'matchday-card';

        const label = document.createElement('h4');
        label.className = 'matchday-title';
        label.textContent = 'Spieltag ' + day.day;
        card.append(label);

        day.matches.forEach(([home, away]) => {
          const match = document.createElement('div');
          match.className = 'matchday-match';

          const left = document.createElement('span');
          left.className = 'matchday-player';
          left.textContent = home;

          const versus = document.createElement('span');
          versus.className = 'matchday-versus';
          versus.textContent = 'VS';

          const right = document.createElement('span');
          right.className = 'matchday-player';
          right.textContent = away;

          match.append(left, versus, right);
          card.append(match);
        });

        const bye = document.createElement('div');
        bye.className = 'matchday-bye';
        bye.textContent = 'Freilos: ' + day.bye;

        card.append(bye);
        grid.append(card);
      });

      container.append(heading, grid);
    }
  } catch (error) {
    console.error(error);
    container.textContent =
      'Spielplan konnte nicht geladen werden.';
  }
})();