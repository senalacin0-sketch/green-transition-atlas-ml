const nice=x=>x.toLocaleString('tr',{maximumFractionDigits:2}),signed=x=>Math.abs(x)<0.005?'0':(x>0?'+':'')+nice(x),val=(k,y,i)=>data[k][y]?.[i],pct=[0,3,4,5,7,8,9,10,11,12]
function summaryStats(rows,keys,years){
 $('stats').innerHTML=keys.map((k,j)=>{
 let ar=rows.map((row,i)=>[years[i],row[j]]).filter(t=>t[1]!=null),first=ar[0],last=ar.at(-1),txt='Seçilen dönemde veri yok.'
 if(last){txt='Tek gözlem';if(ar.length>1){let diff=last[1]-first[1];txt=first[0]+'–'+last[0]+' değişimi · '+(pct.includes(+m.value)?signed(diff)+' yüzde puan':first[1]>0?(diff>0?'+':diff<0?'−':'')+'%'+nice(Math.abs(diff/first[1]*100)):signed(diff)+' '+units[m.value])}}
 return '<article><b><i style="background:'+colors[j]+'"></i>'+nameOf(k)+'</b><strong>'+(last?fmt(last[1])+' <span>· '+last[0]+'</span>':'—')+'</strong><span>'+txt+'</span></article>'
 }).join('')
}
function compare(k,i,y1,y2){
 a.value=k;b.value=k==='TR'?'DE':'TR';s.value=y1;e.value=y2;m.value=i;draw();location.hash='atlas';$('atlas').scrollIntoView()
}
function green(){
 let start=+$('first').value,end=+$('last').value,group=$('kind').selectedIndex,all=[]
 for(let k in data){
 let v=[val(k,start,6),val(k,end,6),val(k,start,13),val(k,end,13)]
 if(v.some(x=>x==null))continue
 let dx=v[1]-v[0],dy=v[3]-v[2],g=!dx||!dy?4:dx>0?(dy<0?0:1):(dy<0?2:3)
 all.push({k,dx,dy,g})
 }
 let selected=all.filter(t=>group===5||group===t.g).sort((u,v)=>nameOf(u.k).localeCompare(nameOf(v.k),'tr'))
 $('group').innerHTML='<strong>'+selected.length+' / '+all.length+'</strong><p>'+start+'–'+end+' döneminde karşılaştırılabilen ülke ve bölgelerin <b>%'+nice(selected.length/all.length*100)+'</b> kadarı bu grupta.</p>'
 $('matrix').innerHTML=selected.length?'<table><thead><tr><th>Ülke / bölge</th><th>Kişi başına GSYH farkı<br>(sabit ABD doları)</th><th>Kişi başına CO₂ farkı<br>(ton CO₂e)</th></tr></thead><tbody>'+selected.map(({k,dx,dy})=>'<tr><td><button data-k="'+k+'">'+nameOf(k)+' ↗</button></td><td>'+signed(dx)+'</td><td>'+(dy>0?'+':'')+fmt(dy)+'</td></tr>').join('')+'</tbody></table>':'Bu seçimde kayıt yok.'
 $('matrix').scrollTop=0
 $('matrix').onclick=ev=>{let k=ev.target.dataset.k;if(k)compare(k,13,start,end)}
}
function ranking(){
 let i=+$('measure').value,y=+$('year').value,dir=$('order').selectedIndex?1:-1
 let arr=Object.keys(data).map(k=>[k,val(k,y,i)]).filter(v=>v[1]!=null).sort((a,b)=>dir*(a[1]-b[1]))
 $('coverage').textContent=arr.length+' ülke ve bölge · '+units[i]
 $('list').innerHTML=arr.slice(0,10).map(([k,v],j)=>'<button class="rank" data-k="'+k+'"><span>'+(arr.findIndex(t=>t[1]===v)+1)+' · '+nameOf(k)+'</span><b>'+fmt(v)+'</b></button>').join('')||'Bu yıl veri yok.'
 $('list').onclick=ev=>{let k=ev.target.closest('button')?.dataset.k;if(k)compare(k,i,Math.max(2000,y-9),y)}
}
function quiz(){
 const q=[
 ['2019’da elektrik üretiminde yenilenebilir kaynakların payı hangisinde daha yüksekti?',9,['DE','DK','TR'],'Elektrik üretimi, ulaşım ve ısınmayı da içeren toplam enerji tüketiminin yalnızca bir parçasıdır.'],
 ['2019’da kişi başına CO₂ emisyonu en düşük olan hangisiydi?',13,['US','TR','FR'],'Kişi başına değer, ülkelerin nüfus farkını hesaba katar.'],
 ['2019’da nihai enerji tüketiminde yenilenebilir kaynakların payı en yüksek olan hangisiydi?',10,['GB','SE','PT'],'Payların yüksekliği tek başına toplam enerji kullanımının düşük olduğunu göstermez.'],
 ['2000’den 2019’a kişi başına CO₂ emisyonu ton olarak en fazla nerede düştü?',13,['DE','DK','TR'],'Burada iki yılın kişi başına emisyon farkını karşılaştırıyoruz.'],
 ['2019’da kişi başına reel GSYH hangi ülkede daha yüksekti?',6,['CN','TR','PT'],'Kişi başına ortalama gelir, gelir dağılımını göstermez.']]
 let n=0,score=0
 function ask(){
 let [question,i,countries,why]=q[n],values=countries.map(k=>val(k,2019,i)-(n===3?val(k,2000,i):0)),answer=values.indexOf((n===1||n===3?Math.min:Math.max)(...values))
 $('step').textContent='Soru '+(n+1)+' / 5  ·  '+score+' doğru';$('question').textContent=question;$('reason').textContent='';$('next').hidden=true
 $('choices').replaceChildren()
 countries.forEach((k,j)=>{
 let btn=document.createElement('button');btn.textContent='ABC'[j]+'   ·   '+nameOf(k);$('choices').append(btn)
 btn.onclick=()=>{
 if(answer===j)score++
 Array.from($('choices').children).forEach((el,z)=>{el.disabled=true;el.className=z===answer?'right':z===j?'wrong':'';el.textContent=nameOf(countries[z])+'  ·  '+(pct.includes(i)?'%':'')+nice(values[z])+(z===answer?' ✓':'')})
 $('reason').textContent=(answer===j?'Doğru! ':'Doğru cevap '+nameOf(countries[answer])+'. ')+why+' Birim · '+units[i]
 $('step').textContent=(n===4?'Sonuç':'Soru '+(n+1)+' / 5')+'  ·  '+score+' doğru, '+(n+1-score)+' yanlış'
 $('next').hidden=false;$('next').textContent=n===4?'Yeniden dene ↻':'Sonraki soru →'
 }
 })
 }
 $('next').onclick=()=>{n=(n+1)%q.length;if(!n)score=0;ask()};ask()
}
function initExplore(){
 for(let y=2000;y<=2020;y++)for(let id of ['first','last','year'])if(!(id==='first'&&y===2020||id==='last'&&y===2000))$(id).add(new Option(y,y))
 $('last').value=$('year').value=2019
 labels.forEach((t,i)=>$('measure').add(new Option(t,i)));$('measure').value=9
 for(let id of ['first','last','kind'])$(id).onchange=()=>{if($('first').value>=$('last').value){if(id==='first')$('last').value=+$('first').value+1;else $('first').value=+$('last').value-1}green()}
 for(let id of ['measure','year','order'])$(id).onchange=ranking
 document.querySelector('.cta').onclick=()=>{$('first').value=2000;$('last').value=2019;$('kind').selectedIndex=0;green()}
 window.onhashchange=()=>document.querySelectorAll('nav a').forEach(link=>link.classList.toggle('active',link.hash===location.hash))
 green();ranking();quiz()
}
