const $ = s => document.querySelector(s);
const money = p => '£' + (p/100).toFixed(2);
const colours = ['Silver','White','Black','Red','Light Blue','Light Purple'];
const products = [
  ['Cubes',200,175,152,189,120],
  ['Trees',150,896,121,158,158],
  ['Decorations 2026',150,74,379,177,150],
  ['Cones',200,984,382,159,147],
  ['Name Key Chains',150,61,698,224,137],
  ['Circle Snowflake Fidget',150,961,678,183,155],
  ['Key Rings',150,548,961,137,85]
];
function picture(x,y,w,h) {
  return `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true"><image href="assets/range.webp" width="1255" height="1255"/></svg>`;
}
$('#colours').innerHTML = '<label>Colour <b id="choice">Red</b></label><div class="choices">' +
 colours.map((c,i)=>`<button aria-label="${c}" title="${c}" aria-pressed="${i===3}">${picture([325,423,515,609,705,805][i],741,[96,92,92,94,98,100][i],75)}</button>`).join('')+'</div>';
document.querySelectorAll('.choices button').forEach(btn=>btn.onclick=()=>{
  $('.choices [aria-pressed=true]').setAttribute('aria-pressed','false');
  btn.setAttribute('aria-pressed','true');
  $('#choice').textContent=btn.title;
});
$('#dumpling').onclick=()=>add('3D Dumpling with Basket — '+$('#choice').textContent,450);
products.forEach(([name,price,...coords],i)=>{
  const card=document.createElement('article');
  const custom=i===4;
  card.innerHTML=`<div class="photo">${picture(...coords)}</div><h3>${name}</h3>
  ${custom?`<select aria-label="Key chain size"><option value="150">Small – £1.50</option><option value="200">Large – £2.00</option></select>
  <input required aria-label="Name for key chain" placeholder="Name for key chain">`:''}
  <div class="buy"><strong>${money(price)}</strong><button aria-label="Add ${name} to bag">Add to bag <span>+</span></button></div>`;
  $('#grid').append(card);
  const size=card.querySelector('select'), input=card.querySelector('input');
  if(custom) size.onchange=()=>card.querySelector('strong').textContent=money(+size.value);
  card.querySelector('button').onclick=()=>{
    if(!custom) return add(name,price);
    input.value=input.value.trim();
    if(input.reportValidity()) add(name+' — '+(size.selectedIndex?'Large':'Small')+' — '+input.value,+size.value);
  };
});
let bag=[];
try { bag=JSON.parse(localStorage.fidgetBag || '[]'); } catch {}
function save(){
  $('#count').textContent=bag.reduce((n,p)=>n+p.qty,0);
  try { localStorage.fidgetBag=JSON.stringify(bag); } catch {}
}
save();
let timer;
function add(name,price){
  const item=bag.find(p=>p.name===name);
  if(item) item.qty++; else bag.push({name,price,qty:1});
  save();
  $('#notice').textContent=name+' added to bag';
  clearTimeout(timer);
  timer=setTimeout(()=>$('#notice').textContent='',2400);
}
function render(){
  const list=$('#items');
  list.replaceChildren();
  if(!bag.length){list.textContent='Your bag is empty.';return;}
  let total=0, body="Hi Fidget Fun,\n\nI'd like to order the following items.\n\n";
  bag.forEach((p,i)=>{
    const row=document.createElement('div');
    row.className='line';
    row.innerHTML='<b></b><div><button>−</button> '+p.qty+' <button>+</button></div><strong>'+money(p.qty*p.price)+'</strong>';
    row.querySelector('b').textContent=p.name;
    row.querySelectorAll('button').forEach((btn,j)=>{
      btn.setAttribute('aria-label',(j?'Increase ':'Decrease ')+p.name);
      btn.onclick=()=>{
        p.qty+=j?1:-1;
        if(!p.qty) bag.splice(i,1);
        save();render();
      };
    });
    list.append(row);
    total+=p.qty*p.price;
    body+=p.qty+' × '+p.name+' ('+money(p.price)+' each) = '+money(p.qty*p.price)+'\n';
  });
  body+='\nTotal '+money(total)+'\n\nThank you!';
  const end=document.createElement('div');
  end.innerHTML='<h3>Total '+money(total)+'</h3><a class="button">Order by email →</a><p>Send the draft to fidget.fun@icloud.com to request your order.</p><details><summary>Copy order manually</summary><pre></pre></details>';
  end.querySelector('a').href='mailto:fidget.fun@icloud.com?subject=Fidget%20Fun%20order&body='+encodeURIComponent(body);
  end.querySelector('pre').textContent=body;
  list.append(end);
}
$('.open').onclick=()=>{render();$('#cart').showModal()};
$('#poster').onclick=e=>{e.preventDefault();$('#flyer').showModal()};
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d && !d.matches(':hover')) d.close()};
});
