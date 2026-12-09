// Solo para pruebas: inyecta el mapa (rama mapa-interactivo) en una página publicada.
(async()=>{
const R='https://raw.githubusercontent.com/zero2g/zero2g.github.io/mapa-interactivo/';
const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(css);
const cssTxt=await (await fetch(R+'assets/css/main.scss?'+Date.now())).text();
let s=cssTxt.slice(cssTxt.indexOf('// ---------- Mapa interactivo')).replace(/\/\/[^\n]*/g,'');
const V={'$azul-claro':'#6cb0ff','$azul':'#1900ab','$naranja':'#ff7502','$color-fondo-alt':'#ffffff','$color-fondo':'#f8f8f8','$color-texto-suave':'#4a4a55','$color-texto':'#111111','$color-linea':'#e3e3e8','$fuente-titulos':'"Space Grotesk",sans-serif','$fuente-marca':'"Tiny5",monospace'};
Object.keys(V).sort((a,b)=>b.length-a.length).forEach(k=>{s=s.split(k).join(V[k]);});
s=s.replace(/rgba\(#ff7502,\s*([\d.]+)\)/g,'rgba(255,117,2,$1)').replace(/rgba\(#fff,\s*([\d.]+)\)/g,'rgba(255,255,255,$1)');
function flat(src,parent,media){let out='',i=0;while(i<src.length){const b=src.indexOf('{',i);if(b<0)break;const semi=src.lastIndexOf(';',b);const head=src.slice(Math.max(i,semi+1,src.lastIndexOf('}',b)+1),b).trim();let d=1,k=b+1;while(d&&k<src.length){if(src[k]=='{')d++;else if(src[k]=='}')d--;k++;}const body=src.slice(b+1,k-1);
if(head.startsWith('@media')){out+=flat(body,parent,head);i=k;continue;}
const sels=head.split(',').map(x=>x.trim()).flatMap(x=>(parent?parent.split(','):['']).map(p=>x.includes('&')?x.split('&').join(p):(p+' '+x).trim())).join(',');
let own='',inner='',dd=0,last=0;for(let q=0;q<body.length;q++){if(body[q]=='{')dd++;else if(body[q]=='}'){dd--;if(dd==0){inner+=body.slice(last,q+1);last=q+1;}}else if(body[q]==';'&&dd==0){own+=body.slice(last,q+1);last=q+1;}}
own+=body.slice(last);const decl=own.split(';').map(x=>x.trim()).filter(x=>x&&!x.includes('{')).join(';');
if(decl)out+=(media?media+'{':'')+sels+'{'+decl+'}'+(media?'}':'')+'\n';
if(inner.trim())out+=flat(inner,sels,media);i=k;}return out;}
const st=document.createElement('style');st.textContent=flat(s,'',null);document.head.appendChild(st);
const yml=await (await fetch(R+'_data/ciudades.yml?'+Date.now())).text();
const ciudades=[];let c=null;
yml.split('\n').forEach(l=>{let m;if(m=l.match(/^- id: (.+)/)){c={id:m[1].trim(),foto:'',descripcion:''};ciudades.push(c);}else if(c&&(m=l.match(/^  (nombre|provincia|estado|lat|lon|zoom): (.+)/))){c[m[1]]=['lat','lon','zoom'].includes(m[1])?parseFloat(m[2]):m[2].trim();}else if(c&&(m=l.match(/^    es: "(.*)"/))){c.descripcion=m[1];}});
const m=document.querySelector('main');
m.innerHTML='<div class="envoltura texto"><section class="mapa-app"><aside class="mapa-lista"><h2>Ciudades</h2><ul>'+
ciudades.filter(x=>x.estado=='completa').concat(ciudades.filter(x=>x.estado!='completa')).map(x=>'<li><button type="button" class="mapa-ciudad'+(x.estado!='completa'?' parcial':'')+'" data-id="'+x.id+'"><span class="punto"></span><span class="nombre">'+x.nombre+'</span><span class="estado">'+(x.estado!='completa'?'En elaboración':'Base de datos disponible')+'</span></button></li>').join('')+
'</ul></aside><div class="mapa-espana" id="mapa-espana"></div></section><div class="visor" id="visor" hidden role="dialog"><header class="visor-barra"><h2 id="visor-titulo"></h2><label class="visor-fondo">Mapa base <select id="visor-fondo"><option value="gris">Esri · gris</option><option value="osm">OpenStreetMap</option><option value="ign">IGN · mapa base</option><option value="pnoa">PNOA · ortofoto</option><option value="ninguno">—</option></select></label><a class="visor-boton" id="visor-descargar" download>Descargar geopackage</a><button type="button" class="visor-boton visor-cerrar" id="visor-cerrar">✕</button></header><div class="visor-cuerpo"><aside class="visor-capas"><h3>Capas</h3><p class="visor-aviso" id="visor-aviso" hidden></p><ul id="visor-lista-capas"></ul></aside><div class="visor-mapa" id="visor-mapa"></div></div><footer class="visor-estado" id="visor-estado"></footer></div></div>';
window.ZERO2G_MAPA={base:'',lang:'es',t:{ciudades:"Ciudades",con_datos:"Base de datos disponible",en_elaboracion:"En elaboración",ver_capas:"Ver capas",elaboracion_aviso:"La base de datos de esta ciudad está en elaboración.",capas:"Capas",fondo:"Mapa base",descargar:"Descargar geopackage",gpkg_pendiente:"Geopackage pendiente",cerrar:"Cerrar",demo_aviso:"El geopackage de esta ciudad aún no está disponible. Se muestran capas de demostración con datos ficticios.",demo_capa:"Demostración · vulnerabilidad (ficticio)",demo_contorno:"Demostración · ámbito de estudio (ficticio)",zoom_capa:"Acercar a la capa",entidades:"entidades",sin_atributos:"Sin atributos",ampliar:"Acercar"},ciudades};
await new Promise(r=>{const sc=document.createElement('script');sc.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';sc.onload=r;document.head.appendChild(sc);});
const js=await (await fetch(R+'assets/js/mapa.js?'+Date.now())).text();
const s2=document.createElement('script');s2.textContent=js;document.body.appendChild(s2);
window.scrollTo(0,230);
window.__pruebaMapa='ok '+ciudades.length+' '+(js.includes('World_Light_Gray')?'esri':'old');
})();
