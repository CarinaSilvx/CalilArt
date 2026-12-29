// Configuração
const CFG={whats:'5515988215657',respeitarMenosMovimento:false};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
if(CFG.respeitarMenosMovimento&&matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('rm');

// Topo: o rolo pinta o muro (entrada, mouse e rolagem)
const muro=$('#muro');let p=0,alvo=.55,mouse=null;
muro.addEventListener('pointermove',e=>{const r=muro.getBoundingClientRect();mouse=clamp((e.clientX-r.left)/r.width);mover()});
muro.addEventListener('pointerleave',()=>{mouse=null;mover()});

const obra=$('.obra'),fotos=$$('.quadro img'),passos=$$('li'),trilho=$('.trilho'),telas=$$('.tela');
function obraScroll(){
  const r=obra.getBoundingClientRect(),g=clamp(-r.top/(r.height-innerHeight));
  [1,2].forEach(i=>fotos[i].style.setProperty('--c',clamp((g-(i-1)*.42-.08)/.32)*125+'%'));
  const atual=g<.2?0:g<.62?1:2;passos.forEach((li,i)=>li.classList.toggle('on',i===atual));
}
function girar(){const m=innerWidth/2;telas.forEach(t=>{const r=t.getBoundingClientRect();t.style.setProperty('--r',clamp((m-r.left-r.width/2)/m,-1,1)*16+'deg')})}
let rodando=false;
function passo(){
  alvo=mouse??clamp(.55+scrollY/(innerHeight*.5),0,1);
  p+=(alvo-p)*.09;muro.style.setProperty('--p',p*100+'%');
  if(Math.abs(alvo-p)>.002)requestAnimationFrame(passo);else rodando=false;
}
function mover(){if(!rodando){rodando=true;requestAnimationFrame(passo)}}
addEventListener('scroll',()=>{mover();obraScroll()},{passive:true});
trilho.addEventListener('scroll',girar,{passive:true});
addEventListener('resize',()=>{girar();obraScroll()});
mover();obraScroll();girar();

// Revelações que se repetem
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting)e.target.classList.add('in');
  else if(e.boundingClientRect.top>innerHeight*.98)e.target.classList.remove('in');
}),{threshold:.12});
$$('#parede h2,.meio>*').forEach(el=>{el.classList.add('rev');io.observe(el)});

// Botão flutuante some perto do formulário
new IntersectionObserver(([e])=>$('.gota').classList.toggle('some',e.isIntersecting)).observe($('#orcamento'));

const form=$('#f');
$$('.latas button').forEach(b=>b.onclick=()=>{form.local.value=b.textContent;$('#orcamento').scrollIntoView({behavior:'smooth'})});
form.onsubmit=e=>{e.preventDefault();const d=form.elements;
  const msg=`Olá, meu nome é ${d.nome.value}. Quero um orçamento.\nLocal: ${d.local.value}\nMedidas: ${d.medidas.value||'a definir'}\nIdeia: ${d.ideia.value||'a definir'}`;
  window.open(`https://wa.me/${CFG.whats}?text=${encodeURIComponent(msg)}`,'_blank','noopener');};

addEventListener('load',()=>{if(window.Lenis&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const l=new Lenis({duration:1.15,anchors:{offset:-70}});(function raf(t){l.raf(t);requestAnimationFrame(raf)})(0)}});

// Barra de progresso e menu ativo
const barra=$('#barra'),links=$$('nav a');
function marcar(){
  barra.style.transform=`scaleX(${clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))})`;
  let atual='';links.forEach(a=>{if($(a.hash).getBoundingClientRect().top<innerHeight/2)atual=a.hash});
  links.forEach(a=>a.classList.toggle('on',a.hash===atual));
}
addEventListener('scroll',marcar,{passive:true});marcar();

// Parede: setas, arrastar com o mouse e posição
const pos=$('#pos');
const andar=()=>pos.style.width=(10+90*clamp(trilho.scrollLeft/(trilho.scrollWidth-trilho.clientWidth)))+'%';
trilho.addEventListener('scroll',andar,{passive:true});
$$('.ctl button').forEach(b=>b.onclick=()=>trilho.scrollBy({left:b.dataset.d*(telas[0].offsetWidth+24),behavior:'smooth'}));
let x0=null,s0=0;
trilho.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;x0=e.clientX;s0=trilho.scrollLeft;trilho.setPointerCapture(e.pointerId);trilho.classList.add('arrasta')});
trilho.addEventListener('pointermove',e=>{if(x0!==null)trilho.scrollLeft=s0-(e.clientX-x0)});
['pointerup','pointercancel'].forEach(n=>trilho.addEventListener(n,()=>{x0=null;trilho.classList.remove('arrasta')}));
