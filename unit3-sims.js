/* Unit III (Horticulture) interactive calculators and flip cards */
/* Unit III simulations */
window.u3sims=function(root){root.querySelectorAll('[data-sim3]').forEach(el=>{const k=el.dataset.sim3;if(SIM3[k]&&!el.dataset.on){el.dataset.on=1;SIM3[k](el)}})};
const bar2=(lab,v,max,c,suf='')=>`<div class="bar2"><span>${lab}</span><i style="width:${Math.max(2,v/max*100)}%;background:${c}"></i><b>${typeof v=='number'?Math.round(v).toLocaleString('en-IN'):v}${suf}</b></div>`;
const SIM3={
yield(el){const C=[["Banana",32.5],["Tomato",55],["Grape",25],["Pomegranate",12],["Mango",9],["Onion",17]];let c=0;
 el.innerHTML=`<p class="simt">How much more food does one hectare give?</p><div class="seg">${C.map((x,i)=>`<button data-c="${i}" class="${i?'':'on'}">${x[0]}</button>`).join('')}</div><div class="bars" id="yb"></div><p class="big" id="yx"></p><p class="note">Typical Indian yields (t/ha, approx.). Rice ≈ 4.3, jowar ≈ 4.5.</p>`;
 const draw=()=>{const y=C[c][1];el.querySelector('#yb').innerHTML=bar2('Rice',4.3,55,'#b9a58f',' t')+bar2('Jowar',4.5,55,'#c9a27a',' t')+bar2(C[c][0],y,55,'#2e7d32',' t');el.querySelector('#yx').textContent=`${C[c][0]} gives about ${(y/4.3).toFixed(1)} × the yield of rice per hectare`};
 el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;c=+b.dataset.c;el.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x==b));draw()});draw()},
layout(el){el.innerHTML=`<p class="simt">Plant-population calculator</p><div class="simgrid"><div>
 <label class="lbl">Area <output id="oa"></output><input id="la" type="range" min="0.25" max="5" step="0.25" value="1"></label>
 <label class="lbl">Row-to-row spacing R (= a) <output id="or"></output><input id="lr" type="range" min="1" max="12" step="0.5" value="10"></label>
 <label class="lbl">Plant-to-plant spacing P <output id="op"></output><input id="lp" type="range" min="1" max="12" step="0.5" value="5"></label></div>
 <div><div class="bars" id="lb3"></div><p class="note" id="ln3"></p></div></div>`;
 const q=s=>el.querySelector(s);const draw=()=>{const A=+q('#la').value*10000,a=+q('#lr').value,P=+q('#lp').value;q('#oa').textContent=q('#la').value+' ha';q('#or').textContent=a+' m';q('#op').textContent=P+' m';
 const sq=A/(a*a),re=A/(a*P),qu=2*sq,hx=sq*1.155,mx=Math.max(sq,re,qu,hx);
 q('#lb3').innerHTML=bar2('Square',sq,mx,'#8d5a34')+bar2('Rectangular',re,mx,'#2e7d32')+bar2('Quincunx',qu,mx,'#e9b949')+bar2('Hexagonal',hx,mx,'#4fa3d1');
 q('#ln3').innerHTML=`Square N = A ÷ a² = ${A.toLocaleString('en-IN')} ÷ ${a*a} = <b>${Math.round(sq)}</b> · Rectangular N = A ÷ (R × P) = <b>${Math.round(re)}</b> · Quincunx ≈ 2 × square (half are fillers) · Hexagonal ≈ 1.15 × square`};
 el.addEventListener('input',draw);draw()},
ppm(el){const P=[["NAA – stop fruit drop",20,100,100],["GA3 – grape berry size",40,100,90],["IBA – root cuttings",2000,1,100],["Ethrel – ripening / flowering",500,10,39]];
 el.innerHTML=`<p class="simt">PGR solution calculator (ppm → how much chemical?)</p><div class="seg">${P.map((x,i)=>`<button data-p="${i}">${x[0]}</button>`).join('')}</div><div class="simgrid"><div>
 <label class="lbl">Concentration <output id="pc"></output><input id="ic" type="range" min="1" max="5000" step="1" value="20"></label>
 <label class="lbl">Volume of solution <output id="pv"></output><input id="iv" type="range" min="1" max="500" step="1" value="100"></label>
 <label class="lbl">Purity of product (a.i. %) <output id="pp"></output><input id="ip" type="range" min="1" max="100" step="1" value="100"></label></div>
 <div class="diag"><p class="big" id="pr"></p><p id="pw3"></p></div></div>`;
 const q=s=>el.querySelector(s);const draw=()=>{const c=+q('#ic').value,v=+q('#iv').value,p=+q('#ip').value;q('#pc').textContent=c+' ppm';q('#pv').textContent=v+' L';q('#pp').textContent=p+' %';
 const mg=c*v*100/p;q('#pr').textContent=mg>=1000?`Weigh ${(mg/1000).toFixed(2)} g of product`:`Weigh ${mg.toFixed(0)} mg of product`;q('#pw3').innerHTML=`${c} ppm × ${v} L = ${(c*v).toLocaleString('en-IN')} mg pure chemical${p<100?` ÷ ${p/100} purity`:''}. Dissolve first in a little alcohol (NAA, IBA, GA3), then make up to ${v} L with water.`};
 el.addEventListener('input',draw);el.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const x=P[+b.dataset.p];q('#ic').value=x[1];q('#iv').value=x[2];q('#ip').value=x[3];el.querySelectorAll('[data-p]').forEach(y=>y.classList.toggle('on',y==b));draw()});draw()},
prune(el){el.innerHTML=`<p class="simt">How hard should you prune?</p><div class="simgrid"><div><label class="lbl">Pruning severity (% of canopy removed) <output id="so"></output><input id="si" type="range" min="0" max="80" step="1" value="20"></label></div><div><div class="bars" id="sb"></div><p class="note" id="sn"></p></div></div>`;
 const q=s=>el.querySelector(s);const draw=()=>{const s=+q('#si').value;q('#so').textContent=s+' %';const veg=25+s*0.9,fr=Math.max(5,72-Math.abs(s-22)*1.15),lt=Math.min(100,35+s*1.1);
 q('#sb').innerHTML=bar2('New shoots',veg,100,'#66bb6a','')+bar2('Fruiting',fr,100,'#e9b949','')+bar2('Light inside',lt,100,'#4fa3d1','');
 q('#sn').textContent=s<8?'No pruning: crowded, shaded canopy, fruit only at the top, more disease.':s<=35?'Light to moderate pruning: open canopy and the best balance of growth and fruiting.':'Heavy pruning: vigorous vegetative growth – few fruits this season (used only to rejuvenate old trees).'};
 el.addEventListener('input',draw);draw()}};
document.addEventListener('click',e=>{const f=e.target.closest('.flip');if(f)f.classList.toggle('on')});
