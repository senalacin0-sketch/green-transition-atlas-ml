const $=id=>document.getElementById(id), [a,b,m,s,e]=['a','b','metric','start','end'].map($),names=new Intl.DisplayNames('tr',{type:'region'}),nameOf=k=>names.of(k),fmt=x=>x==null?'—':x.toLocaleString('tr',{maximumFractionDigits:4}),colors=['#00815c','#ce701e']
const labels=['Elektriğe erişim','Enerji yoğunluğu','Kişi başına enerji kullanımı','Net doğrudan yabancı yatırım','Fosil yakıt payı','GSYH büyümesi','Kişi başına GSYH','Sanayinin katma değeri','Nüfus artışı','Yenilenebilir elektrik payı','Yenilenebilir enerji payı','İşsizlik oranı','Kentsel nüfus payı','Kişi başına CO₂ emisyonu'],units=['Nüfusun %’si','MJ / satın alma gücüne göre uluslararası dolar','kg petrol eşdeğeri / kişi','GSYH içindeki pay (%)','Enerji tüketimindeki pay (%)','Yıllık değişim (%)','Sabit ABD doları','GSYH içindeki pay (%)','Yıllık değişim (%)','Elektrik üretimindeki pay (%)','Nihai enerji tüketimindeki pay (%)','İş gücündeki pay (%)','Toplam nüfustaki pay (%)','ton CO₂ eşdeğeri / kişi']
$('bars').innerHTML=[33.2,26.57,11.34,8.5,6.44].map((v,i)=>'<div class="row">'+labels[[2,1,10,12,6][i]]+'<b>%'+fmt(v)+'</b></div><div class="bar"><div style="width:'+v*2.5+'%"></div></div>').join('')
let data
fetch('data.json').then(r=>r.json()).then(d=>{
data=d;b.add(new Option('Karşılaştırma yok',''))
for(let k of Object.keys(d).sort((x,y)=>nameOf(x).localeCompare(nameOf(y),'tr')))for(let el of [a,b])el.add(new Option(nameOf(k),k))
labels.forEach((x,i)=>m.add(new Option(x,i)))
for(let y=2000;y<=2020;y++)for(let el of [s,e])el.add(new Option(y,y))
a.value='TR';b.value='DE';m.value=13;e.value=2019;initExplore()
for(let el of [a,b,m,s,e])el.onchange=()=>{if(s.value>e.value){if(el===s)e.value=s.value;else s.value=e.value}if(a.value===b.value)b.value='';draw()}
draw();window.onresize=draw
}).catch(()=>{$('plot').textContent='Veriler yüklenemedi. Sayfayı yenileyin.'})
function draw(){
let keys=[a.value,b.value].filter(Boolean),years=Array.from({length:e.value-s.value+1},(_,i)=>+s.value+i),rows=years.map(y=>keys.map(k=>data[k][y]?.[m.value]??null)),nums=rows.flat().filter(v=>v!=null),plot=$('plot'),w=plot.clientWidth,h=292,l=63,r=w-23,x=i=>years.length===1?(r+l)/2:l+i*(r-l)/(years.length-1)
$('title').textContent=labels[m.value];$('unit').textContent=units[m.value]
$('legend').innerHTML=keys.map((k,j)=>'<span><i style="background:'+colors[j]+'"></i>'+nameOf(k)+'</span>').join('')
let table=[['Yıl',...keys.map(nameOf)],...rows.map((row,i)=>[years[i],...row.map(fmt)])]
$('values').innerHTML='<table>'+table.map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>').join('')+'</table>'
$('save').onclick=()=>{let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+[['Yıl',...keys.map(k=>nameOf(k)+' – '+labels[m.value]+' ('+units[m.value]+')')],...rows.map((row,i)=>[years[i],...row.map(v=>v==null?'':String(v).replace('.',','))])].map(t=>t.join(';')).join('\r\n')],{type:'text/csv'}));link.download='Yesil-Donusum-'+s.value+'-'+e.value+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)}
$('note').textContent=keys.map((k,j)=>{let miss=years.filter((_,i)=>rows[i][j]==null);return nameOf(k)+' için '+(miss.length===0?'tüm yıllar mevcut.':miss.length===years.length?'bu dönemde veri yok.':'eksik yıllar · '+miss.join(', ')+'.')}).join(' ')
summaryStats(rows,keys,years);if(!nums.length){plot.innerHTML='<p>Başka bir yıl veya gösterge seçebilirsin.</p>';return}
let lo=Math.min(...nums),hi=Math.max(...nums),span=(hi-lo||Math.abs(hi)*.1||1)/4,p=10**Math.floor(Math.log10(span)),step=[1,1.5,2,2.5,3,4,5,6,8,10].find(t=>t*p>=span)*p
lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;if(hi===lo)hi+=step
let y=v=>246-215*(v-lo)/(hi-lo),svg='<svg role="img" aria-label="Yıllık karşılaştırma" height="292" font-size="12" fill="#59736b">'
for(let v=lo;v<=hi+step*.01;v+=step)svg+='<path stroke="#dce7df" stroke-dasharray="4 4" d="M'+l+' '+y(v)+'H'+r+'"/><text x="'+(l-10)+'" y="'+(y(v)+4)+'" text-anchor="end">'+fmt(+v.toFixed(6))+'</text>'
let stride=Math.ceil((years.length-1)*48/(r-l))||1
years.forEach((yr,i)=>{if(i===years.length-1||i%stride===0&&years.length-1-i>=stride)svg+='<text x="'+x(i)+'" y="275" text-anchor="middle">'+yr+'</text>'})
keys.forEach((k,j)=>{let path='',dots='',prev=false;rows.forEach((row,i)=>{let v=row[j];if(v!=null){path+=(prev?'L':'M')+x(i)+' '+y(v);dots+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="'+colors[j]+'" stroke="white" stroke-width="1.6"/>'}prev=v!=null});svg+='<path d="'+path+'" stroke="'+colors[j]+'" fill="none" stroke-width="3" stroke-linejoin="round"/>'+dots})
plot.innerHTML=svg+'<path id="cursor" stroke="#94ab9f"/></svg><div id="tip" hidden></div>'
plot.onpointermove=plot.onpointerdown=ev=>{let i=Math.max(0,Math.min(years.length-1,Math.round((ev.clientX-plot.getBoundingClientRect().left-l)/(r-l)*(years.length-1)))),tip=$('tip');if(!tip)return;tip.hidden=false;tip.innerHTML='<b>'+years[i]+'</b>'+keys.map((k,j)=>'<br>'+nameOf(k)+' · '+fmt(rows[i][j])).join('');tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(i)+10))+'px';$('cursor').setAttribute('d','M'+x(i)+' 22V246')}
plot.onpointerleave=()=>{if($('tip')){$('tip').hidden=true;$('cursor').removeAttribute('d')}}
}
document.querySelectorAll('nav a').forEach(el=>el.onclick=()=>{document.querySelector('.active').classList.remove('active');el.classList.add('active')})
