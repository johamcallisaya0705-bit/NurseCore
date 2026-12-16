(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function t(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(a){if(a.ep)return;a.ep=!0;const s=t(a);fetch(a.href,s)}})();const Rp="nursecore",Pp=1,mr="kv";let Ls=null,Ga=null;const Zn=new Map;function Lp(){return Ls||(Ls=new Promise((n,e)=>{const t=indexedDB.open(Rp,Pp);t.onupgradeneeded=()=>{const i=t.result;i.objectStoreNames.contains(mr)||i.createObjectStore(mr)},t.onsuccess=()=>{Ga=t.result,Ga.onversionchange=()=>Ga&&Ga.close(),n(Ga)},t.onerror=()=>e(t.error),t.onblocked=()=>e(new Error("IndexedDB bloqueada"))}),Ls)}function ys(n,e){return Lp().then(t=>new Promise((i,a)=>{const s=t.transaction(mr,n),r=s.objectStore(mr),o=e(r);s.oncomplete=()=>i(o),s.onerror=()=>a(s.error),s.onabort=()=>a(s.error)}))}function ka(){return typeof indexedDB<"u"}async function Dp(){return ka()?ys("readonly",n=>{const e={};return new Promise((t,i)=>{const a=n.openCursor();a.onsuccess=()=>{const s=a.result;s?(e[s.key]=s.value,s.continue()):t(e)},a.onerror=()=>i(a.error)})}).catch(()=>({})):{}}function Ip(n,e){return Zn.set(n,e),ka()?ys("readwrite",t=>t.put(e,n)).catch(()=>{}):Promise.resolve()}function Np(n){return Zn.delete(n),ka()?ys("readwrite",e=>e.delete(n)).catch(()=>{}):Promise.resolve()}function Up(){return Zn.clear(),ka()?ys("readwrite",n=>n.clear()).catch(()=>{}):Promise.resolve()}function xa(n,e=null){return Zn.has(n)?Zn.get(n):e}async function Fp(){if(!ka())return;const n=await Dp();Object.entries(n).forEach(([e,t])=>Zn.set(e,t))}function yi(n,e){Ip(n,e)}function Cu(n){Np(n)}function Op(){return Object.fromEntries(Zn.entries())}function kp(n){return Zn.clear(),Object.entries(n||{}).forEach(([e,t])=>Zn.set(e,t)),ka()?ys("readwrite",e=>{e.clear(),Object.entries(n||{}).forEach(([t,i])=>e.put(i,t))}).catch(()=>{}):Promise.resolve()}const Dn={users:"nc_users",session:"nc_session"},Ru=["perfil","lib","practicas","estudio","evalua","events","flashcards","mood","casos","pacientes","vitals","customLib","clinica"];let ko=null;function Bp(n){ko=typeof n=="function"?n:null}function Pu(n){if(ko)try{ko(n)}catch(e){console.warn("suscriptor de cambios:",e)}}function Ai(n,e){const t=xa(n,void 0);return t??e}function In(n,e){yi(n,e)}function Xt(n="id"){return`${n}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`}function Lu(n){return`nc_lib_${n}`}function zp(){const n=Ai(Dn.users,[]);if(n.length)return n;const e=[{id:"u-estudiante",nombre:"Estudiante Demo",email:"estudiante@nursecore.pe",password:"1234",rol:"estudiante"},{id:"u-profesional",nombre:"Profesional Demo",email:"profesional@nursecore.pe",password:"1234",rol:"profesional"}];return In(Dn.users,e),e}function Dr(){return Ai(Dn.users,[])}function Du(n){In(Dn.users,n)}function Hp({nombre:n,email:e,password:t,rol:i}){const a=Dr(),s=e.trim().toLowerCase();if(!n.trim()||!s||!t)return{ok:!1,error:"Completa todos los campos."};if(a.some(o=>o.email.toLowerCase()===s))return{ok:!1,error:"Ya existe una cuenta con ese correo."};const r={id:Xt("u"),nombre:n.trim(),email:s,password:t,rol:i};return a.push(r),Du(a),{ok:!0,user:r}}function Iu(n,e){const t=Dr(),i=n.trim().toLowerCase(),a=t.find(s=>s.email.toLowerCase()===i&&s.password===e);return a?(In(Dn.session,{userId:a.id}),{ok:!0,user:a}):{ok:!1,error:"Correo o contraseña incorrectos."}}function Nu(){Cu(Dn.session)}function At(){const n=Ai(Dn.session,null);return n!=null&&n.userId&&Dr().find(e=>e.id===n.userId)||null}function Uu(n){return n==="profesional"?"Profesional":"Estudiante"}function Gl(){return{favs:[],recents:[],downloads:[],downloadedTs:{}}}function ti(){const n=At();if(!n)return null;const e=Lu(n.id),t={...Gl(),...Ai(e,{})};return{key:e,state:t}}function ql(n,e){In(n,e),Pu("lib")}function ds(n){const e=ti();return!!e&&e.state.favs.includes(n)}function Fu(n){const e=ti();if(!e)return;const{favs:t}=e.state;e.state.favs=t.includes(n)?t.filter(i=>i!==n):[n,...t],ql(e.key,e.state)}function Vp(){const n=ti();return n?n.state.favs:[]}function $p(n){const e=ti();e&&(e.state.recents=[n,...e.state.recents.filter(t=>t!==n)].slice(0,12),ql(e.key,e.state))}function Gp(){const n=ti();return n?n.state.recents:[]}function Ou(n){const e=ti();e&&(e.state.downloads.includes(n)||(e.state.downloads=[n,...e.state.downloads]),e.state.downloadedTs[n]=Date.now(),ql(e.key,e.state))}function qp(){const n=ti();return n?n.state.downloads:[]}function Bo(n){const e=ti();return!!e&&e.state.downloads.includes(n)}function an(){return $t("pacientes",[])}function ku(n){Tt("pacientes",n)}function Bu(n){const e=an();if(n.id){const t=e.findIndex(i=>i.id===n.id);t>=0&&(e[t]={...e[t],...n})}else e.push({...n,id:Xt("pac")});return ku(e),e.find(t=>t.id===n.id)}function Wp(n){ku(an().filter(e=>e.id!==n)),Wl(xs().filter(e=>e.patientId!==n))}function zu(n){const e=String(n||"").trim().toLowerCase();return e?an().find(t=>String(t.hc||"").trim().toLowerCase()===e):null}function xs(){return $t("vitals",[])}function Wl(n){Tt("vitals",n)}function Xl(n){return xs().filter(e=>e.patientId===n).sort((e,t)=>`${t.fecha} ${t.hora}`.localeCompare(`${e.fecha} ${e.hora}`))}function Hu(n){const e=xs();if(n.id){const t=e.findIndex(i=>i.id===n.id);t>=0&&(e[t]={...e[t],...n})}else e.push({...n,id:Xt("sv")});Wl(e)}function Xp(n){Wl(xs().filter(e=>e.id!==n))}function jl(){return $t("customLib",[])}function jp(n){const e=jl();return e.unshift({...n,id:`custom-${Xt("e")}`,custom:!0}),Tt("customLib",e),e[0]}function Yp(n){const e=jl().filter(t=>t.id!==n);return Tt("customLib",e),e}function jt(){return $t("clinica",[])}function Ba(n){const e=jt(),t={...n,id:n.id||Xt("clin"),creado:n.creado||Date.now()};return e.unshift(t),Tt("clinica",e),t}function Xi(n){Tt("clinica",jt().filter(e=>e.id!==n))}const ss="nc-search-history";function zo(){var e;const n=jt().find(t=>t.id===ss);return Array.isArray((e=n==null?void 0:n.datos)==null?void 0:e.items)?n.datos.items:[]}function Wr(n){const e=String(n||"").trim();if(!e)return zo();const t=[{query:e,fecha:Date.now()},...zo().filter(r=>r.query.toLowerCase()!==e.toLowerCase())].slice(0,30),i=jt(),a=i.find(r=>r.id===ss),s={id:ss,tipo:"historial-busquedas",titulo:"Historial de búsquedas",fecha:Kp(),datos:{items:t},creado:(a==null?void 0:a.creado)||Date.now(),actualizado:Date.now()};return Tt("clinica",[s,...i.filter(r=>r.id!==ss)]),t}function Zp(){Tt("clinica",jt().filter(n=>n.id!==ss))}function Nn(){return{theme:"auto",lang:"es",...Ai("nc_prefs",{})}}function $i(n){In("nc_prefs",n)}function za(){const n=At();return n?n.id:null}function $t(n,e){const t=za();return t?Ai(`nc_${n}_${t}`,e):e}function Tt(n,e){const t=za();t&&(In(`nc_${n}_${t}`,e),Pu(n))}function Kp(){const n=new Date,e=t=>String(t).padStart(2,"0");return`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`}const Jp={universidad:"",semestre:"",codigo:"",foto:"",avatar:"",telefono:"",correoInstitucional:"",correoPersonal:"",codigoUsuario:"",codigoColegio:"",nombreBloqueado:!1,nombreEditadoAt:"",institucionCambioDoc:null,historialCuenta:[]};function Vu(){return"NC-"+Math.floor(1e5+Math.random()*9e5)}function hn(){const n={...Jp,...$t("perfil",{})};return!n.codigoUsuario&&n.codigo&&(n.codigoUsuario=n.codigo),n.codigoUsuario||(n.codigoUsuario=Vu(),za()&&Tt("perfil",n)),Array.isArray(n.historialCuenta)||(n.historialCuenta=[]),n}function Yl(n){const e=hn(),t={...e,...n};t.codigoUsuario||(t.codigoUsuario=e.codigoUsuario||Vu()),Tt("perfil",t)}function Qp(){return!hn().nombreBloqueado}function ef(){const n=hn();if(n.nombreBloqueado)return n;const e={...n,nombreBloqueado:!0,nombreEditadoAt:new Date().toISOString()};return Tt("perfil",e),e}function tf(n){const e=Dr(),t=za();if(!t)return;const i=e.findIndex(a=>a.id===t);i>=0&&(e[i].nombre=n,Du(e))}function Wn(){return $t("events",[])}function $u(n){Tt("events",n)}function Gu(n){const e=Wn();if(n.id){const t=e.findIndex(i=>i.id===n.id);t>=0&&(e[t]={...e[t],...n})}else e.push({...n,id:Xt("ev")});$u(e)}function Ho(n){$u(Wn().filter(e=>e.id!==n))}function Kn(){return $t("flashcards",[])}function Zl(n){Tt("flashcards",n)}function nf(n){const e=Kn();return e.unshift({...n,id:Xt("fc"),estudiada:!1,repasos:0}),Zl(e),e[0]}function qu(n,e){Zl(Kn().map(t=>t.id===n?{...t,...e}:t))}function af(n){Zl(Kn().filter(e=>e.id!==n))}function gr(){return $t("mood",[])}function sf(n){Tt("mood",n)}function rf(n){const e=gr(),t=e.findIndex(i=>i.fecha===n.fecha);t>=0?e[t]={...e[t],...n}:e.unshift(n),sf(e)}function us(){return $t("casos",[])}function Wu(n){Tt("casos",n)}function of(n){const e=us();return e.unshift({...n,id:Xt("caso"),creado:Date.now()}),Wu(e),e[0]}function lf(n){Wu(us().filter(e=>e.id!==n))}function ni(){return $t("practicas",[])}function Kl(n){Tt("practicas",n)}function cf(n){const e=ni();return e.unshift({...n,id:Xt("pra")}),Kl(e),e[0]}function df(n,e){Kl(ni().map(t=>t.id===n?{...t,...e}:t))}function uf(n){Kl(ni().filter(e=>e.id!==n))}function Ra(){return ni().reduce((n,e)=>n+(Number(e.horas)||0),0)}function Ha(){return $t("estudio",[])}function Xu(n){const e=Ha();return e.unshift({...n,id:Xt("est")}),Tt("estudio",e),e[0]}function hf(n){Tt("estudio",Ha().filter(e=>e.id!==n))}function vr(){return Ha().reduce((n,e)=>n+(Number(e.ms)||0),0)}function ju(){return $t("evalua",[])}function pf(){const n=ju().map(e=>Number(e.nota)).filter(e=>Number.isFinite(e));return n.length?n.reduce((e,t)=>e+t,0)/n.length:null}function Ir(n){In(Dn.users,[{id:n.id,nombre:n.nombre,email:n.email,rol:n.rol}]),In(Dn.session,{userId:n.id})}function Yu(n={}){const e=za();if(e){for(const t of Ru)t!=="lib"&&Object.prototype.hasOwnProperty.call(n,t)&&yi(`nc_${t}_${e}`,t==="perfil"?n[t]||{}:n[t]);n.lib&&yi(Lu(e),{...Gl(),...n.lib})}}function Jl(n){if(n==="lib"){const e=ti();return e?e.state:Gl()}return n==="perfil"?hn():$t(n,[])}async function ff(){if(!xa("__migrated"))if(typeof localStorage<"u"){for(let e=0;e<localStorage.length;e++){const t=localStorage.key(e);if(!t)continue;let i;try{i=JSON.parse(localStorage.getItem(t)||"null")}catch{i=localStorage.getItem(t)}xa(t)==null&&yi(t,i)}yi("__migrated",!0)}else yi("__migrated",!0)}function mf(){if(xa("__porCuenta"))return;const n=za();if(!n)return;const e=[["nc_patients","pacientes"],["nc_vitals","vitals"],["nc_library_custom","customLib"]];for(const[t,i]of e){const a=xa(t);if(a==null)continue;const s=`nc_${i}_${n}`;xa(s)===null&&yi(s,a),Cu(t)}yi("__porCuenta",!0)}async function gf(){return await Fp(),await ff(),mf(),Ai(Dn.session,null)}function vf(){const n=Op();return Object.keys(n).forEach(e=>{e.startsWith("__")&&delete n[e]}),{app:"nursecore",version:1,exportedAt:new Date().toISOString(),data:n}}async function _f(n){const e=n&&n.data?n.data:n,t={};return Object.keys(e||{}).forEach(i=>{i.startsWith("__")||(t[i]=e[i])}),t.__migrated=!0,t.__porCuenta=!0,await kp(t),Object.keys(e||{}).length}function bf(){Up()}function rs(){return $t("credits",{saldo:0,canjes:[]})}function yf(n,e=""){const t=rs(),i={...t,saldo:Math.max(0,(Number(t.saldo)||0)+(Number(n)||0))},a=Array.isArray(t.historial)?t.historial.slice():[];return a.unshift({id:Xt("cred"),fecha:new Date().toISOString(),delta:Number(n)||0,reason:e}),i.historial=a.slice(0,50),Tt("credits",i),i}function xf(n,e){const t=rs(),i=Number(t.saldo)||0,a=Number(n)||0;if(i<a)return{ok:!1,error:"Créditos insuficientes."};const s=Array.isArray(t.canjes)?t.canjes.slice():[];s.unshift({id:Xt("canje"),fecha:new Date().toISOString(),reward:e,cost:a,estado:"activo"});const r=Array.isArray(t.historial)?t.historial.slice():[];return r.unshift({id:Xt("cred"),fecha:new Date().toISOString(),delta:-a,reason:"Canje: "+e}),Tt("credits",{...t,saldo:i-a,canjes:s.slice(0,30),historial:r.slice(0,50)}),{ok:!0}}function Vo(){return $t("daily_challenge",{lastDate:"",solvedDate:"",streak:0})}function $c(n){const e=Vo();Tt("daily_challenge",{...e,...n})}function Sf(){const n=At?At():null,e=hn(),t=[{key:"nombre",label:"Nombre",ok:!!(n&&String(n.nombre||"").trim())},{key:"foto",label:"Foto o avatar",ok:!!(e.foto||e.avatar)},{key:"correoInstitucional",label:"Correo institucional",ok:!!String(e.correoInstitucional||((n==null?void 0:n.rol)==="estudiante"?n==null?void 0:n.email:"")||"").trim()},{key:"telefono",label:"Teléfono",ok:!!String(e.telefono||"").trim()},{key:"universidad",label:"Universidad",ok:!!String(e.universidad||"").trim()},{key:"semestre",label:"Semestre",ok:!!String(e.semestre||"").trim()}],i=t.filter(r=>r.ok).length,a=t.length,s=a?Math.round(i/a*100):0;return{checks:t,done:i,total:a,percent:s,missing:t.filter(r=>!r.ok)}}const Gc=[{id:"post_1",autor:"Comunidad NurseCore",fecha:"2026-12-10T10:00:00.000Z",texto:"Tip: repasen la valoración ABCDE para priorizar en urgencias. ¿Qué mnemotecnia les funciona?",apoyos:9,apoyadoPor:[],comentarios:[{autor:"Ana",texto:"Yo uso SAMPLE para anamnesis rápida."}]},{id:"post_2",autor:"Estudiante",fecha:"2026-12-12T14:30:00.000Z",texto:"¿Alguien tiene consejos para memorizar dosis pediátricas sin confundirse?",apoyos:6,apoyadoPor:[],comentarios:[]},{id:"post_3",autor:"Comunidad NurseCore",fecha:"2026-12-14T09:00:00.000Z",texto:"Recuerden: antes de administrar medicación, verifiquen los 5 correctos y alergias.",apoyos:12,apoyadoPor:[],comentarios:[{autor:"Luis",texto:"¡Buen recordatorio!"}]}];function vi(){const n=Ai("nc_community_posts",null);return Array.isArray(n)?n:(In("nc_community_posts",Gc),JSON.parse(JSON.stringify(Gc)))}function Ql(n){In("nc_community_posts",n)}function Mf({autor:n,texto:e}){const t=vi(),i={id:Xt("post"),autor:n,fecha:new Date().toISOString(),texto:String(e||"").trim(),apoyos:0,apoyadoPor:[],comentarios:[]};return t.unshift(i),Ql(t),i}function Ef(n,e){const t=vi(),i=t.find(s=>s.id===n);if(!i)return t;i.apoyadoPor=Array.isArray(i.apoyadoPor)?i.apoyadoPor:[];const a=i.apoyadoPor.indexOf(e);return a>=0?(i.apoyadoPor.splice(a,1),i.apoyos=Math.max(0,(Number(i.apoyos)||0)-1)):(i.apoyadoPor.push(e),i.apoyos=(Number(i.apoyos)||0)+1),Ql(t),t}function Af(n,{autor:e,texto:t}){const i=vi(),a=i.find(s=>s.id===n);return a&&(a.comentarios=Array.isArray(a.comentarios)?a.comentarios:[],a.comentarios.push({autor:e,texto:String(t||"").trim(),fecha:new Date().toISOString()}),Ql(i)),i}const Tf="/api";let En=null;async function ii(n,{metodo:e="GET",cuerpo:t}={}){const i=await fetch(Tf+n,{method:e,credentials:"same-origin",headers:t?{"Content-Type":"application/json"}:void 0,body:t?JSON.stringify(t):void 0});let a={};try{a=await i.json()}catch{a={}}if(!i.ok){const s=new Error(a.error||`El servidor respondió ${i.status}.`);throw s.estado=i.status,s}return a}async function Zu(){if(En!==null)return En;if(typeof location<"u"&&location.protocol==="file:")return En=!1,En;try{await ii("/auth/med"),En=!0}catch(n){En=n.estado===401||n.estado===403}return En}const On=()=>En===!0,wf=()=>En!==null;function Cf(){En=null}const Ku=()=>ii("/auth/med"),Rf=(n,e)=>ii("/auth/login",{metodo:"POST",cuerpo:{email:n,contrasena:e}}),Pf=({nombre:n,email:e,contrasena:t,rol:i})=>ii("/auth/registro",{metodo:"POST",cuerpo:{nombre:n,email:e,contrasena:t,rol:i}}),Lf=()=>ii("/auth/salir",{metodo:"POST",cuerpo:{}}),Df=()=>ii("/datos"),Ju=n=>ii("/datos",{metodo:"POST",cuerpo:n}),If=()=>ii("/datos",{metodo:"DELETE",cuerpo:{}}),Nf=n=>ii("/cuenta/nombre",{metodo:"POST",cuerpo:{nombre:n}});let Zi=null;function Uf(){return Zi||(Zi=document.createElement("div"),Zi.className="toast-holder",document.body.appendChild(Zi),Zi)}function se(n,e="ok"){const t=document.createElement("div");t.className=`toast toast--${e}`,t.textContent=n,Uf().appendChild(t),requestAnimationFrame(()=>t.classList.add("toast--in")),setTimeout(()=>{t.classList.remove("toast--in"),t.addEventListener("transitionend",()=>t.remove(),{once:!0}),setTimeout(()=>t.remove(),400)},2800)}const Ff=1200,Sa=new Map,Ma=new Set;let qc=!1;async function _r(n){if(!On()||typeof navigator<"u"&&navigator.onLine===!1)return Ma.add(n),!1;try{return await Ju({[n]:Jl(n)}),Ma.delete(n),!0}catch{return Ma.add(n),(typeof navigator>"u"||navigator.onLine)&&se(`La copia local de "${n}" está segura; queda pendiente de sincronizar.`,"info"),!1}}function Of(n){Ma.add(n),On()&&(clearTimeout(Sa.get(n)),Sa.set(n,setTimeout(()=>{Sa.delete(n),_r(n)},Ff)))}function Qu(){const n=[...Sa.keys()];for(const e of n)clearTimeout(Sa.get(e)),Sa.delete(e);return n}async function ec(){Yu(await Df())}async function tc(){return qc||(Bp(Of),qc=!0),wf()||await Zu(),On()}typeof window<"u"&&window.addEventListener("online",async()=>{if(!On()){if(Cf(),!await Zu())return;const e=At();try{const{cuenta:t}=await Ku();if(!e||String(e.id)!==String(t.id)){se("Conexión recuperada. Tus datos locales siguen disponibles; inicia sesión con tu cuenta del servidor para sincronizarlos.","info");return}const i=Object.fromEntries([...Ma].map(a=>[a,Jl(a)]));if(Ir(t),await ec(),Object.keys(i).length){Yu(i);for(const a of Object.keys(i))await _r(a);se("Conexión recuperada: cambios locales sincronizados.","ok")}}catch{se("Conexión recuperada. Inicia sesión de nuevo para continuar sincronizando con el servidor.","info")}return}const n=[...Ma];for(const e of n)await _r(e);n.length&&se("Conexión recuperada: se han reintentado los cambios pendientes.","ok")});async function kf(){if(!At()||!await tc())return!1;try{const{cuenta:n}=await Ku();Ir(n),await ec()}catch{Nu()}return!0}async function Bf(n,e){if(!await tc())return Iu(n,e);try{const{cuenta:t}=await Rf(n,e);return Ir(t),await ec(),{ok:!0,user:t}}catch(t){return{ok:!1,error:t.message}}}async function zf({nombre:n,email:e,password:t,rol:i}){if(!await tc()){const a=Hp({nombre:n,email:e,password:t,rol:i});return a.ok&&Iu(e,t),a}try{const{cuenta:a}=await Pf({nombre:n,email:e,contrasena:t,rol:i});return Ir(a),{ok:!0,user:a}}catch(a){return{ok:!1,error:a.message}}}function nc(){const n=Qu();if(On()){const e={};for(const t of n)e[t]=Jl(t);(async()=>{if(Object.keys(e).length)try{await Ju(e)}catch{}try{await Lf()}catch{}})()}Nu()}async function eh(n){if(tf(n),!!On())try{await Nf(n)}catch{se("El nombre se guardó en este navegador, pero no en el servidor.","error")}}async function Hf(){if(On()){Qu();try{await If()}catch{se("No se pudieron borrar los datos del servidor.","error")}}}async function Vf(){if(!(!On()||!At()))for(const n of Ru)await _r(n)}const $f=[{id:"nanda-00004",type:"nanda",code:"00004",title:"Riesgo de infección",tags:["infeccion","riesgo","biologico","defensas","procedimientos invasivos"],meta:[["Dominio","11 · Seguridad / protección"],["Clase","1 · Infección"],["Diagnóstico","Riesgo de infección"]],sections:[{h:"Definición",p:"Susceptibilidad a la invasión y proliferación de organismos patógenos que puede comprometer la salud."},{h:"Factores de riesgo",p:"Procedimientos invasivos, tratamiento farmacológico que inmunosuprime, destrucción de la barrera cutánea, desnutrición, conocimientos insuficientes para evitar la exposición a patógenos, edad extrema, enfermedades crónicas."},{h:"Población de riesgo",p:"Pacientes con herida quirúrgica o catéteres, inmunodeprimidos, recién nacidos y adultos mayores, hospitalizados prolongados."},{h:"Valoración sugerida",p:"Vigilar signos locales y sistémicos de infección (enrojecimiento, calor, secreción, fiebre), estado de defensas, integridad cutánea y resultados de laboratorio (leucocitos, PCR)."}]},{id:"nanda-00028",type:"nanda",code:"00028",title:"Riesgo de desequilibrio del volumen de líquidos",tags:["líquidos","hidratación","deshidratacion","balance","electrolitos"],meta:[["Dominio","2 · Nutrición"],["Clase","5 · Hidratación"],["Diagnóstico","Riesgo de desequilibrio del volumen de líquidos"]],sections:[{h:"Definición",p:"Riesgo de disminución, aumento o cambio rápido de una sobrecarga de líquidos o de la pérdida de líquidos corporales."},{h:"Factores de riesgo",p:"Pérdidas anormales de líquidos (vómitos, diarrea, fiebre alta, drenajes), aporte insuficiente, medicación diurética, hemodiálisis, quemaduras."},{h:"Población de riesgo",p:"Adultos mayores, pacientes postquirúrgicos, críticos, con enfermedades renales o cardíacas."},{h:"Valoración sugerida",p:"Balance hídrico (ingresos y egresos), peso diario, turgencia de la piel, mucosa oral, diuresis y concentración urinaria."}]},{id:"nanda-00146",type:"nanda",code:"00146",title:"Ansiedad",tags:["ansiedad","emocional","estres","psicosocial","miedo"],meta:[["Dominio","9 · Afrontamiento / tolerancia al estrés"],["Clase","2 · Respuestas de afrontamiento"],["Diagnóstico","Ansiedad"]],sections:[{h:"Definición",p:"Sensación vaga e intranquilizadora de malestar o amenaza acompañada de respuesta autónoma (origen con frecuencia desconocido o no identificable para la persona)."},{h:"Características definitorias",p:"Inquietud, temor, nerviosismo, preocupación, dificultad para concentrarse, tensión facial, aumento de la frecuencia cardíaca y respiratoria, insomnio."},{h:"Factores relacionados",p:"Situación de amenaza para el rol, la autoestima o la seguridad, crisis situacionales, cambio de estado de salud, hospitalización, falta de información."},{h:"Intervenciones sugeridas",p:"Establecer una relación de confianza, proporcionar información clara y honesta, enseñar técnicas de relajación y respiración, fomentar la expresión de temores."}]},{id:"nanda-00032",type:"nanda",code:"00032",title:"Patrón respiratorio ineficaz",tags:["respiratorio","disnea","ventilacion","oxigenacion"],meta:[["Dominio","3 · Eliminación e intercambio"],["Clase","4 · Función respiratoria"],["Diagnóstico","Patrón respiratorio ineficaz"]],sections:[{h:"Definición",p:"Inspiración y/o espiración que no proporciona una ventilación adecuada."},{h:"Características definitorias",p:"Disnea, uso de musculatura accesoria, aleteo nasal, alteración del patrón y la profundidad respiratoria, taquipnea o bradipnea, cianosis."},{h:"Factores relacionados",p:"Hiperventilación, fatiga muscular, dolor, ansiedad, posición corporal, obstrucción de vías aéreas, condición neuromuscular."},{h:"Intervenciones sugeridas",p:"Vigilar frecuencia, ritmo, profundidad y esfuerzo respiratorio; mantener vía aérea permeable; posicionar en semifowler/fowler; administrar oxígeno según indicación; monitorizar saturación."}]},{id:"nanda-00110",type:"nanda",code:"00110",title:"Déficit de autocuidado: baño",tags:["autocuidado","higiene","bano","dependencia"],meta:[["Dominio","4 · Actividad / reposo"],["Clase","2 · Autocuidado"],["Diagnóstico","Déficit de autocuidado: baño"]],sections:[{h:"Definición",p:"Deterioro de la capacidad para realizar o completar por sí mismo las actividades de limpieza del propio cuerpo."},{h:"Factores relacionados",p:"Dolor, deterioro neuromuscular o musculoesquelético, debilidad, disminución de la motivación, barreras del entorno, deterioro cognitivo."},{h:"Población de riesgo",p:"Pacientes postquirúrgicos, con movilidad reducida, adultos mayores, pacientes con dolor o fatiga."},{h:"Intervenciones sugeridas",p:"Evaluar el nivel de dependencia, proporcionar ayuda según necesidad, fomentar la autonomía en la medida de lo posible, mantener la privacidad y la seguridad en el baño."}]},{id:"nic-6540",type:"nic",code:"6540",title:"Control de infecciones",tags:["infeccion","control","bioseguridad","aislamiento"],meta:[["Clase","V · Control de riesgos"],["Campo","4 · Seguridad"],["Intervención","Control de infecciones"]],sections:[{h:"Definición",p:"Minimizar el riesgo de transmisión de agentes patógenos de un paciente a otro."},{h:"Actividades",p:"Aplicar las precauciones estándar y de aislamiento según indicación; lavado de manos antes y después del contacto con el paciente; uso correcto de EPP; vigilancia de signos de infección; educar al paciente y familia sobre higiene."},{h:"Nota",p:"Verificar las normas institucionales de bioseguridad y reportes de vigilancia epidemiológica."}]},{id:"nic-3320",type:"nic",code:"3320",title:"Oxigenoterapia",tags:["oxigeno","oxigenoterapia","saturacion","disnea"],meta:[["Clase","G · Control cardiorrespiratorio"],["Campo","2 · Fisiológico: complejo"],["Intervención","Oxigenoterapia"]],sections:[{h:"Definición",p:"Administración de oxígeno suplementario y vigilancia de su eficacia."},{h:"Actividades",p:"Verificar prescripción de oxígeno, flujo y método de administración (cánula nasal, mascarilla, mascarilla con reservorio); humedificar si es necesario; vigilar SpO₂ y signos de hipoxia/retensión de CO₂; asegurar vía aérea permeable."},{h:"Precauciones",p:"En pacientes EPOC usar concentraciones bajas controladas. Alejar toda llama o fuente de ignición. No retirar por completo el oxígeno antes de valorar la tolerancia."}]},{id:"nic-5820",type:"nic",code:"5820",title:"Disminución de la ansiedad",tags:["ansiedad","relajacion","apoyo","emocional"],meta:[["Clase","S · Fomento de la comodidad psicológica"],["Campo","3 · Conductual"],["Intervención","Disminución de la ansiedad"]],sections:[{h:"Definición",p:"Minimizar la aprensión, temor o presagios relacionados con una fuente no identificada de peligro previsto."},{h:"Actividades",p:"Crear un ambiente tranquilo, escuchar activamente, explicar los procedimientos antes de realizarlos, ofrecer compañía, enseñar técnicas de relajación y respiración, reducir estímulos estresantes."}]},{id:"nic-3140",type:"nic",code:"3140",title:"Manejo de vías aéreas",tags:["via aerea","secreciones","aspiración","ventilacion"],meta:[["Clase","G · Control cardiorrespiratorio"],["Campo","2 · Fisiológico: complejo"],["Intervención","Manejo de vías aéreas"]],sections:[{h:"Definición",p:"Garantizar una vía aérea permeable."},{h:"Actividades",p:"Colocar al paciente en posición que alivie la obstrucción; retirar secreciones mediante aspiración según requiera; fomentar tos eficaz y movimientos; vigilar estado respiratorio y saturación; hidratar secreciones si está indicado."},{h:"Precauciones",p:"Aspirar con técnica estéril y de forma breve (máx. 10-15 segundos por pase), monitorizando frecuencia y ritmo cardíaco."}]},{id:"nic-1804",type:"nic",code:"1804",title:"Ayuda con el autocuidado: baño/higiene",tags:["higiene","bano","autocuidado","piel"],meta:[["Clase","F · Fomento de la adaptación"],["Campo","3 · Conductual"],["Intervención","Ayuda con el autocuidado: baño/higiene"]],sections:[{h:"Definición",p:"Ayudar al paciente a realizar la higiene personal."},{h:"Actividades",p:"Proveer los elementos necesarios (toalla, ropa, insumos); ayudarlo según su nivel de autonomía; fomentar la higiene bucal, cuidado de la piel y cabello; valorar la piel durante el baño; ajustar la frecuencia según la condición del paciente."}]},{id:"noc-0703",type:"noc",code:"0703",title:"Severidad de la infección",tags:["infeccion","enfermedad","gravedad"],meta:[["Dominio","Salud fisiológica"],["Clase","E · Cardiopulmonar / Respuesta inflamatoria"],["Resultado","Severidad de la infección"]],sections:[{h:"Definición",p:"Gravedad de la infección y de sus síntomas asociados."},{h:"Indicadores",p:"Fiebre, escalofríos, aumento de la frecuencia respiratoria y cardíaca, secreción purulenta, enrojecimiento y calor local, pérdida de apetito, leucocitosis."},{h:"Escala de medición",p:"1 = grave, 2 = sustancial, 3 = moderado, 4 = leve, 5 = ninguno."}]},{id:"noc-1004",type:"noc",code:"1004",title:"Estado nutricional",tags:["nutricion","alimentacion","peso","ingesta"],meta:[["Dominio","Salud fisiológica"],["Clase","K · Digestión y nutrición"],["Resultado","Estado nutricional"]],sections:[{h:"Definición",p:"Habilidad para ingerir y utilizar los nutrientes y capacidad de satisfacer las necesidades nutricionales."},{h:"Indicadores",p:"Ingesta de alimentos y líquidos, peso y masa corporal, apetito, energía, calidad de los nutrientes, hidratación de los tejidos."},{h:"Escala de medición",p:"1 = gravemente comprometido, 5 = no comprometido."}]},{id:"noc-1402",type:"noc",code:"1402",title:"Autocontrol de la ansiedad",tags:["ansiedad","autocontrol","relajacion","emocional"],meta:[["Dominio","Salud psicosocial"],["Clase","O · Autocontrol"],["Resultado","Autocontrol de la ansiedad"]],sections:[{h:"Definición",p:"Acciones personales para eliminar o reducir los sentimientos de aprensión, tensión o inquietud por una fuente no identificada."},{h:"Indicadores",p:"Controla la ansiedad, refiere disminución del estrés, utiliza técnicas de relajación, mantiene el desempeño de roles, realiza actividades de ocio."},{h:"Escala de medición",p:"1 = nunca demostrado, 5 = siempre demostrado."}]},{id:"noc-0403",type:"noc",code:"0403",title:"Estado respiratorio: ventilación",tags:["respiratorio","ventilacion","disnea","oxigenacion"],meta:[["Dominio","Salud fisiológica"],["Clase","E · Cardiopulmonar / Respuesta inflamatoria"],["Resultado","Estado respiratorio: ventilación"]],sections:[{h:"Definición",p:"Movimiento de entrada y salida del aire en los pulmones."},{h:"Indicadores",p:"Frecuencia respiratoria dentro de rango, ritmo regular, ausencia de disnea o tiraje, uso de musculatura accesoria, movimientos torácicos simétricos."},{h:"Escala de medición",p:"1 = desviación grave del rango, 5 = sin desviación del rango."}]},{id:"noc-0300",type:"noc",code:"0300",title:"Autocuidado: baño",tags:["autocuidado","bano","higiene","independencia"],meta:[["Dominio","Salud fisiológica"],["Clase","L · Cuidado personal"],["Resultado","Autocuidado: baño"]],sections:[{h:"Definición",p:"Acciones personales para limpiar el propio cuerpo sin ayuda."},{h:"Indicadores",p:"Ingresa y sale del baño, utiliza los elementos de higiene, se lava y seca el cuerpo, ajusta el agua de la ducha."},{h:"Escala de medición",p:"1 = totalmente dependiente, 5 = totalmente independiente."}]},{id:"vade-paracetamol",type:"vademecum",code:"Analgésico · Antipirético",title:"Paracetamol",tags:["paracetamol","fiebre","dolor","analgesico","antipiretico"],meta:[["Vía","Oral, IV"],["Presentación","Tabletas 500 mg, jarabe 120 mg/5 ml, solución IV 1 g/100 ml"],["Dosis habitual adulto","500-1000 mg cada 6-8 h, máx. 4 g/día"],["Dosis pediátrica","10-15 mg/kg/dosis cada 6-8 h"],["Máx. diario","4 g (adulto sano); 3 g en pacientes con hepatopatía"]],sections:[{h:"Indicaciones",p:"Dolor leve a moderado y fiebre de cualquier origen."},{h:"Cuidados de enfermería",p:"Verificar dosis según peso en pediatría; no administrar junto a otros productos con paracetamol; vigilar función hepática en uso prolongado; administrar con agua o alimento si hay náusea."},{h:"Contraindicaciones / precauciones",p:"Hipersensibilidad, insuficiencia hepática grave, ingesta de alcohol; precaución en desnutrición."}]},{id:"vade-amoxicilina",type:"vademecum",code:"Antibiótico · Penicilina",title:"Amoxicilina",tags:["amoxicilina","antibiotico","penicilina","infeccion"],meta:[["Vía","Oral"],["Presentación","Cápsulas 500 mg, suspensión 250 mg/5 ml"],["Dosis habitual adulto","500 mg cada 8 h o 875 mg cada 12 h"],["Dosis pediátrica","20-40 mg/kg/día repartidos en 3 tomas"],["Duración","Según indicación (habitual 7-10 días)"]],sections:[{h:"Indicaciones",p:"Infecciones de vías respiratorias, otitis media, sinusitis, infecciones urinarias y de piel por gérmenes sensibles."},{h:"Cuidados de enfermería",p:"Completar todo el esquema; valorar alergia a penicilinas antes de la primera dosis; tomarla con o sin alimentos; vigilar reacciones de hipersensibilidad."},{h:"Contraindicaciones / precauciones",p:"Alergia a penicilinas o cefalosporinas, mononucleosis infecciosa; precaución en insuficiencia renal."}]},{id:"vade-omeprazol",type:"vademecum",code:"Inhibidor de bomba de protones",title:"Omeprazol",tags:["omeprazol","gastritis","reflujo","proteccion gastrica"],meta:[["Vía","Oral, IV"],["Presentación","Cápsulas 20 mg, solución IV 40 mg"],["Dosis habitual","20-40 mg/día (habitualmente en ayunas)"],["Inicio de acción","Efecto completo a los 3-4 días"]],sections:[{h:"Indicaciones",p:"Reflujo gastroesofágico, úlcera péptica, gastritis, protección gástrica en pacientes con AINE o anticoagulantes."},{h:"Cuidados de enfermería",p:"Administrar en ayunas (30-60 min antes de desayuno); no triturar cápsulas; informar que la mejoría puede tardar días."},{h:"Contraindicaciones / precauciones",p:"Uso prolongado asociado a déficit de B12, riesgo de fracturas e infecciones intestinales."}]},{id:"vade-salbutamol",type:"vademecum",code:"Broncodilatador · β2 agonista",title:"Salbutamol",tags:["salbutamol","asma","broncodilatador","sibilancia"],meta:[["Vía","Inhalatoria, nebulización"],["Presentación","MDI 100 mcg/inhalación, solución para nebulizar 5 mg/ml"],["Dosis aguda (nebulización)","2.5-5 mg cada 20 min hasta 3 dosis, luego según respuesta"],["Dosis MDI","1-2 inhalaciones cada 4-6 h"]],sections:[{h:"Indicaciones",p:"Crisis asmática, broncoespasmo, EPOC. Alivio rápido de sibilancias y disnea."},{h:"Cuidados de enfermería",p:"Verificar técnica inhalatoria; tras la nebulización indicar enjuague bucal; vigilar frecuencia cardíaca (puede causar taquicardia y temblor); usar cámara espaciadora en niños si está disponible."},{h:"Contraindicaciones / precauciones",p:"Precaución en cardiopatía isquémica y arritmias; no superar la dosis prescrita."}]},{id:"vade-losartan",type:"vademecum",code:"Antihipertensivo · ARA II",title:"Losartán",tags:["losartan","hipertension","presion arterial","ara ii"],meta:[["Vía","Oral"],["Presentación","Tabletas 50 mg, 100 mg"],["Dosis habitual","50-100 mg/día en 1-2 tomas"],["Inicio de acción","Hipotensor a las 3-6 semanas de uso continuo"]],sections:[{h:"Indicaciones",p:"Hipertensión arterial, insuficiencia cardíaca y neuroprotección en hipertensos."},{h:"Cuidados de enfermería",p:"Tomar a horas fijas; vigilar presión arterial y frecuencia; advertir de mareos o hipotensión al incorporarse; valorar potasio en uso con diuréticos ahorradores."},{h:"Contraindicaciones / precauciones",p:"Embarazo (contraindicado en 2.º y 3.er trimestre), insuficiencia renal con estenosis bilateral de arteria renal."}]},{id:"vade-metformina",type:"vademecum",code:"Antidiabético · Biguanida",title:"Metformina",tags:["metformina","diabetes","glucosa","antidiabetico"],meta:[["Vía","Oral"],["Presentación","Tabletas 500 mg, 850 mg, 1000 mg"],["Dosis inicial","500 mg 1-2 veces/día con las comidas; ajustar gradualmente"],["Dosis máxima","2550 mg/día en dosis divididas"]],sections:[{h:"Indicaciones",p:"Diabetes mellitus tipo 2, resistencia a la insulina, síndrome de ovario poliquístico."},{h:"Cuidados de enfermería",p:"Tomar con alimentos para reducir molestias gastrointestinales; educar sobre signos de hipoglucemia; suspender temporalmente ante pruebas con contraste o cirugía mayor."},{h:"Contraindicaciones / precauciones",p:"Insuficiencia renal (eGFR < 30), acidosis metabólica, alcoholismo; riesgo de acidosis láctica (rara pero grave)."}]},{id:"manual-lavado-manos",type:"manual",code:"Higiene y bioseguridad",title:"Lavado de manos: 5 momentos (OMS)",tags:["lavado","manos","higiene","oms","bioseguridad"],meta:[["Tipo","Procedimiento básico de bioseguridad"],["Nivel de evidencia","Técnica referencial OMS"]],sections:[{h:"Los 5 momentos",p:"1) Antes de tocar al paciente. 2) Antes de realizar una tarea limpia/aséptica. 3) Después del riesgo de exposición a líquidos corporales. 4) Después de tocar al paciente. 5) Después del contacto con el entorno del paciente."},{h:"Técnica (agua y jabón)",p:"Retirar anillos y pulseras; mojar las manos y aplicar jabón; frotar palmas, dorso, entre dedos, nudillos, pulgares y puntas de los dedos durante 40-60 segundos; enjuagar y secar con toalla desechable; cerrar el caño con la toalla."},{h:"Solución alcohólica",p:"Aplicar 3-5 ml y frotar palma con palma, dorso, entre dedos, pulgares y puntas durante 20-30 segundos hasta que seque."}]},{id:"manual-signos-vitales",type:"manual",code:"Valoración clínica",title:"Registro y control de signos vitales",tags:["signos vitales","temperatura","presion arterial","frecuencia"],meta:[["Tipo","Procedimiento básico de valoración"],["Momentos clave","Ingreso, postoperatorio inmediato, cambio de turno, deterioro clínico"]],sections:[{h:"Preparación",p:"Explicar el procedimiento, garantizar privacidad, verificar el estado del equipo (termómetro, tensiómetro calibrado)."},{h:"Ejecución",p:"Medir temperatura, presión arterial, frecuencia cardíaca y respiratoria y saturación de O₂. La presión arterial se toma con el manguito al nivel del corazón; esperar 5 min de reposo previo."},{h:"Registro",p:"Anotar fecha, hora y valores en la gráfica o sistema de registro; reportar de inmediato valores fuera de rango o cambios bruscos."}]},{id:"manual-inyeccion-im",type:"manual",code:"Administración de medicamentos",title:"Inyección intramuscular (IM)",tags:["inyeccion","intramuscular","medicamento","parenteral"],meta:[["Tipo","Procedimiento invasivo"],["Sitios","Deltoides, vasto lateral, glúteo mayor (cuadrante superoexterno)"]],sections:[{h:"Preparación",p:'Verificar los "5 correctos" (paciente, fármaco, dosis, vía y hora); lavado de manos; preparar el medicamento con técnica aséptica; elegir el sitio según edad, músculo y volumen a inyectar.'},{h:"Ejecución",p:"Identificar el sitio y limpiar con alcohol; introducir la aguja con el bisel hacia arriba en un ángulo de 90°; aspirar antes de inyectar; inyectar de forma lenta y constante; retirar y presionar con gasa sin masajear."},{h:"Registro y seguimiento",p:"Anotar fármaco, dosis, sitio, hora y lote si corresponde; observar reacciones locales o sistémicas."}]},{id:"manual-sonda-nasogastrica",type:"manual",code:"Procedimientos de soporte",title:"Colocación de sonda nasogástrica",tags:["sonda","nasogastrica","sondeo","alimentacion"],meta:[["Tipo","Procedimiento invasivo"],["Indicaciones","Alimentación enteral, lavado gástrico, descompresión, administración de fármacos"]],sections:[{h:"Preparación",p:"Explicar el procedimiento; medir la longitud aproximada (de la nariz al lóbulo de la oreja y al apéndice xifoides); lubricar el extremo proximal."},{h:"Ejecución",p:"Introducir la sonda por la fosa nasal cuando el paciente traga; verificar la posición (aspirar contenido gástrico, auscultar burbuja de aire con jeringa al inyectar aire, o pH del aspirado); fijar con esparadrapo a la mejilla."},{h:"Cuidados posteriores",p:"Elevar la cabecera 30-45° durante la alimentación; comprobar la salida del extremo distal antes de cada administración; vigilar aspiración y permeabilidad; registrar balances."}]},{id:"manual-curacion-heridas",type:"manual",code:"Cuidados de la piel",title:"Curación de heridas",tags:["curacion","herida","asepsia","povidona","vendaje"],meta:[["Tipo","Procedimiento de bioseguridad"],["Principio","Siempre limpiar de la zona más limpia a la más sucia"]],sections:[{h:"Preparación",p:"Lavado de manos y uso de guantes estériles; explicar al paciente; preparar campos y material según el tipo de herida (limpia, contaminada o infectada)."},{h:"Ejecución",p:"Retirar el apósito anterior con guantes; lavar con solución fisiológica abundante; limpiar desde el centro hacia la periferia; aplicar antiséptico solo en heridas contaminadas; cubrir con apósito estéril; retirar guantes e higienizar manos."},{h:"Registro y seguimiento",p:"Describir las características de la herida (color, secreción, olor, dimensión); frecuencia de curación según indicación; vigilar signos de infección."}]}],Gf={nanda:"NANDA · Diagnóstico",nic:"NIC · Intervención",noc:"NOC · Resultado",vademecum:"Fármaco",manual:"Procedimiento"};function Pa(n){return Gf[n]||n}const Ki="NTS N° 246-MINSA/DGIESP-2026",qf=[{id:"manual-esquema-inmunizaciones-2026",type:"manual",code:"Inmunizaciones · Norma vigente",title:"Esquema Nacional de Inmunizaciones 2026: qué cambió",tags:["vacunas","vacunación","inmunizaciones","esquema","minsa","nts 246","hexavalente","calendario","norma"],meta:[["Norma vigente",Ki],["Aprobada por","RM N° 561-2026/MINSA (13 de junio de 2026)"],["Reemplaza a","NTS N° 196-MINSA/DGIESP-2022 y sus modificatorias"]],sections:[{h:"Qué cambió",p:"La NTS 246-2026 establece el nuevo Esquema Nacional de Inmunizaciones, de aplicación obligatoria a lo largo de todo el curso de vida. Reemplaza el esquema de 2022 y deja sin efecto las RM 884-2022, 099-2023, 218-2024, 474-2025, 709-2025 y 403-2026."},{h:"Vacuna hexavalente",p:"Se incorpora la hexavalente (DPT-HvB-Hib-IPV): reemplaza a la pentavalente más la IPV. Su aplicación está supeditada al agotamiento de los stocks de pentavalente e IPV en el almacén nacional, regional y local. Mientras tanto se usa pentavalente + IPV."},{h:"Otras vacunas descritas en la norma",p:"Neumococo conjugado PCV20, VPH nonavalente, anticuerpo monoclonal contra el virus respiratorio sincitial (VRS) en el recién nacido, y vacuna VRS en gestantes de 32 a 36 semanas."},{h:"Cómo usar estas fichas",p:"El esquema está dividido por etapa de vida: gestantes y niñez, adolescentes y adultos, y personal de salud. Antes de vacunar verifica siempre el carné y confirma el esquema vigente del establecimiento."},{h:"Base legal",p:"Ley N° 28010, Ley General de Vacunas: la vacunación es obligatoria para la salud pública nacional y el MINSA establece el calendario y vigila su cumplimiento."}]},{id:"manual-esquema-gestante-nino",type:"manual",code:"Inmunizaciones · Gestantes y niñez (0 a 11 años)",title:"Esquema de vacunación: gestantes, recién nacido y niñez",tags:["vacunas","esquema","gestante","embarazo","recién nacido","niño","bcg","hvb","penta","hexavalente","ipv","rotavirus","neumococo","spr","influenza","varicela","dpt","apo","vph","tdap"],meta:[["Fuente",`${Ki}, sección 6.2.1 y 6.2.2`],["Aviso","Referencia de estudio; verifica con el carné y la norma"]],sections:[{h:"Gestante",p:"Tdap: 1 dosis en cada gestación, de las 20 a las 36 semanas. VRS: 1 dosis en cada gestación, de las 32 a las 36 semanas. Influenza adulta: 1 dosis anual, en cualquier edad gestacional. Hepatitis B (si no está vacunada o tiene esquema incompleto): 1.ª dosis al contacto, 2.ª al mes y 3.ª al mes de la segunda; se completa aun después del parto."},{h:"Gestante sin esquema primario de dT",p:"1 dosis de Tdap y 2 de dT, según la edad gestacional en que inicie: 1.ª dosis (Tdap) desde las 20 semanas, 2.ª a los 2 meses de la primera y 3.ª a los 4 meses de la segunda. Con vacunación incompleta se prioriza Tdap entre las 20 y 36 semanas. Intervalo mínimo: 4 semanas. Una vez iniciado, se completa aun después del parto."},{h:"Recién nacido",p:"BCG: dosis única. Hepatitis B (HvB): dosis única. Anticuerpo monoclonal contra VRS: dosis única en la etapa neonatal."},{h:"2 meses",p:"1.ª dosis de: pentavalente (o hexavalente), antipolio inactivada IPV, rotavirus y neumococo."},{h:"4 meses",p:"2.ª dosis de: pentavalente (o hexavalente), IPV, rotavirus y neumococo."},{h:"6 meses",p:"3.ª dosis de pentavalente (o hexavalente) y de IPV. Influenza pediátrica, 1.ª dosis."},{h:"1 a 6 meses",p:"Anticuerpo monoclonal contra VRS, dosis única, si no lo recibió en la etapa neonatal o se considera de alto riesgo."},{h:"7 meses",p:"Influenza pediátrica, 2.ª dosis."},{h:"12 meses",p:"SPR (sarampión, paperas, rubéola), 1.ª dosis. Neumococo, 3.ª dosis. Varicela, 1.ª dosis. Influenza pediátrica, dosis única."},{h:"15 meses",p:"Antiamarílica (AMA), dosis única. Hepatitis A, dosis única."},{h:"18 meses",p:"1.er refuerzo de DPT con IPV (o hexavalente). SPR, 2.ª dosis."},{h:"2 y 3 años",p:"2 años: influenza pediátrica, dosis única; varicela, 2.ª dosis (se incorporará progresivamente). 3 años: influenza adulto, dosis única."},{h:"4 años",p:"Influenza adulto, dosis única. DPT, 2.º refuerzo. Antipolio oral (APO), 2.º refuerzo."},{h:"5 a 11 años",p:"SR/SPR, dosis única según cumplimiento del esquema primario (sin dosis o esquema incompleto) en zonas de brote. De 9 a 11 años: VPH, dosis única."},{h:"Notas de la norma",p:"La hexavalente se aplica al agotarse los stocks de pentavalente e IPV. Considerar la IPV cuando el niño recibe pentavalente. La segunda dosis de varicela se incorpora de forma progresiva."}]},{id:"manual-esquema-adolescente-adulto",type:"manual",code:"Inmunizaciones · Adolescentes, adultos y adulto mayor",title:"Esquema de vacunación: adolescentes, adultos y adulto mayor",tags:["vacunas","esquema","adolescente","adulto","adulto mayor","dt","tdap","hepatitis b","amarilica","spr","influenza","neumococo","vph"],meta:[["Fuente",`${Ki}, sección 6.2.3 a 6.2.6`],["Aviso","Referencia de estudio; verifica con el carné y la norma"]],sections:[{h:"12 a 17 años",p:"Influenza adulto: dosis única cada año. dT adulto: 3 dosis según esquema primario. HvB: 3 dosis según esquema primario. AMA: dosis única según esquema primario. SR/SPR: dosis única según cumplimiento del esquema primario, en zonas de brote. VPH: dosis única según esquema primario. De 14 a 17 años, Tdap: dosis única en zonas de brote de tos ferina y en gestantes."},{h:"18 a 29 años (joven)",p:"A los 18 años, VPH: dosis única según esquema primario. De 18 a 29 años: influenza adulto cada año; dT adulto 3 dosis; HvB 3 dosis; AMA dosis única; Tdap dosis única (zonas de brote de tos ferina y gestantes); SR/SPR dosis única en zonas de brote."},{h:"30 a 59 años (adulto)",p:"Influenza adulto: dosis única cada año. dT adulto: 3 dosis. HvB: 3 dosis. AMA: dosis única. Tdap: dosis única (zonas de brote de tos ferina y gestantes). SR/SPR: dosis única según cumplimiento del esquema primario, en zonas de brote."},{h:"60 años a más",p:"Influenza adulto: dosis única cada año. Neumococo: dosis única."}]},{id:"manual-esquema-personal-salud",type:"manual",code:"Inmunizaciones · Personal y estudiantes de salud",title:"Esquema de vacunación para personal de salud y estudiantes",tags:["vacunas","personal de salud","estudiantes","enfermería","hepatitis b","influenza","dt","tdap","amarilica","neumococo","sr","spr","bioseguridad"],meta:[["Fuente",`${Ki}, sección 6.3.4`],["Aplica a","Personal asistencial y administrativo, y estudiantes de ciencias de la salud"]],sections:[{h:"Población objetivo",p:"Personal asistencial, administrativo y estudiantes de ciencias de la salud, priorizando áreas asistenciales de emergencia, unidad de cuidados críticos y centro quirúrgico."},{h:"Hepatitis B",p:"3 dosis según esquema primario: 1.ª al contacto con el establecimiento, 2.ª al mes de la primera y 3.ª al sexto mes de la primera."},{h:"dT",p:"3 dosis según esquema primario: 1.ª al primer contacto, 2.ª a los 2 meses de la primera y 3.ª al sexto mes de la primera."},{h:"Otras vacunas",p:"Influenza: una dosis anual. Antiamarílica: dosis única al contacto con el establecimiento, según esquema primario. Neumococo: dosis única. Tdap: una dosis en zonas con brotes de tos ferina (aplicación en unidades críticas desde 2027). SR/SPR: una dosis según el riesgo epidemiológico definido en el país."},{h:"Nota de la norma",p:"Todo personal de una institución de salud cumple este esquema siempre que no haya recibido su esquema primario. También se aplican otras vacunas según las apruebe la Autoridad Nacional de Salud."}]},{id:"manual-vacunacion-segura-esavi",type:"manual",code:"Inmunizaciones · Vacunación segura",title:"Vacunación segura: ESAVI y errores programáticos",tags:["esavi","vacunación segura","errores","anafilaxia","notificación","reacción adversa","vacunas"],meta:[["Fuente",`${Ki}, anexos 9, 13, 14 y 15`],["ESAVI","Evento supuestamente atribuido a la vacunación o inmunización"]],sections:[{h:"Cuándo notificar un ESAVI",p:'Notifica aunque no tengas certeza de que la vacuna lo causó: la sospecha es razón suficiente. Los ESAVI graves se notifican dentro de las 24 horas de conocido el caso, y los leves o moderados en un plazo no mayor de 72 horas. Se usa un formato por paciente y, si falta un dato, se escribe "Desconocido".'},{h:"ESAVI grave",p:"Es todo evento que resulta en muerte, amenaza la vida, requiere hospitalización o la prolonga, produce discapacidad significativa o permanente, aborto o anomalía congénita."},{h:"Errores operativos y su consecuencia",p:"Inyección no estéril (reutilizar jeringa o aguja, vacuna o diluyente contaminado): absceso, sepsis, infección transmitida por sangre. Error de reconstitución (diluyente incorrecto, reemplazo por un fármaco): absceso local, efecto adverso del fármaco, vacuna ineficaz. Lugar equivocado (BCG subcutánea, DPT/DT/TT muy superficial, inyección en glúteo): reacción o absceso local, daño al nervio ciático. Transporte o almacenamiento incorrecto: reacción local por vacuna congelada, vacuna ineficaz. Omisión de contraindicaciones: reacción grave previsible."},{h:"En el vacunatorio",p:"Debe haber un kit de emergencia para anafilaxia (adrenalina con jeringa), termo porta vacunas con paquetes fríos y data logger, y cajas de bioseguridad para descartar jeringas y agujas. La vacunación está a cargo del profesional de enfermería y, en casos excepcionales, del técnico de enfermería capacitado."}]},{id:"manual-pae",type:"manual",code:"Proceso de Atención de Enfermería (PAE)",title:"PAE: las 5 etapas del Proceso de Atención de Enfermería",tags:["pae","proceso de atención de enfermería","valoración","diagnóstico","planificación","ejecución","evaluación","nanda","nic","noc","plan de cuidados","patrones funcionales","gordon"],meta:[["Etapas","Valoración · Diagnóstico · Planificación · Ejecución · Evaluación"],["Lenguaje estandarizado","NANDA (diagnóstico) · NOC (resultados) · NIC (intervenciones)"]],sections:[{h:"Qué es",p:"Método sistemático y organizado para brindar cuidados individualizados, centrado en la respuesta de la persona a sus problemas de salud. Es cíclico: la evaluación puede llevar a una nueva valoración y a ajustar el plan."},{h:"1. Valoración",p:"Recolectar y organizar datos subjetivos (lo que refiere el paciente) y objetivos (examen físico, signos vitales, laboratorio) de varias fuentes: paciente, familia, historia clínica. Se organiza con un marco como los patrones funcionales de Marjory Gordon o los dominios de NANDA."},{h:"2. Diagnóstico",p:"Analizar los datos e identificar las respuestas humanas con un diagnóstico NANDA. Formato PES para diagnósticos reales: Problema (etiqueta NANDA), relacionado con (Etiología) y manifestado por (Signos y síntomas). Los diagnósticos de riesgo no llevan signos y síntomas: se enuncian con los factores de riesgo."},{h:"3. Planificación",p:"Priorizar los diagnósticos, fijar resultados esperados con NOC (con indicadores y escala de medición, por ejemplo de 1 a 5) y elegir las intervenciones y actividades de enfermería con NIC."},{h:"4. Ejecución",p:"Realizar las intervenciones planificadas, registrar lo realizado y la respuesta del paciente, y seguir valorando durante la atención."},{h:"5. Evaluación",p:"Comparar el estado actual con los resultados esperados (puntaje NOC inicial frente al actual). Si se logró, se resuelve el diagnóstico; si no, se revisa la valoración, el diagnóstico o las intervenciones y se ajusta el plan."},{h:"Ejemplo guiado en la biblioteca",p:"Riesgo de infección (NANDA 00004), con la intervención Control de infecciones (NIC 6540) y el resultado Severidad de la infección (NOC 0703). Búscalos en Mi biblioteca para armar el plan completo; es un ejemplo orientativo, ajusta siempre al caso real."}]},{id:"manual-normas-minsa",type:"manual",code:"Normativa · MINSA",title:"Normas del MINSA de consulta frecuente",tags:["normas","minsa","nts","normativa","resolución ministerial","petitorio","método canguro","ley","inmunizaciones"],meta:[["Fuente oficial","gob.pe/minsa · Normas y documentos legales"],["Aviso","Verifica la vigencia antes de aplicarlas"]],sections:[{h:"Inmunizaciones",p:`${Ki}, Esquema Nacional de Inmunizaciones (RM 561-2026/MINSA, 13 de junio de 2026). Reemplaza a la NTS 196-2022. Ley N° 28010, Ley General de Vacunas.`},{h:"Medicamentos esenciales",p:"RM N° 633-2023/MINSA, que aprueba el Petitorio Nacional Único de Medicamentos Esenciales para el Sector Salud. Revisa si existe una versión más reciente."},{h:"Atención neonatal",p:"Norma Técnica de Salud para la Atención Integral de Salud Neonatal. Directiva Sanitaria N° 108-MINSA/2020/DGIESP, Método Canguro (RM 440-2020/MINSA)."},{h:"Cómo usar esta ficha",p:"Es una guía de ubicación, no reemplaza el texto oficial. Las normas se actualizan; confirma siempre en la sede digital del MINSA."}]}];function La(){return[...$f,...qf,...jl()]}function ic(n){return La().find(e=>e.id===n)||null}function th(n){const e=[n.title,n.code];return Array.isArray(n.tags)&&e.push(...n.tags),Array.isArray(n.meta)&&e.push(...n.meta.map(t=>t.join(" "))),Array.isArray(n.sections)&&n.sections.forEach(t=>e.push(t.h,t.p)),e.join(" ").toLowerCase()}function nh(n,e="all"){const t=(n||"").trim().toLowerCase(),i=e==="all"?La():La().filter(a=>a.type===e);return t?i.filter(a=>th(a).includes(t)):i}function Wf(n,e){const t=(e||"").trim().toLowerCase();return!t||th(n).includes(t)}const Xf=["auto","light","dark"],kt={petrol:{nombre:"Petrol",accent:"#12615F",accent2:"#E3A93B"},azul:{nombre:"Azul clínico",accent:"#3D5A99",accent2:"#E3A93B"},vino:{nombre:"Vino",accent:"#A64A5A",accent2:"#E3A93B"},verde:{nombre:"Verde hospital",accent:"#3E7D5A",accent2:"#E3A93B"},ambar:{nombre:"Ámbar",accent:"#B07818",accent2:"#7C4D3A"},grafito:{nombre:"Grafito",accent:"#4C5B65",accent2:"#C98A2B"},morado:{nombre:"Morado",accent:"#6D45A5",accent2:"#D8B4FE"}};function jf(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function Yf(n){return n==="dark"?"dark":n==="light"?"light":jf()?"dark":"light"}function ih(n){let e=String(n||"").replace("#","");e.length===3&&(e=e.split("").map(i=>i+i).join(""));const t=parseInt(e,16);return Number.isNaN(t)?{r:18,g:97,b:95}:{r:t>>16&255,g:t>>8&255,b:t&255}}function ah(n,e,t){const i=a=>Math.max(0,Math.min(255,Math.round(a))).toString(16).padStart(2,"0");return`#${i(n)}${i(e)}${i(t)}`}function Zf(n,e){const{r:t,g:i,b:a}=ih(n);return ah(t*(1-e),i*(1-e),a*(1-e))}function Kf(n,e){const{r:t,g:i,b:a}=ih(n);return ah(t+(255-t)*e,i+(255-i)*e,a+(255-a)*e)}function sh(){const n=Nn(),e=kt[n.accentPreset]?n.accentPreset:null,t=(e?kt[e].accent:null)||n.accent||kt.petrol.accent,i=(e?kt[e].accent2:null)||n.accent2||kt.petrol.accent2;return{preset:e||(n.accent?"custom":null),accent:t,accent2:i}}function rh(n,e){const t=document.documentElement;if(!n){["--petrol","--petrol-deep","--teal-text","--amber"].forEach(i=>t.style.removeProperty(i));return}t.style.setProperty("--petrol",n),t.style.setProperty("--petrol-deep",Zf(n,.62)),t.style.setProperty("--teal-text",Kf(n,.22)),e?t.style.setProperty("--amber",e):t.style.removeProperty("--amber")}function Wc({preset:n,accent:e,accent2:t}){$i({...Nn(),accentPreset:n,accent:e,accent2:t}),xi()}function Jf(){const{accentPreset:n,accent:e,accent2:t,...i}=Nn();$i(i),xi()}const Qf={sans:'"IBM Plex Sans", "Segoe UI", sans-serif',serif:'Georgia, "Times New Roman", serif',mono:'"IBM Plex Mono", "SFMono-Regular", monospace'};function xi(){const n=Nn(),e=Yf(n.theme),t=n.langApp||n.lang||"es";document.documentElement.dataset.theme=e,document.documentElement.dataset.themePreference=n.theme,document.documentElement.lang=t==="en"?"en":"es";const i=Math.max(90,Math.min(125,Number(n.fontScale)||100));document.documentElement.style.fontSize=`${i}%`;const a=Qf[n.fontFamily];a?document.documentElement.style.setProperty("--font-body",a):document.documentElement.style.removeProperty("--font-body"),document.title=t==="en"?"NurseCore — Nursing management system":"NurseCore — Sistema de gestión para enfermería";const s=sh();return rh(s.accent,s.accent2),n}function em(n){Xf.includes(n)||(n="auto"),$i({...Nn(),theme:n}),xi()}function tm(n,e,t=700){const i=Math.round(e)!==e,a=0,s=performance.now(),r=o=>{const l=Math.min(1,(o-s)/t),c=1-Math.pow(1-l,3),d=a+(e-a)*c;n.textContent=i?d.toFixed(1):String(Math.round(d)),l<1&&requestAnimationFrame(r)};requestAnimationFrame(r)}function nm(n){n.querySelectorAll("[data-count]").forEach(e=>{tm(e,Number(e.dataset.count)||0)})}const im=[".lib-grid .lib-card",".mod-grid .mod-card",".mod-grid .ficha",".stu-kpis .stu-kpi",".dash-stats .stat",".dash-grid .dash-card",".mood-hist li",".stu-week-day",".flip",".tecnica",".enferteca"].join(", ");function am(n){n.querySelectorAll(im).forEach((e,t)=>{e.style.setProperty("--i",String(Math.min(t,24)))})}const sm="NurseCore";function rm(n={}){const{animate:e=!0,showWordmark:t=!0,className:i="",title:a=sm}=n,s=["nc-logo__svg",e?"is-playing":"",i].filter(Boolean).join(" "),r=t?'<text class="nc-logo__word" x="254" y="124">NurseCore</text>':"";return`
<svg class="${s}" viewBox="${t?"0 0 640 190":"70 20 178 168"}" role="img" aria-label="${lh(a)}" xmlns="http://www.w3.org/2000/svg">
  <circle class="nc-logo__disc" cx="159" cy="104" r="69"/>
  <circle class="nc-logo__ring" cx="159" cy="104" r="69"/>
  <g class="nc-logo__cross">
    <rect class="nc-logo__bar nc-logo__bar--v" x="149" y="66" width="20" height="80" rx="6"/>
    <rect class="nc-logo__bar nc-logo__bar--h" x="119" y="94" width="80" height="20" rx="6"/>
  </g>
  ${r}
</svg>`.trim()}function Nr(n={}){const{animate:e=!0,showWordmark:t=!0,showReplay:i=!1,replayLabel:a="Repetir animación",className:s="",size:r=""}=n,o=r?`nc-logo--${r}`:"",l=i?`
      <button type="button" class="nc-logo__replay" data-nc-logo-replay aria-label="${lh(a)}">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7"/>
          <path d="M3 4v5h5"/>
        </svg>
        <span>${oh(a)}</span>
      </button>`:"";return`
<div class="nc-logo ${o} ${s}" data-nc-logo>
  ${rm({animate:e,showWordmark:t})}
  ${l}
</div>`.trim()}function om(n){n&&(n.classList.remove("is-playing"),n.getBoundingClientRect(),n.classList.add("is-playing"))}function ac(n=document){(n&&n.querySelectorAll?n:document).querySelectorAll("[data-nc-logo-replay]").forEach(t=>{t.dataset.ncLogoBound!=="1"&&(t.dataset.ncLogoBound="1",t.addEventListener("click",()=>{const i=t.closest("[data-nc-logo]"),a=i?i.querySelector(".nc-logo__svg"):null;om(a)}))})}function oh(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function lh(n){return oh(n).replace(/`/g,"&#96;")}const it={mode:"login",profile:"profesional",forgotOpen:!1,draft:{nombre:"",email:"",institucion:"",codigoColegio:"",password:"",confirmPassword:""}};let fi=null;const lm="Crea tu cuenta para acceder a herramientas clínicas, biblioteca y seguimiento según tu perfil.";function Ea(){return it.profile==="estudiante"}function qn(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cm(){return`
    <div class="auth__head">
      <p class="auth__eyebrow">Bienvenida</p>
      <h2 class="auth__title">¡Hola de nuevo!</h2>
      <p class="auth__subtitle">Accede a NurseCore</p>
    </div>

    <form id="auth-form" class="auth__form" novalidate>
      <div class="field">
        <label for="f-email">Correo electrónico o usuario</label>
        <input id="f-email" name="email" type="email" placeholder="tu@correo.com" autocomplete="username" value="${qn(it.draft.email)}" />
      </div>

      <div class="field">
        <label for="f-password">Contraseña</label>
        <div class="auth__password-wrap">
          <input id="f-password" name="password" type="password" placeholder="********" autocomplete="current-password" value="${qn(it.draft.password)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
        <div class="auth__forgot-row">
          <button type="button" class="auth__link" data-action="forgot">¿Olvidaste tu contraseña?</button>
        </div>
      </div>

      ${it.forgotOpen?`
        <div class="auth__help" role="status">
          <strong>Recuperación de contraseña</strong>
          <p>Esta función estará disponible próximamente. Si usas una cuenta de demostración, la contraseña es <code>1234</code>.</p>
        </div>
      `:""}

      <p class="auth__error" data-err hidden></p>

      <button type="submit" class="btn btn--primary btn--block auth__submit">Iniciar sesión</button>
    </form>

    <div class="auth__switch">
      <p>¿Aún no tienes una cuenta?</p>
      <button type="button" class="btn btn--ghost btn--block" data-action="go-register">Registrarse</button>
    </div>

    <div class="auth__demo">
      <p>Cuentas de demostración</p>
      <code>estudiante@nursecore.pe</code> / <code>1234</code><br />
      <code>profesional@nursecore.pe</code> / <code>1234</code>
    </div>
  `}function dm(){const n=Ea();return`
    <div class="auth__head">
      <p class="auth__eyebrow">Registro</p>
      <h2 class="auth__title">Crea tu cuenta</h2>
      <p class="auth__subtitle">Empieza a usar NurseCore</p>
    </div>

    <div class="auth__note">
      <p>${qn(lm)}</p>
    </div>

    <form id="auth-form" class="auth__form" novalidate>
      <div class="field">
        <label>Perfil</label>
        <div class="auth__profile-switch" role="radiogroup" aria-label="Perfil">
          <label class="auth__profile-option">
            <input type="radio" name="perfil" value="profesional" ${n?"":"checked"} />
            <span>Profesional</span>
          </label>
          <label class="auth__profile-option">
            <input type="radio" name="perfil" value="estudiante" ${n?"checked":""} />
            <span>Estudiante</span>
          </label>
        </div>
      </div>

      <div class="field">
        <label for="f-nombre">Nombre completo</label>
        <input id="f-nombre" name="nombre" type="text" placeholder="Ej. María López" autocomplete="name" value="${qn(it.draft.nombre)}" />
      </div>

      <div class="field">
        <label for="f-email">${n?"Correo institucional":"Correo electrónico"}</label>
        <input id="f-email" name="email" type="email" placeholder="${n?"tu@institucion.edu.pe":"tu@correo.com"}" autocomplete="email" value="${qn(it.draft.email)}" />
      </div>

      <div class="field" data-student-only ${n?"":"hidden"}>
        <label for="f-institucion">Institución</label>
        <input id="f-institucion" name="institucion" type="text" placeholder="Ej. Universidad Nacional de Enfermería" autocomplete="organization" value="${qn(it.draft.institucion)}" />
      </div>

      <div class="field" data-profesional-only ${n?"hidden":""}>
        <label for="f-colegio">Código de Colegio</label>
        <input id="f-colegio" name="codigoColegio" type="text" placeholder="Ej. CEP 12345" autocomplete="off" value="${qn(it.draft.codigoColegio)}" />
        <p class="field__hint">Este código nos ayuda a verificar que eres un profesional activo.</p>
      </div>

      <div class="field">
        <label for="f-password">Contraseña</label>
        <div class="auth__password-wrap">
          <input id="f-password" name="password" type="password" placeholder="Mínimo 4 caracteres" autocomplete="new-password" value="${qn(it.draft.password)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
      </div>

      <div class="field">
        <label for="f-password2">${n?"Vuelve a ingresar tu contraseña":"Vuelve a ingresar contraseña"}</label>
        <div class="auth__password-wrap">
          <input id="f-password2" name="password2" type="password" placeholder="Repite tu contraseña" autocomplete="new-password" value="${qn(it.draft.confirmPassword)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password2" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
      </div>

      <p class="auth__error" data-err hidden></p>

      <button type="submit" class="btn btn--primary btn--block auth__submit">Crear y entrar</button>
    </form>

    <div class="auth__switch">
      <p>¿Ya tienes una cuenta?</p>
      <button type="button" class="btn btn--ghost btn--block" data-action="go-login">Inicia sesión</button>
    </div>
  `}function um(){return`
    <div class="auth">
      <div class="auth__card">
        <div class="auth__brand auth__brand--logo">
          ${Nr({animate:!0,showWordmark:!0,size:"md",showReplay:!1})}
        </div>

        ${it.mode==="login"?cm():dm()}
      </div>
    </div>
  `}function ch(n){const e=new FormData(n);return{nombre:String(e.get("nombre")||"").trim(),email:String(e.get("email")||"").trim(),institucion:String(e.get("institucion")||"").trim(),codigoColegio:String(e.get("codigoColegio")||"").trim(),password:String(e.get("password")||""),confirmPassword:String(e.get("password2")||""),perfil:String(e.get("perfil")||it.profile)}}function qa(n){if(!n)return;const e=ch(n);e.email,it.draft.email=e.email,it.draft.nombre=e.nombre,it.draft.institucion=e.institucion,it.draft.codigoColegio=e.codigoColegio,it.draft.password=e.password,it.draft.confirmPassword=e.confirmPassword,(e.perfil==="estudiante"||e.perfil==="profesional")&&(it.profile=e.perfil)}function Xc(n,e){const t=n.querySelector("[data-err]");t&&(t.textContent=e,t.hidden=!e)}function hm(n){return n.email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)?n.password?null:"Escribe tu contraseña.":"Escribe un correo electrónico válido.":"Escribe tu correo electrónico o usuario."}function pm(n){return n.nombre.trim()?n.email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)?Ea()&&!n.institucion.trim()?"Indica tu institución.":!Ea()&&!n.codigoColegio.trim()?"Ingresa tu código de colegio.":n.password?n.password.length<4?"La contraseña debe tener al menos 4 caracteres.":n.confirmPassword?n.password!==n.confirmPassword?"Las contraseñas no coinciden.":null:"Vuelve a ingresar tu contraseña.":"Escribe una contraseña.":"El correo no tiene un formato válido.":Ea()?"Escribe tu correo institucional.":"Escribe tu correo electrónico.":"Escribe tu nombre completo."}function Ds(){dh(fi)}function dh(n){fi=n,n.innerHTML=um(),ac(n);const e=n.querySelector("#auth-form");e&&(n.querySelectorAll('[data-action="go-register"]').forEach(t=>{t.addEventListener("click",()=>{qa(e),it.mode="register",it.forgotOpen=!1,Ds()})}),n.querySelectorAll('[data-action="go-login"]').forEach(t=>{t.addEventListener("click",()=>{qa(e),it.mode="login",Ds()})}),n.querySelectorAll('[data-action="forgot"]').forEach(t=>{t.addEventListener("click",()=>{qa(e),it.forgotOpen=!it.forgotOpen,Ds();const i=fi==null?void 0:fi.querySelector("#f-email");i&&i.focus()})}),n.querySelectorAll("[data-toggle-pass]").forEach(t=>{t.addEventListener("click",()=>{const i=t.getAttribute("data-toggle-pass"),a=i?n.querySelector("#"+CSS.escape(i)):null;if(!a)return;const s=a.type==="password";a.type=s?"text":"password",t.setAttribute("aria-pressed",s?"true":"false"),t.setAttribute("aria-label",s?"Ocultar contraseña":"Mostrar contraseña"),t.innerHTML=s?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 1 12 1 12s3.5 7.2 10 7.2c1.8 0 3.4-.5 4.8-1.1"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>'})}),e.querySelectorAll('input[name="perfil"]').forEach(t=>{t.addEventListener("change",()=>{qa(e),it.profile=t.value==="estudiante"?"estudiante":"profesional",Ds();const i=fi==null?void 0:fi.querySelector("#f-email");i&&i.focus()})}),e.addEventListener("submit",async t=>{t.preventDefault(),qa(e);const i=ch(e),a=it.mode==="login"?hm(i):pm(i);if(a){Xc(e,a);return}const s=e.querySelector('button[type="submit"]'),r=s.textContent;s.disabled=!0,s.textContent=it.mode==="login"?"Entrando…":"Creando cuenta…";let o;if(it.mode==="login")o=await Bf(i.email,i.password);else if(o=await zf({nombre:i.nombre,email:i.email,password:i.password,rol:it.profile}),o.ok)try{const l={...hn()};Ea()&&i.institucion&&(l.universidad=i.institucion),!Ea()&&i.codigoColegio&&(l.codigoColegio=i.codigoColegio),Yl(l)}catch{}if(s.disabled=!1,s.textContent=r,!o.ok){Xc(e,o.error||"No se pudo completar la acción.");return}se(it.mode==="login"?`Hola, ${o.user.nombre}!`:`Cuenta creada. Bienvenido, ${o.user.nombre}!`,"ok"),it.draft.password="",it.draft.confirmPassword="",it.draft.codigoColegio="",bs("/inicio")}))}const fm=Object.freeze(Object.defineProperty({__proto__:null,render:dh},Symbol.toStringTag,{value:"Module"})),jc=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"],$o=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];function br(n){return String(n).padStart(2,"0")}function Ji(){const n=new Date;return`${n.getFullYear()}-${br(n.getMonth()+1)}-${br(n.getDate())}`}function Yc(n){return`${n.getFullYear()}-${br(n.getMonth()+1)}-${br(n.getDate())}`}function Xr(n){const[e,t,i]=String(n||"").split("-").map(Number);return!e||!t||!i?n||"":`${i} de ${$o[t-1]} de ${e}`}function uh(n){if(!n)return"Todo el día";const[e,t]=n.split(":"),i=Number(e),a=i>=12?"PM":"AM";return`${i%12===0?12:i%12}:${t} ${a}`}function tn(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Mn(n){const e=String(n||"").toLowerCase();return e==="alta"||e==="high"?"alta":e==="baja"||e==="low"?"baja":"media"}function hh(n){const e=Mn(n);return e==="alta"?"Prioritaria":e==="baja"?"Baja":"Secundaria"}function Zc(n){const e=Mn(n.prioridad);return`
    <li class="stu-event stu-event--${e}" data-open-event="${tn(n.id)}">
      <span class="stu-event__time">${uh(n.hora)}</span>
      <div class="stu-event__body">
        <strong>${tn(n.titulo)}</strong>
        <span>${tn(n.tipo||"Evento")}${n.lugar?` · ${tn(n.lugar)}`:""}</span>
      </div>
      <span class="stu-event__prio stu-event__prio--${e}">${hh(e)}</span>
      <button type="button" class="stu-event__del" data-del-event="${tn(n.id)}" aria-label="Eliminar">×</button>
    </li>`}function mm({title:n="Mi Agenda Académica",addLabel:e="+ Agregar evento"}={}){return`
    <div class="stu-panel stu-agenda" data-academic-agenda>
      <div class="stu-panel__head">
        <h2 class="h2-inline">${tn(n)}</h2>
        <div class="stu-agenda__toolbar">
          <div class="stu-seg" data-agenda-view>
            <button type="button" class="stu-seg__btn is-active" data-view="mes">Mes</button>
            <button type="button" class="stu-seg__btn" data-view="semana">Semana</button>
            <button type="button" class="stu-seg__btn" data-view="hoy">Hoy</button>
          </div>
          <button type="button" class="btn btn--warm btn--sm" data-add-event>${tn(e)}</button>
        </div>
      </div>
      <div class="stu-agenda__body" data-agenda-body></div>
    </div>

    <div class="modal-overlay" data-agenda-modal hidden>
      <div class="modal">
        <div class="modal__head">
          <h2>Nuevo evento</h2>
          <button type="button" class="modal__close" data-close-modal aria-label="Cerrar">×</button>
        </div>
        <form id="agenda-event-form" class="modal__body" novalidate>
          <div class="field">
            <label for="ag-event-titulo">Título del evento *</label>
            <input id="ag-event-titulo" name="titulo" type="text" placeholder="Ej. Clase de farmacología" required />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="ag-event-fecha">Fecha *</label>
              <input id="ag-event-fecha" name="fecha" type="date" required />
            </div>
            <div class="field">
              <label for="ag-event-hora">Hora</label>
              <input id="ag-event-hora" name="hora" type="time" />
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="ag-event-tipo">Tipo</label>
              <select id="ag-event-tipo" name="tipo">
                <option>Clase</option>
                <option>Práctica</option>
                <option>Examen</option>
                <option>Simulación</option>
                <option>Turno</option>
                <option>Reunión</option>
                <option>Personal</option>
                <option>Otro</option>
              </select>
            </div>
            <div class="field">
              <label for="ag-event-prioridad">Prioridad</label>
              <select id="ag-event-prioridad" name="prioridad">
                <option value="alta">Alta (prioritaria)</option>
                <option value="media" selected>Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="ag-event-lugar">Lugar <small>(opcional)</small></label>
            <input id="ag-event-lugar" name="lugar" type="text" placeholder="Hospital, aula, virtual..." />
          </div>
          <div class="field">
            <label for="ag-event-nota">Detalles <small>(opcional)</small></label>
            <textarea id="ag-event-nota" name="nota" rows="3" placeholder="Indicaciones, temas, materiales..."></textarea>
          </div>
          <p class="auth__error" data-agenda-err hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="agenda-event-form">Guardar evento</button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" data-agenda-detail hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 data-agenda-detail-title>Detalle del evento</h2>
          <button type="button" class="modal__close" data-close-detail aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" data-agenda-detail-body></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-close-detail>Cerrar</button>
          <button type="button" class="btn btn--danger-ghost" data-detail-delete>Eliminar</button>
        </div>
      </div>
    </div>
  `}function gm(n){var A;const e=n.querySelector("[data-agenda-body]"),t=n.querySelector("[data-agenda-modal]"),i=n.querySelector("#agenda-event-form"),a=n.querySelector("[data-agenda-detail]");if(!e||!t||!i)return;let s=Wn(),r="mes",o=Ji(),l=null;const c=w=>s.filter(m=>m.fecha===w).sort((m,x)=>{const P=Mn(m.prioridad)==="alta"?0:Mn(m.prioridad)==="media"?1:2,E=Mn(x.prioridad)==="alta"?0:Mn(x.prioridad)==="media"?1:2;return P-E||(m.hora||"").localeCompare(x.hora||"")});function d(w){const m=s.find(x=>x.id===w);!m||!a||(l=w,a.querySelector("[data-agenda-detail-title]").textContent=m.titulo||"Evento",a.querySelector("[data-agenda-detail-body]").innerHTML=`
      <dl class="stu-academic">
        <dt>Fecha</dt><dd>${tn(Xr(m.fecha))}</dd>
        <dt>Hora</dt><dd>${tn(uh(m.hora))}</dd>
        <dt>Tipo</dt><dd>${tn(m.tipo||"Evento")}</dd>
        <dt>Prioridad</dt><dd><span class="stu-event__prio stu-event__prio--${Mn(m.prioridad)}">${hh(m.prioridad)}</span></dd>
        <dt>Lugar</dt><dd>${m.lugar?tn(m.lugar):"—"}</dd>
        <dt>Detalles</dt><dd>${m.nota?tn(m.nota):"Sin detalles adicionales."}</dd>
      </dl>`,a.hidden=!1)}function h(){a&&(a.hidden=!0,l=null)}function u(w){w.querySelectorAll("[data-open-event]").forEach(m=>{m.addEventListener("click",x=>{x.target.closest("[data-del-event]")||d(m.getAttribute("data-open-event"))})}),w.querySelectorAll("[data-del-event]").forEach(m=>{m.addEventListener("click",x=>{x.stopPropagation(),Ho(m.dataset.delEvent),s=Wn(),se("Evento eliminado.","info"),R()})})}function p(w){const m=w.filter(E=>Mn(E.prioridad)==="alta"),x=w.filter(E=>Mn(E.prioridad)!=="alta");let P="";return m.length&&(P+=`<div class="agenda-group"><p class="agenda-group__label agenda-group__label--prio">Prioritarias</p><ul class="stu-event-list">${m.map(Zc).join("")}</ul></div>`),x.length&&(P+=`<details class="agenda-group agenda-group--secondary" ${m.length?"":"open"}>
        <summary class="agenda-group__label">Secundarias (${x.length})</summary>
        <ul class="stu-event-list">${x.map(Zc).join("")}</ul>
      </details>`),w.length||(P='<p class="stu-hint">Sin eventos para este día.</p>'),P}function v(w,m,x){return`
      <button type="button" class="stu-inline-link" data-back-agenda>← Volver al mes</button>
      ${p(w)}
      <div class="lib-form__actions"><button type="button" class="btn btn--primary btn--sm" data-add-selected-day="${tn(m)}">+ Agregar evento este día</button></div>
      <p class="stu-hint">${Xr(m)}</p>
    `}function S(){const w=new Date,x=(new Date(w.getFullYear(),w.getMonth(),1).getDay()+6)%7,P=new Date(w.getFullYear(),w.getMonth()+1,0).getDate(),E=[];for(let I=0;I<x;I++)E.push(null);for(let I=1;I<=P;I++)E.push(new Date(w.getFullYear(),w.getMonth(),I));let D=`<div class="calc-weekdays">${jc.map(I=>`<span>${I}</span>`).join("")}</div><div class="calc-grid">`;E.forEach(I=>{if(!I){D+='<div class="calc-day calc-day--empty"></div>';return}const V=Yc(I),U=c(V),q=U.some(z=>Mn(z.prioridad)==="alta");D+=`<div class="calc-day${V===Ji()?" calc-day--today":""}${q?" calc-day--prio":""}" data-day="${V}">
        <span class="calc-day__num">${I.getDate()}</span>
        ${U.length?`<span class="calc-day__dots">${"•".repeat(Math.min(U.length,3))}</span>`:""}
      </div>`}),D+="</div>",D+=`<p class="stu-hint">${$o[w.getMonth()]} de ${w.getFullYear()} · clic en un día para ver sus eventos.</p>`,e.innerHTML=D,e.querySelectorAll(".calc-day[data-day]").forEach(I=>{I.addEventListener("click",()=>{var U,q;const V=I.dataset.day;o=V,e.innerHTML=v(c(V),V),u(e),(U=e.querySelector("[data-back-agenda]"))==null||U.addEventListener("click",S),(q=e.querySelector("[data-add-selected-day]"))==null||q.addEventListener("click",()=>b(V))})})}function g(){const w=new Date,m=new Date(w);m.setDate(m.getDate()-(m.getDay()+6)%7),e.innerHTML="";for(let x=0;x<7;x++){const P=new Date(m);P.setDate(m.getDate()+x);const E=Yc(P),D=c(E),I=document.createElement("div");I.className="stu-week-day"+(E===Ji()?" is-today":""),I.innerHTML=`
        <div class="stu-week-day__head">
          <strong>${jc[x]}</strong>
          <span>${P.getDate()} ${$o[P.getMonth()]}</span>
        </div>
        ${p(D)}
      `,e.appendChild(I)}u(e)}function f(){const w=Ji(),m=c(w);e.innerHTML=`
      <h3 class="stu-today-title">Hoy, ${Xr(w)}</h3>
      ${p(m)}
      <p class="stu-hint">${m.length} ${m.length===1?"evento":"eventos"} en tu agenda.</p>
    `,u(e)}const C={mes:S,semana:g,hoy:f};function R(){s=Wn(),(C[r]||S)(),n.querySelectorAll("[data-agenda-view] .stu-seg__btn").forEach(w=>{w.classList.toggle("is-active",w.dataset.view===r)})}n.querySelectorAll("[data-agenda-view] .stu-seg__btn").forEach(w=>{w.addEventListener("click",()=>{r=w.dataset.view,R()})});const b=(w=o||Ji())=>{const m=i.querySelector("#ag-event-fecha"),x=i.querySelector("[data-agenda-err]");x&&(x.hidden=!0,x.textContent=""),m.value=w,t.hidden=!1},M=()=>{t.hidden=!0};n.querySelectorAll("[data-add-event]").forEach(w=>w.addEventListener("click",()=>b(o||Ji()))),t.querySelectorAll("[data-close-modal]").forEach(w=>w.addEventListener("click",M)),t.addEventListener("click",w=>{w.target===t&&M()}),a&&(a.querySelectorAll("[data-close-detail]").forEach(w=>w.addEventListener("click",h)),a.addEventListener("click",w=>{w.target===a&&h()}),(A=a.querySelector("[data-detail-delete]"))==null||A.addEventListener("click",()=>{l&&(Ho(l),s=Wn(),h(),se("Evento eliminado.","info"),R())})),i.addEventListener("submit",w=>{w.preventDefault();const m=new FormData(i),x=String(m.get("titulo")||"").trim(),P=String(m.get("fecha")||""),E=i.querySelector("[data-agenda-err]");if(!x||!P){E&&(E.textContent="Completa el título y la fecha del evento.",E.hidden=!1);return}Gu({titulo:x,fecha:P,hora:String(m.get("hora")||""),tipo:String(m.get("tipo")||"Clase"),prioridad:String(m.get("prioridad")||"media"),lugar:String(m.get("lugar")||"").trim(),nota:String(m.get("nota")||"").trim()}),s=Wn(),o=P,M(),i.reset(),se("Evento agregado a tu agenda.","ok"),R()}),R()}function vm(n){const e=At();if(!e)return;const t=an(),i=xs(),a=La(),s=Gp().map(ic).filter(Boolean).slice(0,5),r=jt();n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Panel profesional</span>
      <h1>Hola, ${L(e.nombre.split(" ")[0])}</h1>
      <p>Tu espacio de consulta, documentación y apoyo al cuidado.</p>
    </div>

    <div class="dash-quick">
      <h2 class="h2-inline">Consulta rápida</h2>
      <div class="app-consult app-consult--box">
        <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="dash-search" type="search" placeholder="Busca NANDA, NIC, NOC, fármacos o procedimientos…" />
        <button id="dash-goog" type="button" class="btn btn--ghost btn--sm">Buscar en Google</button>
        <div id="dash-results" class="dash-results" hidden></div>
      </div>
    </div>

    ${mm({title:"Mi Agenda Académica",addLabel:"+ Agregar evento"})}

    <div class="clinical-grid clinical-grid--dashboard">
      <a href="#/guias" class="clinical-card clinical-card--link"><span class="eyebrow">Procedimientos</span><h2>Guías clínicas</h2><p>Consulta procedimientos organizados por etapa de vida.</p><span class="dash-card__cta">Abrir guías →</span></a>
      <a href="#/pae" class="clinical-card clinical-card--link"><span class="eyebrow">Planificación</span><h2>Proceso de Atención</h2><p>Relaciona valoración, diagnósticos NANDA, resultados NOC e intervenciones NIC.</p><span class="dash-card__cta">Crear PAE →</span></a>
      <a href="#/signos-etapas" class="clinical-card clinical-card--link"><span class="eyebrow">Valoración</span><h2>Signos por etapa</h2><p>Consulta criterios para documentar signos según etapa de vida.</p><span class="dash-card__cta">Ver referencia →</span></a>
      <a href="#/documentacion" class="clinical-card clinical-card--link"><span class="eyebrow">Registro</span><h2>Documentación</h2><p>SOAPIE, balance hídrico, notas, evoluciones y entrega de turno.</p><span class="dash-card__cta">Abrir formatos →</span></a>
      <a href="#/farmacologia" class="clinical-card clinical-card--link"><span class="eyebrow">Medicamentos</span><h2>Farmacología</h2><p>Clasificación por grupos terapéuticos y fichas disponibles.</p><span class="dash-card__cta">Consultar →</span></a>
      <a href="#/calculadoras-clinicas" class="clinical-card clinical-card--link"><span class="eyebrow">Herramientas</span><h2>Calculadoras clínicas</h2><p>Glucosa, presión, IMC, goteo, Glasgow y otras fórmulas.</p><span class="dash-card__cta">Calcular →</span></a>
      <a href="#/cred" class="clinical-card clinical-card--link"><span class="eyebrow">Pediatría</span><h2>Control CRED</h2><p>Registra medidas antropométricas y seguimiento del niño.</p><span class="dash-card__cta">Abrir CRED →</span></a>
      <a href="#/actualizacion" class="clinical-card clinical-card--link"><span class="eyebrow">Evidencia</span><h2>Actualización científica</h2><p>Accede a portales científicos y conserva tus resúmenes.</p><span class="dash-card__cta">Consultar fuentes →</span></a>
      <a href="#/preferencias" class="clinical-card clinical-card--link"><span class="eyebrow">Configuración</span><h2>Personalización</h2><p>Áreas de interés, favoritos, notas, historial y tema morado.</p><span class="dash-card__cta">Personalizar →</span></a>
      <a href="#/biblioteca" class="clinical-card clinical-card--link"><span class="eyebrow">Biblioteca</span><h2>Contenido completo</h2><p>Accede a las fichas disponibles de NANDA, NIC, NOC, vademécum y manuales.</p><span class="dash-card__cta">Abrir biblioteca →</span></a>
      <a href="#/signos-vitales" class="clinical-card clinical-card--link"><span class="eyebrow">Pacientes</span><h2>Signos vitales</h2><p>Continúa utilizando el registro de pacientes y controles existente.</p><span class="dash-card__cta">Abrir registros →</span></a>
      <a href="#/terminologia" class="clinical-card clinical-card--link"><span class="eyebrow">Consulta rápida</span><h2>Terminología</h2><p>Glosario de conceptos y abreviaturas comunes.</p><span class="dash-card__cta">Consultar términos →</span></a>
    </div>

    <div class="dash-stats">
      <div class="stat"><strong data-count="${t.length}">0</strong><span>Pacientes registrados</span></div>
      <div class="stat"><strong data-count="${i.length}">0</strong><span>Controles de signos</span></div>
      <div class="stat"><strong data-count="${a.length}">0</strong><span>Fichas en biblioteca</span></div>
      <div class="stat"><strong data-count="${r.length}">0</strong><span>Registros personales</span></div>
    </div>

    ${s.length?`<div class="dash-recents"><h2 class="h2-inline">Visto recientemente</h2><div class="chip-row">${s.map(p=>`<a href="#/biblioteca/ver/${p.id}" class="chip chip--${p.type}"><span>${L(p.code||p.type)}</span>${L(p.title)}</a>`).join("")}</div></div>`:""}
  `;const o=n.querySelector("#dash-search"),l=n.querySelector("#dash-results"),c=n.querySelector("#dash-goog");let d=null;o.addEventListener("input",()=>{clearTimeout(d);const p=o.value.trim();d=setTimeout(()=>{if(!p){l.hidden=!0,l.innerHTML="";return}const v=h(p);l.innerHTML=`
        ${v.map(S=>`
              <a class="dash-result" href="#/biblioteca/ver/${S.id}">
                <span class="app-consult__badge app-consult__badge--${S.type}">${L(S.code||S.type)}</span>
                <span>${L(S.title)}</span>
              </a>`).join("")}
        ${v.length?"":'<p class="dash-result--empty">Sin resultados en la biblioteca.</p>'}
      `,l.hidden=!1},120)});function h(p){const v=p.toLowerCase();return La().filter(S=>`${S.title} ${S.code} ${(S.tags||[]).join(" ")}`.toLowerCase().includes(v)).slice(0,6)}c.addEventListener("click",()=>{const p=o.value.trim();if(!p){u();return}window.open(`https://www.google.com/search?q=${encodeURIComponent(p)}`,"_blank","noopener")}),o.addEventListener("keydown",p=>{if(p.key==="Enter"){p.preventDefault();const v=o.value.trim();v&&window.open(`https://www.google.com/search?q=${encodeURIComponent(v)}`,"_blank","noopener")}}),n.dataset.closeBound||(n.dataset.closeBound="1",document.addEventListener("click",p=>{n.querySelectorAll(".dash-results").forEach(v=>{!v.contains(p.target)&&!v.previousElementSibling.contains(p.target)&&(v.hidden=!0)})}));function u(){l.innerHTML='<p class="dash-result--empty">Escribe algo para buscar.</p>',l.hidden=!1}gm(n)}const _m=Object.freeze(Object.defineProperty({__proto__:null,render:vm},Symbol.toStringTag,{value:"Module"})),bm=[{id:"todo",label:"Todo"},{id:"guias",label:"Guías"},{id:"farmacologia",label:"Farmacología"},{id:"favoritos",label:"★ Favoritos"},{id:"descargar",label:"↧ Descargar"}],ym={guias:"manual",farmacologia:"vademecum"},xm=[{titulo:"Lavado de manos quirúrgico",tema:"Bioseguridad",q:"lavado de manos quirúrgico enfermería técnica"},{titulo:"Toma de signos vitales correcta",tema:"Valoración",q:"toma de signos vitales enfermería temperatura pulso respiración presión"},{titulo:"Administración segura de medicamentos",tema:"Farmacología",q:"regla de los 5 correctos administración de medicamentos enfermería"},{titulo:"Cateterismo urinario femenino",tema:"Procedimiento invasivo",q:"sondaje vesical femenino técnica enfermería"},{titulo:"Vendaje de miembros inferiores",tema:"Cuidados",q:"técnica de vendaje miembro inferior enfermería"},{titulo:"RCP básico en adulto",tema:"Emergencia",q:"reanimación cardiopulmonar básico adulto RCP"}],ph=[{id:"analgesicos",nombre:"Analgésicos y antitérmicos",keywords:["paracetamol","ibuprofeno","analgesico","antipiretico","dolor","fiebre","aines"]},{id:"antibioticos",nombre:"Antibióticos",keywords:["antibiotico","penicilina","amoxicilina","infeccion","bacteria"]},{id:"gastro",nombre:"Gastroprotección y digestivo",keywords:["gastritis","reflujo","ulcera","protector","proteccion gastrica","inhibidor de bomba"]},{id:"respiratorio",nombre:"Respiratorio y broncodilatadores",keywords:["asma","broncodilatador","sibilancia","epoc","inhalato","broncoespasmo"]},{id:"carbio",nombre:"Cardiovascular e hipertensión",keywords:["hipertension","presion arterial","ara ii","antihipertensivo","corazon","cardio"]},{id:"diabetes",nombre:"Diabetes y antidiabéticos",keywords:["diabetes","glucosa","antidiabetico","insulina","metformina"]}],st={tab:"todo",query:"",grupo:"todos",ambito:"adulto",agregando:!1};function fh(n,e={}){if(e&&e.id){Go(n,e.id);return}sc(n)}function mh(n){const e=`${n.title} ${n.code} ${(n.tags||[]).join(" ")}`.toLowerCase(),t=ph.find(i=>i.keywords.some(a=>e.includes(a)));return t?t.id:"otros"}function Sm(n,e){const t=(n.meta||[]).find(([i])=>i.toLowerCase().includes(e));return t?t[1]:""}function Mm(){const n=ym[st.tab];return st.tab==="favoritos"||st.tab==="descargar"?(st.tab==="favoritos"?Vp():qp()).map(ic).filter(Boolean).filter(t=>Wf(t,st.query)):nh(st.query,n||"all")}function Em(n){var t,i;const e=(((i=(t=n.sections)==null?void 0:t[0])==null?void 0:i.p)||"").slice(0,130);return`
    <article class="lib-card lib-card--${n.type}">
      <div class="lib-card__top">
        <span class="lib-card__badge">${L(n.code||Pa(n.type))}</span>
        <span class="lib-card__actions">
          <button type="button" class="lib-card__star" data-fav="${L(n.id)}" aria-pressed="${ds(n.id)}" title="Favorito">
            ${ds(n.id)?"★":"☆"}
          </button>
          <button type="button" class="lib-card__dl" data-dl="${L(n.id)}" aria-pressed="${Bo(n.id)}" title="Guardar en descargas">
            ${Bo(n.id)?"✓":"↧"}
          </button>
        </span>
      </div>
      <h3><a href="#/biblioteca/ver/${n.id}">${L(n.title)}</a></h3>
      <p>${L(e)}${e.length>=130?"…":""}</p>
      <div class="lib-card__foot">
        <span class="lib-card__type">${L(Pa(n.type))}</span>
        <a class="stu-inline-link" href="#/biblioteca/ver/${n.id}">Abrir →</a>
      </div>
    </article>`}function Am(n){var i,a;const e=st.ambito==="pediatrico"?"pedi":"adulto",t=Sm(n,e);return`
    <div class="ficha">
      <h4>${L(n.title)}</h4>
      <span class="ficha__sub">${L(n.code||"")}</span>
      <p class="ficha__dosis${t?"":" faded"}">${L(t||`Sin dosis para ${st.ambito}.`)}</p>
      <p class="ficha__meta">${L((((a=(i=n.meta)==null?void 0:i[0])==null?void 0:a[1])||"").slice(0,90))}</p>
      <a class="stu-inline-link" href="#/biblioteca/ver/${n.id}">Ficha completa →</a>
    </div>`}function Tm(){return st.tab==="favoritos"?"★ Tus favoritos":st.tab==="descargar"?"↧ Tus descargas":st.tab==="guias"?"Guías y procedimientos":st.tab==="farmacologia"?"Vademécum y dosis":"Todo el material"}function wm(){return`
    <section class="stu-section">
      <h2 class="stu-subhead">Videos recomendados</h2>
      <div class="mod-grid mod-grid--videos">
        ${xm.map(n=>`
          <a class="mod-card" href="https://www.youtube.com/results?search_query=${encodeURIComponent(n.q)}" target="_blank" rel="noopener">
            <span class="mod-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M8 5v14l11-7z"/></svg>
            </span>
            <div>
              <h3>${L(n.titulo)}</h3>
              <span class="mod-card__sub">${L(n.tema)} · YouTube</span>
            </div>
          </a>`).join("")}
      </div>
    </section>

    <section class="stu-section">
      <a class="enferteca" href="https://enferteca.com" target="_blank" rel="noopener">
        <span class="enferteca__logo" aria-hidden="true">E</span>
        <div>
          <h3>Enferteca</h3>
          <p>La gran biblioteca digital de enfermería: más de 100 volúmenes, manuales y libros de referencia de acceso oficial.</p>
          <span class="stu-inline-link">Visitar enferteca.com →</span>
        </div>
      </a>
    </section>`}function Cm(n){const e={};return n.forEach(i=>{const a=mh(i);e[a]=(e[a]||0)+1}),`
    <section class="stu-section">
      <div class="lib-filters" data-grupos>${[{id:"todos",nombre:"Todos los grupos"},...ph,{id:"otros",nombre:"Otros"}].filter(i=>i.id==="todos"||e[i.id]).map(i=>`
      <button type="button" class="lib-filter ${st.grupo===i.id?"is-active":""}" data-grupo="${i.id}">
        ${L(i.nombre)} <span>${e[i.id]||n.length}</span>
      </button>`).join("")}</div>
      <div class="stu-panel__head">
        <h2 class="stu-subhead">Dosis de referencia</h2>
        <div class="stu-seg" data-ambito>
          <button type="button" class="stu-seg__btn${st.ambito==="adulto"?" is-active":""}" data-ambito-btn="adulto">Adulto</button>
          <button type="button" class="stu-seg__btn${st.ambito==="pediatrico"?" is-active":""}" data-ambito-btn="pediatrico">Pediátrico</button>
        </div>
      </div>
      <div data-fichas>
        ${n.length?`<div class="lib-grid">${n.map(Am).join("")}</div>`:'<div class="lib-empty"><p>Ningún fármaco coincide con tu búsqueda.</p></div>'}
      </div>
    </section>`}function Rm(){const n=Mm();return st.tab!=="farmacologia"||st.grupo==="todos"?n:n.filter(e=>mh(e)===st.grupo)}function Ui(n){const e=Rm(),t=n.querySelector("[data-lib-content]"),i=`
    <div class="lib-genre">
      <span class="lib-genre__label">${Tm()}</span>
      <span class="lib-genre__count">${e.length} resultado${e.length===1?"":"s"}</span>
    </div>

    ${e.length?`<div class="lib-grid">${e.map(Em).join("")}</div>`:'<div class="lib-empty"><p>No hay entradas que coincidan con esta vista.</p><p class="muted">Prueba con otra pestaña o con otra palabra.</p></div>'}
    ${st.tab==="guias"&&e.length?wm():""}
    ${st.tab==="farmacologia"?Cm(e):""}`;t.innerHTML=i,Pm(n)}function Pm(n){n.querySelectorAll("[data-fav]").forEach(e=>{e.addEventListener("click",()=>{Fu(e.dataset.fav),se(ds(e.dataset.fav)?"Agregado a favoritos.":"Quitado de favoritos.","info"),Ui(n)})}),n.querySelectorAll("[data-dl]").forEach(e=>{e.addEventListener("click",()=>{Ou(e.dataset.dl),se("Guardado en tus descargas.","ok"),Ui(n)})}),n.querySelectorAll("[data-grupo]").forEach(e=>{e.addEventListener("click",()=>{st.grupo=e.dataset.grupo,Ui(n)})}),n.querySelectorAll("[data-ambito-btn]").forEach(e=>{e.addEventListener("click",()=>{st.ambito=e.dataset.ambitoBtn,Ui(n)})})}function sc(n){n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Material de consulta</span>
      <h1>Biblioteca</h1>
      <p>NANDA · NIC · NOC · Guías de procedimientos · Farmacología, todo en un solo lugar.</p>
    </div>

    <div class="lib-toolbar">
      <div class="lib-tabs">
        ${bm.map(i=>`
          <button type="button" class="lib-tab ${st.tab===i.id?"is-active":""}" data-tab="${i.id}">
            ${i.label}
          </button>`).join("")}
      </div>

      <div class="lib-search">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" placeholder="Buscar por código, título o palabra clave…" autocomplete="off" value="${L(st.query)}" />
      </div>

      <button type="button" class="btn btn--ghost btn--sm lib-add" data-action="add">
        ${st.agregando?"← Cerrar":"+ Agregar contenido"}
      </button>
    </div>

    <div data-lib-add>${st.agregando?Lm():""}</div>
    <div data-lib-content></div>
  `;const e=n.querySelectorAll(".lib-tabs [data-tab]");e.forEach(i=>{i.addEventListener("click",()=>{st.tab=i.dataset.tab,st.grupo="todos",e.forEach(a=>a.classList.toggle("is-active",a===i)),Ui(n)})});const t=n.querySelector(".lib-search input");t.addEventListener("input",()=>{st.query=t.value,Ui(n)}),n.querySelector('[data-action="add"]').addEventListener("click",()=>{st.agregando=!st.agregando,sc(n)}),Dm(n),Ui(n)}function Lm(){return`
    <form class="lib-form" data-custom-form novalidate>
      <div class="field">
        <label for="ce-type">Tipo</label>
        <select id="ce-type" name="type">
          ${["nanda","nic","noc","vademecum","manual"].map(n=>`<option value="${n}">${Pa(n)}</option>`).join("")}
        </select>
      </div>

      <div class="field">
        <label for="ce-code">Código / referencia</label>
        <input id="ce-code" name="code" type="text" placeholder="Ej. 00123 o Amoxicilina/Antibiótico" />
      </div>

      <div class="field">
        <label for="ce-title">Título</label>
        <input id="ce-title" name="title" type="text" placeholder="Ej. Riesgo de caídas" />
      </div>

      <div class="field">
        <label for="ce-tags">Etiquetas <small>(separadas por coma)</small></label>
        <input id="ce-tags" name="tags" type="text" placeholder="caídas, riesgo, seguridad" />
      </div>

      <div class="field">
        <label for="ce-sections">Contenido</label>
        <p class="muted">Usa líneas que empiecen con <code>## </code> para títulos de sección.</p>
        <textarea id="ce-sections" name="sections" rows="8" placeholder="## Definición&#10;Texto de la definición…&#10;&#10;## Factores de riesgo&#10;Más contenido…"></textarea>
      </div>

      <p class="auth__error" data-err hidden></p>

      <div class="lib-form__actions">
        <button type="submit" class="btn btn--primary">Guardar entrada</button>
        <button type="button" class="btn btn--ghost" data-cancel-add>Cancelar</button>
      </div>
    </form>`}function Dm(n){var t;(t=n.querySelector("[data-cancel-add]"))==null||t.addEventListener("click",()=>{st.agregando=!1,sc(n)});const e=n.querySelector("[data-custom-form]");e&&e.addEventListener("submit",i=>{i.preventDefault();const a=new FormData(e),s=String(a.get("title")||"").trim(),r=String(a.get("code")||"").trim(),o=String(a.get("type")||"nanda"),l=String(a.get("tags")||"").split(",").map(u=>u.trim().replace(/^#/,"")).filter(Boolean),c=Im(String(a.get("sections")||"")),d=e.querySelector("[data-err]");if(!s){d.textContent="Escribe un título para la entrada.",d.hidden=!1;return}if(!c.length){d.textContent="Agrega al menos un bloque de contenido.",d.hidden=!1;return}st.agregando=!1;const h=jp({type:o,code:r||Pa(o),title:s,tags:l,sections:c});se("Entrada agregada a tu biblioteca.","ok"),bs(`/biblioteca/ver/${h.id}`)})}function Im(n){const e=[];let t={h:"",p:[]};const i=()=>{t.p.length&&e.push({h:t.h,p:t.p.join(`
`)}),t={h:"",p:[]}};return n.split(`
`).forEach(a=>{const s=a.match(/^##\s+(.*)$/);s?(i(),t.h=s[1].trim()):a.trim()&&t.p.push(a)}),i(),e}function Go(n,e){var s;const t=ic(e);if(!t){n.innerHTML=`
      <div class="view-head"><h1>Entrada no encontrada</h1></div>
      <a href="#/biblioteca" class="btn btn--ghost">← Volver a la biblioteca</a>
    `;return}$p(t.id);const i=ds(t.id),a=Bo(t.id);n.innerHTML=`
    <div class="detail">
      <div class="detail__head">
        <a href="#/biblioteca" class="btn btn--ghost btn--sm">← Biblioteca</a>
        <span class="lib-card__type">${L(Pa(t.type))}</span>
      </div>

      <div class="detail__hero lib-card--${t.type}">
        <div class="detail__hero-code">${L(t.code)}</div>
        <h1>${L(t.title)}</h1>
        ${t.tags&&t.tags.length?`<div class="detail__tags">${t.tags.map(r=>`<span>#${L(r)}</span>`).join("")}</div>`:""}
      </div>

      <div class="detail__actions">
        <button type="button" class="btn ${i?"btn--warm":"btn--ghost"}" data-action="fav">
          ${i?"★ Favorito":"☆ Guardar en favoritos"}
        </button>
        <button type="button" class="btn ${a?"btn--ghost":"btn--primary"}" data-action="download">
          ${a?"✓ Descargado":"⬇ Descargar"}
        </button>
        <a href="${Fm(t)}" target="_blank" rel="noopener" class="btn btn--ghost">
          Buscar en Google
        </a>
        ${t.custom?'<button type="button" class="btn btn--danger-ghost" data-action="remove">Eliminar entrada</button>':""}
      </div>

      <div class="detail__body">
        ${t.meta&&t.meta.length?Nm(t.meta):""}
        ${(t.sections||[]).map(Um).join("")}
      </div>
    </div>
  `,n.querySelector('[data-action="fav"]').addEventListener("click",()=>{Fu(t.id),se(ds(t.id)?"Agregado a favoritos.":"Quitado de favoritos.","info"),Go(n,t.id)}),n.querySelector('[data-action="download"]').addEventListener("click",()=>{Om(t),Go(n,t.id)}),(s=n.querySelector('[data-action="remove"]'))==null||s.addEventListener("click",()=>{Yp(t.id),se("Entrada eliminada.","info"),bs("/biblioteca")})}function Nm(n){return`
    <table class="detail__meta">
      ${n.map(([e,t])=>`<tr><th>${L(e)}</th><td>${L(t)}</td></tr>`).join("")}
    </table>`}function Um(n){return`
    <section class="detail__section">
      ${n.h?`<h2>${L(n.h)}</h2>`:""}
      <p>${L(n.p)}</p>
    </section>`}function Fm(n){const e=`${n.title} ${n.type==="vademecum"?"ficha técnica enfermería":""} enfermería`;return`https://www.google.com/search?q=${encodeURIComponent(e)}`}function Om(n){const e=[];e.push(`# ${n.title}`),e.push(`Tipo: ${Pa(n.type)} · Código: ${n.code}`),e.push(""),n.tags&&n.tags.length&&e.push(`Etiquetas: ${n.tags.map(s=>`#${s}`).join(" ")}`),e.push(""),n.meta&&n.meta.length&&(n.meta.forEach(([s,r])=>e.push(`- **${s}:** ${r}`)),e.push("")),(n.sections||[]).forEach(s=>{e.push(`## ${s.h||""}`),e.push(""),e.push(s.p),e.push("")}),e.push("---"),e.push("Generado con NurseCore.");const t=new Blob([e.join(`
`)],{type:"text/markdown;charset=utf-8"}),i=URL.createObjectURL(t),a=document.createElement("a");a.href=i,a.download=`nursecore-${n.id}.md`,document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),3e3),Ou(n.id),se("Descargado como archivo .md","ok")}const Kc=Object.freeze(Object.defineProperty({__proto__:null,render:fh},Symbol.toStringTag,{value:"Module"}));let Ss=null,Ur=null;function km(n){Ur=n,Ss=null,Ms(n)}function Da(n){return[n.nombres,n.apellidoPaterno,n.apellidoMaterno].filter(Boolean).join(" ")}function Ms(n){const e=an();n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">EN11</span>
      <h1>Signos vitales</h1>
      <p>Registra y consulta los signos vitales de tus pacientes por cama o historia clínica.</p>
    </div>

    <div class="notice notice--copy">
      <strong>Aviso:</strong> los valores aquí registrados <strong>no sustituyen el criterio clínico profesional</strong>
      ni el seguimiento médico real del paciente.
    </div>

    <div class="sv-toolbar">
      <div class="sv-goto">
        <input id="sv-goto" type="text" placeholder="Cama o historia clínica…" />
        <button type="button" class="btn btn--ghost btn--sm" data-action="goto">Seleccionar</button>
      </div>
      <div class="lib-search">
        <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="sv-search" type="search" placeholder="Filtrar pacientes…" />
      </div>
      <button type="button" class="btn btn--primary btn--sm" data-action="new-patient">+ Nuevo paciente</button>
    </div>

    <div id="sv-list" class="sv-list"></div>
  `;const t=n.querySelector("#sv-list"),i=()=>{var o;const s=(((o=n.querySelector("#sv-search"))==null?void 0:o.value)||"").trim().toLowerCase();let r=e;if(s&&(r=e.filter(l=>[l.hc,l.cama,l.nombres,l.apellidoPaterno,l.apellidoMaterno].filter(Boolean).join(" ").toLowerCase().includes(s))),!r.length){t.innerHTML=`
        <div class="lib-empty">
          <p>${e.length?"No se encontraron pacientes.":"Todavía no hay pacientes registrados."}</p>
          <p class="muted">Agrega uno con el botón “+ Nuevo paciente”.</p>
        </div>
      `;return}t.innerHTML=`
      <div class="sv-table-wrap">
        <table class="sv-table">
          <thead>
            <tr>
              <th>HC</th><th>Cama</th><th>Paciente</th><th>Último control</th><th></th>
            </tr>
          </thead>
          <tbody>
            ${r.map(l=>a(l)).join("")}
          </tbody>
        </table>
      </div>
    `};function a(s){const o=Xl(s.id)[0]||null,l=o?`${o.fecha} ${o.hora} · ${o.temperatura??"—"}°C`:"Sin controles";return`
      <tr>
        <td class="mono">${L(s.hc)}</td>
        <td class="mono">${L(s.cama||"—")}</td>
        <td>
          <strong>${L(Da(s))}</strong>
          <small class="sv-row-sub">${L(s.nombres||"")?`${L(s.nombres)}`:""}</small>
        </td>
        <td><span class="muted">${L(l)}</span></td>
        <td class="sv-row-actions">
          <button type="button" class="btn btn--primary btn--sm" data-select="${s.id}">Signos</button>
          <button type="button" class="btn btn--ghost btn--sm" data-edit="${s.id}">Editar</button>
          <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-del="${s.id}">Eliminar</button>
        </td>
      </tr>
    `}n.querySelector("#sv-search").addEventListener("input",i),n.querySelector('[data-action="goto"]').addEventListener("click",()=>{const s=(n.querySelector("#sv-goto").value||"").trim();if(!s)return;const r=zu(s),o=e.find(c=>String(c.cama).toLowerCase()===s.toLowerCase()),l=r||o;if(!l){se("No se encontró ningún paciente con esa cama o historia clínica.","error");return}Jc(l.id),se(`Paciente seleccionado: ${Da(l)}`,"ok")}),n.querySelector("#sv-goto").addEventListener("keydown",s=>{s.key==="Enter"&&n.querySelector('[data-action="goto"]').click()}),n.querySelector('[data-action="new-patient"]').addEventListener("click",()=>{Gm(n)}),t.addEventListener("click",async s=>{const r=s.target.closest("[data-select]"),o=s.target.closest("[data-edit]"),l=s.target.closest("[data-del]");r&&Jc(r.dataset.select),o&&_h(n,o.dataset.edit),l&&bh(n,l.dataset.del)}),i()}function Jc(n){Ss=n,Es(Ur)}function Es(n){const e=an().find(a=>a.id===Ss);if(!e){Ms(n);return}const t=Xl(e.id),i=t[0]||null;n.innerHTML=`
    <div class="view-head view-head--row">
      <div>
        <a href="#/signos-vitales" class="btn btn--ghost btn--sm">← Pacientes</a>
        <h1>${L(Da(e))}</h1>
        <p class="muted mono">HC ${L(e.hc)} · Cama ${L(e.cama||"—")}</p>
      </div>
      <div class="sv-head-actions">
        <button type="button" class="btn btn--primary btn--sm" data-action="new-control">+ Nuevo control</button>
        <button type="button" class="btn btn--ghost btn--sm" data-action="edit-patient">Editar paciente</button>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-action="del-patient">Eliminar</button>
      </div>
    </div>

    <div class="sv-cards">
      ${Wa("Temperatura",(i==null?void 0:i.temperatura)??"—",zm(i==null?void 0:i.temperatura),"°C")}
      ${Wa("Presión arterial",i?`${i.paSistolica??"—"}/${i.paDiastolica??"—"}`:"—","pa","mmHg")}
      ${Wa("Frecuencia cardíaca",(i==null?void 0:i.fc)!=null?i.fc:"—",Hm(i==null?void 0:i.fc),"lpm")}
      ${Wa("Frec. respiratoria",(i==null?void 0:i.fr)!=null?i.fr:"—",Vm(i==null?void 0:i.fr),"rpm")}
      ${Wa("Saturación O₂",(i==null?void 0:i.spo2)!=null?i.spo2:"—",$m(i==null?void 0:i.spo2),"%")}
    </div>

    ${i?`<p class="muted">Último control: <strong>${i.fecha} ${i.hora}</strong>${i.peso?` · Peso ${i.peso} kg`:""}</p>`:'<div class="lib-empty"><p>Aún no hay controles registrados para este paciente.</p></div>'}

    <div class="sv-history">
      <h2 class="h2-inline">Historial de controles</h2>
      <div class="sv-table-wrap">
        <table class="sv-table">
          <thead>
            <tr>
              <th>Fecha</th><th>Hora</th><th>T° (°C)</th><th>PA (mmHg)</th><th>FC (lpm)</th><th>FR (rpm)</th><th>SpO₂ (%)</th><th>Peso (kg)</th><th>Observaciones</th><th></th>
            </tr>
          </thead>
          <tbody>
            ${t.map(a=>Bm(a)).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `,n.querySelector('[data-action="new-control"]').addEventListener("click",()=>{Wm(e)}),n.querySelector('[data-action="edit-patient"]').addEventListener("click",()=>{_h(n,e.id)}),n.querySelector('[data-action="del-patient"]').addEventListener("click",()=>{bh(n,e.id)}),n.querySelectorAll("[data-del-control]").forEach(a=>{a.addEventListener("click",()=>{Xp(a.dataset.delControl),se("Control eliminado.","info"),Es(n)})}),n.querySelectorAll("[data-edit-control]").forEach(a=>{a.addEventListener("click",()=>{Xm(e,a.dataset.editControl)})})}function Wa(n,e,t,i){return`
    <div class="sv-card">
      <span class="sv-card__label">${n}</span>
      <span class="sv-card__value ${t}">${L(String(e))}<small>${i}</small></span>
    </div>
  `}function Bm(n){const e=(n.observaciones||"").split(`
`)[0];return`
    <tr>
      <td class="mono">${L(n.fecha)}</td>
      <td class="mono">${L(n.hora)}</td>
      <td>${n.temperatura??"—"}</td>
      <td>${n.paSistolica??"—"}/${n.paDiastolica??"—"}</td>
      <td>${n.fc??"—"}</td>
      <td>${n.fr??"—"}</td>
      <td>${n.spo2??"—"}</td>
      <td>${n.peso??"—"}</td>
      <td class="sv-obs">${e?L(e):"—"}</td>
      <td class="sv-row-actions">
        <button type="button" class="btn btn--ghost btn--sm" data-edit-control="${n.id}">Editar</button>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-del-control="${n.id}">Eliminar</button>
      </td>
    </tr>
  `}function zm(n){return n==null?"is-neutral":n>=39?"is-crit":n>37.5||n<35?"is-warn":"is-ok"}function Hm(n){return n==null?"is-neutral":n>120||n<50?"is-crit":n>100||n<60?"is-warn":"is-ok"}function Vm(n){return n==null?"is-neutral":n>30||n<10?"is-crit":n>20?"is-warn":"is-ok"}function $m(n){return n==null?"is-neutral":n<90?"is-crit":n<95?"is-warn":"is-ok"}function As({title:n,body:e,okLabel:t="Guardar"}){return new Promise(i=>{const a=document.createElement("div");a.className="modal-overlay",a.innerHTML=`
      <form class="modal" novalidate>
        <div class="modal__head">
          <h2>${n}</h2>
          <button type="button" class="modal__close" data-close aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body">${e}</div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cancel>Cancelar</button>
          <button type="submit" class="btn btn--primary">${t}</button>
        </div>
      </form>
    `;const s=o=>{a.remove(),document.body.style.overflow="",i(o)};a.addEventListener("click",o=>{(o.target===a||o.target.closest("[data-close]")||o.target.closest("[data-cancel]"))&&s(null)}),a.querySelector("form").addEventListener("submit",o=>{o.preventDefault(),s(new FormData(a.querySelector("form")))}),document.body.style.overflow="hidden",document.body.appendChild(a);const r=a.querySelector("input, select, textarea");r&&r.focus()})}function gh(n=null){const e=(t,i="")=>L((n==null?void 0:n[t])??i);return`
    <div class="field-row">
      <div class="field"><label for="p-dni">DNI</label><input id="p-dni" name="dni" type="text" value="${e("dni")}" placeholder="Ej. 12345678" /></div>
      <div class="field"><label for="p-hc">N.º Historia clínica *</label><input id="p-hc" name="hc" type="text" value="${e("hc")}" placeholder="Ej. 123456" /></div>
    </div>
    <div class="field"><label for="p-nombres">Nombres completos *</label><input id="p-nombres" name="nombres" type="text" value="${e("nombres")}" placeholder="Ej. María Fernanda" /></div>
    <div class="field-row">
      <div class="field"><label for="p-apat">Apellido paterno</label><input id="p-apat" name="apellidoPaterno" type="text" value="${e("apellidoPaterno")}" /></div>
      <div class="field"><label for="p-amat">Apellido materno</label><input id="p-amat" name="apellidoMaterno" type="text" value="${e("apellidoMaterno")}" /></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="p-sexo">Sexo</label><select id="p-sexo" name="sexo"><option value="">—</option><option value="F" ${(n==null?void 0:n.sexo)==="F"?"selected":""}>Femenino</option><option value="M" ${(n==null?void 0:n.sexo)==="M"?"selected":""}>Masculino</option><option value="O" ${(n==null?void 0:n.sexo)==="O"?"selected":""}>Otro</option></select></div>
      <div class="field"><label for="p-fnac">Fecha de nacimiento</label><input id="p-fnac" name="fechaNacimiento" type="date" value="${e("fechaNacimiento")}" /></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="p-cel">Celular</label><input id="p-cel" name="celular" type="tel" value="${e("celular")}" /></div>
      <div class="field"><label for="p-seguro">Tipo de seguro</label><input id="p-seguro" name="seguro" type="text" value="${e("seguro")}" placeholder="Ej. SIS, EsSalud" /></div>
    </div>
    <div class="field"><label for="p-estab">Establecimiento de salud</label><input id="p-estab" name="establecimiento" type="text" value="${e("establecimiento")}" /></div>
    <div class="field-row">
      <div class="field"><label for="p-cama">N.º Cama</label><input id="p-cama" name="cama" type="text" value="${e("cama")}" placeholder="Ej. 203-A" /></div>
      <div class="field"><label for="p-servicio">Servicio de hospitalización</label><input id="p-servicio" name="servicio" type="text" value="${e("servicio")}" /></div>
    </div>
    <div class="field"><label for="p-diagmed">Diagnóstico médico</label><textarea id="p-diagmed" name="diagnosticoMedico" rows="2">${L((n==null?void 0:n.diagnosticoMedico)||"")}</textarea></div>
    <div class="field"><label for="p-diagenf">Diagnóstico de enfermería</label><textarea id="p-diagenf" name="diagnosticoEnfermeria" rows="2">${L((n==null?void 0:n.diagnosticoEnfermeria)||"")}</textarea></div>
    <div class="field"><label for="p-alergias">Alergias</label><textarea id="p-alergias" name="alergias" rows="2">${L((n==null?void 0:n.alergias)||"")}</textarea></div>
    <div class="field"><label for="p-antec">Antecedentes relevantes</label><textarea id="p-antec" name="antecedentes" rows="2">${L((n==null?void 0:n.antecedentes)||"")}</textarea></div>
    <div class="field-row">
      <div class="field"><label for="p-peso">Peso (kg)</label><input id="p-peso" name="peso" type="number" step="0.1" value="${e("peso")}" /></div>
      <div class="field"><label for="p-talla">Talla (cm)</label><input id="p-talla" name="talla" type="number" step="0.1" value="${e("talla")}" /></div>
    </div>
    <div class="field"><label for="p-religion">Religión (si corresponde)</label><input id="p-religion" name="religion" type="text" value="${e("religion")}" /></div>
    <div class="field-row">
      <div class="field"><label for="p-ingreso">Fecha y hora de ingreso</label><input id="p-ingreso" name="fechaIngreso" type="datetime-local" value="${e("fechaIngreso")}" /></div>
      <div class="field"><label for="p-egreso">Fecha y hora de egreso</label><input id="p-egreso" name="fechaEgreso" type="datetime-local" value="${e("fechaEgreso")}" /></div>
    </div>
    <div class="field"><label for="p-obs">Observaciones</label><textarea id="p-obs" name="observaciones" rows="2">${L((n==null?void 0:n.observaciones)||"")}</textarea></div>
  `}function vh(n){const e=i=>String(n.get(i)||"").trim(),t=i=>{const a=n.get(i);if(a===null||a===""||a===void 0)return null;const s=Number(a);return Number.isFinite(s)?s:null};return{dni:e("dni"),hc:e("hc"),cama:e("cama"),nombres:e("nombres"),apellidoPaterno:e("apellidoPaterno"),apellidoMaterno:e("apellidoMaterno"),sexo:e("sexo"),fechaNacimiento:e("fechaNacimiento"),celular:e("celular"),seguro:e("seguro"),establecimiento:e("establecimiento"),servicio:e("servicio"),diagnosticoMedico:e("diagnosticoMedico"),diagnosticoEnfermeria:e("diagnosticoEnfermeria"),alergias:e("alergias"),antecedentes:e("antecedentes"),peso:t("peso"),talla:t("talla"),religion:e("religion"),fechaIngreso:e("fechaIngreso"),fechaEgreso:e("fechaEgreso"),observaciones:e("observaciones")}}async function Gm(n){const e=await As({title:"Nuevo paciente",body:gh(),okLabel:"Registrar paciente"});if(!e)return;const t=String(e.get("hc")||"").trim(),i=String(e.get("nombres")||"").trim();if(!t||!i){se("La historia clínica y los nombres son obligatorios.","error");return}if(zu(t)){se(`Ya existe un paciente con la historia clínica ${t}.`,"error");return}Bu(vh(e)),se("Paciente registrado.","ok"),Ms(n)}async function _h(n,e){const t=an().find(s=>s.id===e);if(!t)return;const i=await As({title:"Editar paciente",body:gh(t),okLabel:"Guardar cambios"});if(!i)return;if(!String(i.get("nombres")||"").trim()){se("Los nombres son obligatorios.","error");return}Bu({id:e,...vh(i)}),se("Paciente actualizado.","ok"),Ss===e?Es(n):Ms(n)}async function bh(n,e){const t=an().find(a=>a.id===e);!t||!await As({title:"Eliminar paciente",body:`<p>¿Seguro que deseas eliminar a <strong>${L(Da(t))}</strong> y todo su historial de signos vitales?</p>`,okLabel:"Sí, eliminar"})||(Wp(e),Ss=null,se("Paciente eliminado.","info"),Ms(n))}function qm(){const n=new Date,e=t=>String(t).padStart(2,"0");return{fecha:`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`,hora:`${e(n.getHours())}:${e(n.getMinutes())}`}}function yh(n=null){const e=qm(),t=(a,s="")=>n&&n[a]!=null?n[a]:s,i=(a,s,r,o="any",l,c="")=>`
    <div class="field">
      <label for="c-${a}">${l}</label>
      <input id="c-${a}" name="${a}" type="number" min="${s}" max="${r}" step="${o}" value="${t(a,c)}" />
    </div>
  `;return`
    <div class="field-row">
      <div class="field"><label for="c-fecha">Fecha *</label><input id="c-fecha" name="fecha" type="date" value="${t("fecha",e.fecha)}" /></div>
      <div class="field"><label for="c-hora">Hora *</label><input id="c-hora" name="hora" type="time" value="${t("hora",e.hora)}" /></div>
    </div>
    <div class="sv-form-grid">
      ${i("temperatura",30,45,"0.1","Temperatura (°C)")}
      <div class="field"><label>Presión arterial (mmHg)</label>
        <div class="field-row">
          <input id="c-paSistolica" name="paSistolica" type="number" min="50" max="260" placeholder="Sist." value="${t("paSistolica")}" />
          <input id="c-paDiastolica" name="paDiastolica" type="number" min="30" max="160" placeholder="Diast." value="${t("paDiastolica")}" />
        </div>
      </div>
      ${i("fc",20,250,"1","Frec. cardíaca (lpm)")}
      ${i("fr",4,80,"1","Frec. respiratoria (rpm)")}
      ${i("spo2",50,100,"1","Saturación O₂ (%)")}
      ${i("peso",1,300,"0.1","Peso (kg) — opcional")}
    </div>
    <div class="field"><label for="c-obs">Observaciones / detalles</label><textarea id="c-obs" name="observaciones" rows="3" placeholder="Detalles adicionales del control…">${L(t("observaciones",""))}</textarea></div>
    <p class="muted">* Obligatorios.</p>
  `}async function Wm(n){const e=await As({title:`Nuevo control · ${Da(n)}`,body:yh(),okLabel:"Guardar control"});if(!e)return;const t=xh(e);if(!t.ok){se(t.error,"error");return}Hu({...t.data,patientId:n.id}),se("Control guardado.","ok"),Es(Ur)}async function Xm(n,e){const i=Xl(n.id).find(r=>r.id===e);if(!i)return;const a=await As({title:`Editar control · ${Da(n)}`,body:yh(i),okLabel:"Guardar cambios"});if(!a)return;const s=xh(a);if(!s.ok){se(s.error,"error");return}Hu({...s.data,id:e,patientId:n.id}),se("Control actualizado.","ok"),Es(Ur)}function xh(n){const e={fecha:String(n.get("fecha")||"").trim(),hora:String(n.get("hora")||"").trim(),temperatura:Ci(n.get("temperatura")),paSistolica:Ci(n.get("paSistolica")),paDiastolica:Ci(n.get("paDiastolica")),fc:Ci(n.get("fc")),fr:Ci(n.get("fr")),spo2:Ci(n.get("spo2")),peso:Ci(n.get("peso")),observaciones:String(n.get("observaciones")||"").trim()};return e.fecha?e.hora?e.temperatura!=null&&(e.temperatura<30||e.temperatura>45)?{ok:!1,error:"Temperatura fuera del rango posible (30–45 °C)."}:e.paSistolica!=null&&(e.paSistolica<50||e.paSistolica>260)?{ok:!1,error:"Presión sistólica fuera del rango (50–260)."}:e.paDiastolica!=null&&(e.paDiastolica<30||e.paDiastolica>160)?{ok:!1,error:"Presión diastólica fuera del rango (30–160)."}:e.paSistolica!=null&&e.paDiastolica!=null&&e.paSistolica<=e.paDiastolica?{ok:!1,error:"La presión sistólica debe ser mayor que la diastólica."}:e.fc!=null&&(e.fc<20||e.fc>250)?{ok:!1,error:"Frecuencia cardíaca fuera del rango (20–250)."}:e.fr!=null&&(e.fr<4||e.fr>80)?{ok:!1,error:"Frecuencia respiratoria fuera del rango (4–80)."}:e.spo2!=null&&(e.spo2<50||e.spo2>100)?{ok:!1,error:"Saturación fuera del rango (50–100 %)."}:e.peso!=null&&(e.peso<1||e.peso>300)?{ok:!1,error:"Peso fuera del rango (1–300 kg)."}:{ok:!0,data:e}:{ok:!1,error:"La hora es obligatoria."}:{ok:!1,error:"La fecha es obligatoria."}}function Ci(n){if(n===""||n==null)return null;const e=Number(n);return Number.isFinite(e)?e:null}const jm=Object.freeze(Object.defineProperty({__proto__:null,render:km},Symbol.toStringTag,{value:"Module"}));function Ym(n){if(!n)return()=>{};const e=n.getContext("2d",{alpha:!1}),t=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let i,a,s,r=[],o=null,l=null,c=!1;const d="#073234",h=["rgba(227, 169, 59, ALPHA)","rgba(27, 156, 151, ALPHA)","rgba(251, 248, 241, ALPHA)"];function u(){const M=n.parentElement.getBoundingClientRect();s=Math.min(window.devicePixelRatio||1,2),i=M.width,a=M.height,n.width=i*s,n.height=a*s,n.style.width=i+"px",n.style.height=a+"px",e.setTransform(s,0,0,s,0,0)}function p(){const M=1+Math.random()*2.2;return{x:Math.random()*i,y:Math.random()*a,radius:M,baseAlpha:.15+Math.random()*.35,color:h[Math.floor(Math.random()*h.length)],speedX:(Math.random()-.5)*.12,speedY:-.05-Math.random()*.12,drift:Math.random()*Math.PI*2,driftSpeed:.002+Math.random()*.003}}function v(){const M=Math.min(60,Math.floor(i*a/14e3));r=Array.from({length:M},p)}function S(){e.fillStyle=d,e.fillRect(0,0,i,a),r.forEach(M=>{e.beginPath(),e.fillStyle=M.color.replace("ALPHA",(M.baseAlpha*.6).toFixed(2)),e.arc(M.x,M.y,M.radius,0,Math.PI*2),e.fill()})}function g(){e.fillStyle=d,e.fillRect(0,0,i,a),r.forEach(M=>{M.drift+=M.driftSpeed,M.x+=M.speedX+Math.sin(M.drift)*.05,M.y+=M.speedY,M.y<-10&&(M.y=a+10,M.x=Math.random()*i),M.x<-10&&(M.x=i+10),M.x>i+10&&(M.x=-10);const A=.7+.3*Math.sin(M.drift*1.7);e.beginPath(),e.fillStyle=M.color.replace("ALPHA",(M.baseAlpha*A).toFixed(2)),e.arc(M.x,M.y,M.radius,0,Math.PI*2),e.fill()}),o=requestAnimationFrame(g)}function f(){if(!c){if(c=!0,u(),v(),t){S();return}o||g()}}function C(){c=!1,o&&(cancelAnimationFrame(o),o=null)}const R=()=>{t||(document.hidden?C():c||f())},b=()=>{clearTimeout(l),l=setTimeout(()=>{u(),v()},150)};return document.addEventListener("visibilitychange",R),window.addEventListener("resize",b),f(),()=>{document.removeEventListener("visibilitychange",R),window.removeEventListener("resize",b),clearTimeout(l),C()}}const Zm=".feature-card, .feature-item, .objective-item, .team-card";function Km(n=document,{navLinks:e=null}={}){const t=n.querySelectorAll(".section");if(!t.length)return()=>{};const i={root:null,rootMargin:"0px 0px -100px 0px",threshold:.1},a=new IntersectionObserver(o=>{o.forEach(l=>{const c=l.target.querySelectorAll(Zm);l.isIntersecting?(l.target.classList.add("visible"),c.length&&c.forEach((d,h)=>{d.style.transitionDelay=`${h*.08}s`,d.classList.add("visible")})):(l.target.classList.remove("visible"),c.length&&c.forEach(d=>{d.style.transitionDelay="0s",d.classList.remove("visible")}))})},i);t.forEach(o=>a.observe(o));let s=null;const r=e?Array.prototype.slice.call(e):n.querySelectorAll(".landing-nav__link");return r&&r.length&&(s=new IntersectionObserver(o=>{o.forEach(l=>{if(l.isIntersecting){const c=l.target.id;r.forEach(d=>{const h=(d.getAttribute("href")||"").replace(/^#/,"");d.classList.toggle("active",h===c)})}})},{rootMargin:"-40% 0px -55% 0px"}),n.querySelectorAll(".section[id]").forEach(o=>s.observe(o))),()=>{a.disconnect(),s&&s.disconnect()}}function Jm(n){const e=document.getElementById("tpl-sobre-nosotros");if(!e)return n.innerHTML='<div class="view-head"><h1>Sobre nosotros</h1></div>',()=>{};n.innerHTML="",n.appendChild(e.content.cloneNode(!0));const t=n.querySelector("[data-sobre-logo]");t&&(t.innerHTML=Nr({animate:!0,showWordmark:!0,size:"lg",showReplay:!1}),ac(t));const i=document.createElement("a");i.className="back-to-app",i.href="#/inicio",i.innerHTML=`
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
    <span>Volver a la app</span>
  `,n.appendChild(i);const a=l=>{const c=l.target.closest('a[href^="#"]');if(!c)return;const d=c.getAttribute("href").replace(/^#/,"");if(!d||d.startsWith("/"))return;const h=n.querySelector(`#${d}`);h&&(l.preventDefault(),h.scrollIntoView({behavior:"smooth",block:"start"}),history.replaceState(null,"","#/sobre-nosotros"))};n.addEventListener("click",a);const s=n.querySelector("#hero-canvas"),r=Ym(s),o=Km(n);return()=>{n.removeEventListener("click",a),r(),o()}}const Qm=Object.freeze(Object.defineProperty({__proto__:null,render:Jm},Symbol.toStringTag,{value:"Module"})),os=["#167d82","#3D5A99","#A64A5A","#3E7D5A","#B07818","#6D45A5","#4C5B65","#0E7F79"];function eg(n){return(n==null?void 0:n.rol)==="estudiante"}function Qc(n,e){const t=(String(n||"?").trim().charAt(0)||"?").toUpperCase(),i=os.includes(e)?e:os[0],a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="'+i+'" stop-opacity="0.95"/><stop offset="100%" stop-color="'+i+'" stop-opacity="0.65"/></linearGradient></defs><rect width="96" height="96" rx="48" fill="url(#g)"/><text x="48" y="54" text-anchor="middle" font-family="IBM Plex Sans,Arial,sans-serif" font-size="38" font-weight="600" fill="#ffffff">'+t+"</text></svg>";return"data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(a)}function ed(n){return new Promise((e,t)=>{const i=new FileReader;i.onload=()=>e(String(i.result||"")),i.onerror=()=>t(new Error("No se pudo leer el archivo.")),i.readAsDataURL(n)})}function tg(n){const e=At();if(!e)return;const t=hn(),i=eg(e),a=!!t.nombreBloqueado,s=t.codigoUsuario||t.codigo||"—",r=t.foto||"",o=t.correoInstitucional||(i?e.email:""),l=t.correoPersonal||(i?"":e.email);n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Mi cuenta</span>
      <h1>${i?"Perfil estudiante":"Perfil profesional"}</h1>
      <p>Administra tu información personal y la seguridad de tu cuenta.</p>
    </div>

    <div class="account-layout">
      <section class="stu-panel account-photo">
        <h2 class="h2-inline">Foto de perfil</h2>
        <div class="account-photo__preview" id="acc-photo-preview">
          ${r?'<img src="'+L(r)+'" alt="Foto de perfil" />':'<span class="account-photo__placeholder">'+L((e.nombre||"?").trim().charAt(0).toUpperCase()||"?")+"</span>"}
        </div>
        <p class="stu-hint">Se muestra en tu perfil y en la barra superior.</p>
        <div class="account-photo__actions">
          <label class="btn btn--ghost btn--sm account-upload-btn">
            Subir una foto
            <input type="file" id="acc-foto-input" accept="image/png,image/jpeg,image/webp" hidden />
          </label>
          <button type="button" class="btn btn--ghost btn--sm" id="acc-avatar-toggle">Crear tu avatar</button>
        </div>
        <div class="account-avatar-maker" id="acc-avatar-maker" hidden>
          <p class="stu-hint">Elige un color para tu avatar (se genera localmente con tu inicial).</p>
          <div class="account-avatar-colors" id="acc-avatar-colors">
            ${os.map((x,P)=>'<button type="button" class="account-avatar-color" data-avatar-color="'+x+'" style="--av:'+x+'" aria-label="Color '+(P+1)+'"></button>').join("")}
          </div>
          <button type="button" class="btn btn--primary btn--sm" id="acc-avatar-apply">Usar este avatar</button>
        </div>
        <p class="stu-hint" id="acc-photo-note">${r?"Imagen guardada localmente en este navegador.":"Aún no tienes foto. Puedes subir una o crear un avatar."}</p>
      </section>

      <section class="stu-panel account-info">
        <h2 class="h2-inline">Mi información</h2>
        <form id="account-form" novalidate>
          <div class="field">
            <label for="acc-nombre">${i?"Mi nombre":"Nombre completo"}</label>
            <input id="acc-nombre" name="nombre" type="text" value="${L(e.nombre)}" ${a?"disabled":""} />
            <p class="field__hint ${a?"field__hint--warn":""}">
              ${a?"Este nombre ya fue editado una vez y no puede modificarse nuevamente.":"Puedes editar tu nombre <strong>una sola vez</strong>. Después de guardarlo, quedará bloqueado."}
            </p>
          </div>

          <div class="field">
            <label for="acc-correo">${i?"Correo institucional":"Correo personal"}</label>
            <input id="acc-correo" name="correo" type="email" value="${L(i?o:l)}" placeholder="${i?"tu@institucion.edu.pe":"tu@correo.com"}" />
            <p class="field__hint">${i?"Si cambias tu centro de estudios/institución, deberás adjuntar un documento válido que respalde el cambio.":"Puedes actualizar tu correo personal."}</p>
          </div>

          <div class="field">
            <label for="acc-telefono">Teléfono</label>
            <input id="acc-telefono" name="telefono" type="tel" value="${L(t.telefono||"")}" placeholder="Ej. +51 999 999 999" />
          </div>

          ${i?`
          <div class="field-row">
            <div class="field">
              <label for="acc-universidad">Universidad</label>
              <input id="acc-universidad" name="universidad" type="text" value="${L(t.universidad||"")}" placeholder="Ej. Universidad Nacional" />
            </div>
            <div class="field">
              <label for="acc-semestre">Semestre</label>
              <input id="acc-semestre" name="semestre" type="text" value="${L(t.semestre||"")}" placeholder="Ej. 5to" />
            </div>
          </div>
          <div class="field" id="acc-doc-wrap" ${t.institucionCambioDoc?"":"hidden"}>
            <label for="acc-doc">Documento que respalda el cambio de institución</label>
            <input id="acc-doc" name="docInstitucion" type="file" accept=".pdf,image/*,.jpg,.jpeg,.png,.webp" />
            <p class="field__hint" id="acc-doc-hint">${t.institucionCambioDoc?"Documento cargado: <strong>"+L(t.institucionCambioDoc.nombre||"archivo")+"</strong>. Puedes reemplazarlo si cambiaste de institución.":"Adjunta un documento válido si cambias de centro de estudios/institución."}</p>
          </div>
          `:""}

          <div class="field">
            <label for="acc-codigo-usuario">Código de usuario</label>
            <input id="acc-codigo-usuario" type="text" value="${L(s)}" disabled />
            <p class="field__hint field__hint--warn"><strong>No compartas este código.</strong> Sirve para pagos y recuperación de contraseña.</p>
          </div>

          ${i?"":`
          <div class="field">
            <label for="acc-codigo-colegio">Código de colegio</label>
            <input id="acc-codigo-colegio" type="text" value="${L(t.codigoColegio||"No registrado")}" disabled />
            <p class="field__hint">Este código no es modificable. Si necesitas actualizarlo, contacta al soporte (pendiente de flujo con servidor).</p>
          </div>
          `}

          <p class="auth__error" data-acc-err hidden></p>

          <div class="lib-form__actions">
            <button type="submit" class="btn btn--primary">Guardar</button>
          </div>
        </form>
      </section>
    </div>
  `;let c=r,d=os[0],h=t.institucionCambioDoc||null;const u=String(t.universidad||"").trim(),p=n.querySelector("#acc-photo-preview"),v=n.querySelector("#acc-photo-note");function S(x){var P;c=x||"",x?p.innerHTML='<img src="'+L(x)+'" alt="Foto de perfil" />':p.innerHTML='<span class="account-photo__placeholder">'+L((((P=At())==null?void 0:P.nombre)||"?").trim().charAt(0).toUpperCase()||"?")+"</span>",v.textContent=x?"Imagen lista para guardarse (almacenamiento local).":"Aún no tienes foto. Puedes subir una o crear un avatar."}n.querySelector("#acc-foto-input").addEventListener("change",async x=>{const P=x.target.files&&x.target.files[0];if(P){if(!P.type.startsWith("image/")){se("Selecciona una imagen válida.","error");return}if(P.size>2*1024*1024){se("La imagen debe pesar máximo 2 MB.","error");return}try{const E=await ed(P);S(E)}catch{se("No se pudo cargar la imagen.","error")}}});const g=n.querySelector("#acc-avatar-maker");n.querySelector("#acc-avatar-toggle").addEventListener("click",()=>{g.hidden=!g.hidden}),n.querySelectorAll("[data-avatar-color]").forEach(x=>{x.addEventListener("click",()=>{var E;d=x.getAttribute("data-avatar-color")||os[0],n.querySelectorAll("[data-avatar-color]").forEach(D=>D.classList.toggle("is-active",D===x));const P=Qc(((E=At())==null?void 0:E.nombre)||"N",d);S(P)})}),n.querySelector("#acc-avatar-apply").addEventListener("click",()=>{var P,E;const x=Qc(((P=n.querySelector("#acc-nombre"))==null?void 0:P.value)||((E=At())==null?void 0:E.nombre)||"N",d);S(x),g.hidden=!0,se("Avatar listo. Guarda para aplicar los cambios.","ok")});const f=n.querySelector("#acc-universidad"),C=n.querySelector("#acc-doc-wrap"),R=n.querySelector("#acc-doc"),b=n.querySelector("#acc-doc-hint");function M(){if(!f||!C)return;const x=String(f.value||"").trim()!==u&&String(f.value||"").trim()!=="";C.hidden=!x&&!h,b&&(b.innerHTML=x?"Cambiaste tu universidad/centro de estudios. Adjunta un <strong>documento válido</strong> que respalde el cambio para poder guardarlo.":h?"Documento cargado: <strong>"+L(h.nombre||"archivo")+"</strong>.":"Adjunta un documento válido si cambias de centro de estudios/institución.")}f&&(f.addEventListener("input",M),M()),R&&R.addEventListener("change",async x=>{const P=x.target.files&&x.target.files[0];if(!P)return;if(P.size>3*1024*1024){se("El documento debe pesar máximo 3 MB.","error"),R.value="";return}let E="";try{E=await ed(P)}catch{E=""}h={nombre:P.name,tipo:P.type||"archivo",tamano:P.size,fecha:new Date().toISOString(),dataUrl:E},se("Documento adjuntado localmente. Queda pendiente la verificación en servidor.","info"),M()});const A=n.querySelector("#account-form"),w=n.querySelector("[data-acc-err]"),m=x=>{w.textContent=x||"",w.hidden=!x};A.addEventListener("submit",async x=>{x.preventDefault(),m("");const P=new FormData(A),E=String(P.get("nombre")||"").trim(),D=String(P.get("correo")||"").trim(),I=String(P.get("telefono")||"").trim(),V=String(P.get("universidad")||"").trim(),U=String(P.get("semestre")||"").trim();if(!E)return m("El nombre no puede estar vacío.");if(!D||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D))return m("Ingresa un correo válido.");if(i&&!V)return m("La universidad es obligatoria.");if(i&&V!==u&&!h)return m("Para cambiar de centro de estudios/institución debes adjuntar un documento válido que respalde el cambio.");const q=At(),z=E!==q.nombre;if(z&&!Qp())return m("Tu nombre ya fue editado una vez y no puede modificarse nuevamente.");if(z){const de=await eh(E);if(!de||de.ok===!1)return m(de&&de.error||"No se pudo actualizar el nombre.");ef()}const J=hn(),ne={foto:c,telefono:I,codigoUsuario:J.codigoUsuario||s,codigoColegio:J.codigoColegio||""};i?(ne.correoInstitucional=D,ne.universidad=V,ne.semestre=U,V!==u&&h?ne.institucionCambioDoc={nombre:h.nombre,tipo:h.tipo,tamano:h.tamano,fecha:h.fecha,dataUrl:h.dataUrl||null}:ne.institucionCambioDoc=J.institucionCambioDoc||null):(ne.correoPersonal=D,ne.correoInstitucional=J.correoInstitucional||"",ne.universidad=J.universidad||"",ne.semestre=J.semestre||"");const he=Array.isArray(J.historialCuenta)?J.historialCuenta.slice():[];he.unshift({id:"hist_"+Date.now(),fecha:new Date().toISOString(),tipo:"perfil",detalle:z?"Se actualizó nombre y datos de cuenta.":"Se guardaron cambios de Mi cuenta."}),ne.historialCuenta=he.slice(0,50),Yl(ne),se("Cambios guardados.","ok"),nE(),Pr()})}const td=Object.freeze(Object.defineProperty({__proto__:null,render:tg},Symbol.toStringTag,{value:"Module"})),nd=[{id:"aspecto",label:"Aspecto"},{id:"historial",label:"Historial"},{id:"idioma",label:"Idioma"},{id:"notificaciones",label:"Notificaciones"}];function Fi(n){if(!At())return;let t=n.__cfgSection||"aspecto";nd.some(c=>c.id===t)||(t="aspecto");const i=Nn(),a=sh(),s=i.theme||"auto",r=Number(i.fontScale)||100,o=i.fontFamily||"default",l=[{key:"auto",nombre:"Automático",desc:"Sigue la preferencia del sistema"},{key:"light",nombre:"Claro",desc:"Paleta clara de NurseCore"},{key:"dark",nombre:"Oscuro",desc:"Paleta oscura para la noche"}];n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Configuración</span>
      <h1>Ajustes</h1>
      <p>Personaliza la experiencia de tu cuenta.</p>
    </div>

    <div class="config-layout">
      <aside class="config-nav stu-panel">
        <h2 class="h2-inline">Secciones</h2>
        <div class="config-nav__list">
          ${nd.map(c=>`
            <button type="button" class="config-nav__item ${c.id===t?"is-active":""}" data-cfg-section="${c.id}">
              <span>${c.label}</span>
            </button>`).join("")}
        </div>
      </aside>

      <div class="config-content">
        ${t==="aspecto"?ng(s,a,r,o,l):""}
        ${t==="historial"?ig():""}
        ${t==="idioma"?ag(i):""}
        ${t==="notificaciones"?sg(i):""}
      </div>
    </div>
  `,n.querySelectorAll("[data-cfg-section]").forEach(c=>{c.addEventListener("click",()=>{n.__cfgSection=c.dataset.cfgSection,Fi(n)})}),t==="aspecto"&&rg(n),t==="historial"&&og(n),t==="idioma"&&lg(n),t==="notificaciones"&&cg(n)}function ng(n,e,t,i,a){var r;const s=Object.keys(kt);return`
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Aspecto</h2>
        <span class="stu-hint" data-tema-actual>${L(((r=a.find(o=>o.key===n))==null?void 0:r.nombre)||"Automático")}</span>
      </div>

      <h3 class="stu-subhead" style="margin-top:0">Modo oscuro / claro</h3>
      <div class="theme-opts" data-theme-opts>
        ${a.map(o=>`
          <button type="button" class="theme-opt${o.key===n?" is-active":""}" data-theme="${o.key}">
            <span class="theme-opt__swatch theme-opt__swatch--${o.key}" aria-hidden="true"></span>
            <div>
              <strong>${o.nombre}</strong>
              <small>${o.desc}</small>
            </div>
          </button>`).join("")}
      </div>

      <h3 class="stu-subhead">Paleta</h3>
      <p class="stu-hint">Elige una combinación por defecto o crea la tuya.</p>
      <div class="pal-grid" data-pal-grid>
        ${s.map(o=>`
          <button type="button" class="pal-sw${(e.preset||"petrol")===o?" is-active":""}" data-pal="${o}" style="--sw-a:${kt[o].accent};--sw-b:${kt[o].accent2}">
            <span class="pal-sw__dot" aria-hidden="true"></span>
            <small>${kt[o].nombre}</small>
          </button>`).join("")}
      </div>

      <h3 class="stu-subhead">Paleta personalizada</h3>
      <div class="field-row">
        <div class="field">
          <label for="pal-a">Color principal</label>
          <span class="pal-pick">
            <input type="color" id="pal-a" data-pal-a value="${(e.accent||kt.petrol.accent).toUpperCase()}" />
            <code data-pal-a-hex>${(e.accent||kt.petrol.accent).toUpperCase()}</code>
          </span>
        </div>
        <div class="field">
          <label for="pal-b">Color cálido</label>
          <span class="pal-pick">
            <input type="color" id="pal-b" data-pal-b value="${(e.accent2||kt.petrol.accent2).toUpperCase()}" />
            <code data-pal-b-hex>${(e.accent2||kt.petrol.accent2).toUpperCase()}</code>
          </span>
        </div>
      </div>
      <button type="button" class="btn btn--ghost btn--sm" data-pal-restore>Restablecer paleta por defecto</button>

      <h3 class="stu-subhead">Tamaño y tipo</h3>
      <div class="field-row">
        <div class="field">
          <label for="cfg-font-size">Tamaño de letra: <strong data-font-size-value>${t}%</strong></label>
          <input id="cfg-font-size" type="range" min="90" max="125" step="5" value="${t}" />
        </div>
        <div class="field">
          <label for="cfg-font-family">Tipo de fuente</label>
          <select id="cfg-font-family">
            <option value="default" ${i==="default"?"selected":""}>Predeterminada (NurseCore)</option>
            <option value="sans" ${i==="sans"?"selected":""}>Sans (IBM Plex Sans)</option>
            <option value="serif" ${i==="serif"?"selected":""}>Serif (Georgia)</option>
            <option value="mono" ${i==="mono"?"selected":""}>Monoespaciada (IBM Plex Mono)</option>
          </select>
        </div>
      </div>
    </section>

    <section class="stu-panel">
      <h2 class="h2-inline">Datos y respaldo</h2>
      <p class="muted">${On()?"Tus datos se guardan en la base de datos de NurseCore y este navegador guarda una copia de trabajo. Descarga una copia de seguridad o restaura un respaldo anterior en JSON.":"Tus datos se guardan en este navegador (IndexedDB/localStorage). Descarga una copia de seguridad o restaura un respaldo anterior en JSON."}</p>
      <div class="cfg-data-actions">
        <button type="button" class="btn btn--primary btn--sm" data-export>Exportar mis datos</button>
        <label class="btn btn--ghost btn--sm">
          Importar respaldo
          <input type="file" accept="application/json,.json" data-import hidden />
        </label>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-import-clear>Restablecer todo</button>
      </div>
    </section>
  `}function ig(n){const e=hn(),t=Array.isArray(e.historialCuenta)?e.historialCuenta:[],i=zo().slice(0,15);let a=[];try{a=(jt()||[]).slice(0,10)}catch{a=[]}return`
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Historial</h2>
        <span class="stu-hint">Base conectada al almacenamiento local de la app</span>
      </div>
      <p class="muted">Aquí verás actividad reciente de tu cuenta y uso dentro de NurseCore. La sincronización completa con servidor queda pendiente para eventos avanzados.</p>

      <h3 class="stu-subhead">Actividad de cuenta</h3>
      ${t.length?`<ul class="cfg-history-list">${t.slice(0,10).map(s=>`
        <li class="cfg-history-item">
          <strong>${L(s.detalle||s.tipo||"Actividad")}</strong>
          <span>${s.fecha?new Date(s.fecha).toLocaleString("es-PE"):""}</span>
        </li>`).join("")}</ul>`:'<p class="muted">Aún no hay actividad de cuenta registrada.</p>'}

      <h3 class="stu-subhead">Búsquedas recientes</h3>
      ${i.length?`<ul class="cfg-history-list">${i.map(s=>`
        <li class="cfg-history-item">
          <strong>${L(s.query)}</strong>
          <span>${s.fecha?new Date(s.fecha).toLocaleString("es-PE"):""}</span>
        </li>`).join("")}</ul>`:'<p class="muted">Todavía no hay búsquedas registradas.</p>'}
      ${i.length?'<button type="button" class="btn btn--ghost btn--sm" data-clear-history>Limpiar historial de búsquedas</button>':""}

      <h3 class="stu-subhead">Registros recientes</h3>
      ${a.length?`<ul class="cfg-history-list">${a.map(s=>`
        <li class="cfg-history-item">
          <strong>${L(s.titulo||s.tipo||"Registro")}</strong>
          <span>${L(s.fecha||"")}</span>
        </li>`).join("")}</ul>`:'<p class="muted">No hay registros clínicos/actividad reciente para mostrar.</p>'}
    </section>
  `}function ag(n){const e=n.langApp||n.lang||"es",t=n.langChat||"es",i=n.langNotif||"es",a=(r,o)=>`<option value="${r}">${o}</option>`,s=`
    ${a("es","Español")}
    ${a("en","English")}
  `;return`
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Idioma</h2>
        <span class="stu-hint">Preferencias guardadas por cuenta</span>
      </div>
      <p class="muted">El idioma de la app se aplica al guardar. Los idiomas de chat IA y notificaciones quedan guardados y listos para conectarse cuando esos módulos los consuman.</p>

      <div class="field">
        <label for="cfg-lang-app">Idioma de la app</label>
        <select id="cfg-lang-app">${s.replace(`value="${e}"`,`value="${e}" selected`)}</select>
      </div>
      <div class="field">
        <label for="cfg-lang-chat">Idioma del chat IA</label>
        <select id="cfg-lang-chat">${s.replace(`value="${t}"`,`value="${t}" selected`)}</select>
      </div>
      <div class="field">
        <label for="cfg-lang-notif">Idioma de notificaciones</label>
        <select id="cfg-lang-notif">${s.replace(`value="${i}"`,`value="${i}" selected`)}</select>
      </div>

      <button type="button" class="btn btn--primary btn--sm" data-save-langs>Guardar idioma</button>
    </section>
  `}function sg(n){const e=n.notifications||{primary:{},secondary:{}},t=e.primary||{},i=e.secondary||{},a=(s,r,o,l)=>`
    <label class="cfg-toggle">
      <div class="cfg-toggle__text">
        <strong>${r}</strong>
        <small>${o}</small>
      </div>
      <input type="checkbox" id="${s}" ${l?"checked":""} />
    </label>`;return`
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Notificaciones</h2>
        <span class="stu-hint">Estructura local lista para preferencias</span>
      </div>
      <p class="muted">Configura tus preferencias. El guardado es local por cuenta; el envío push/servidor queda pendiente de integración.</p>

      <h3 class="stu-subhead">Primario</h3>
      <div class="cfg-toggle-list">
        ${a("n-p-enabled","Activar notificaciones primarias","Avisos importantes de la cuenta y del uso diario.",t.enabled!==!1)}
        ${a("n-p-recordatorios","Recordatorios","Recordatorios y tareas pendientes.",t.recordatorios!==!1)}
        ${a("n-p-actualizaciones","Actualizaciones importantes","Cambios relevantes dentro de NurseCore.",t.actualizaciones!==!1)}
        ${a("n-p-cuenta","Seguridad y cuenta","Avisos sobre cuenta, acceso y cambios importantes.",t.cuenta!==!1)}
      </div>

      <h3 class="stu-subhead">Secundario</h3>
      <div class="cfg-toggle-list">
        ${a("n-s-enabled","Activar notificaciones secundarias","Comunicaciones opcionales y recomendaciones.",!!i.enabled)}
        ${a("n-s-promociones","Novedades y promociones","Comunicaciones promocionales (opcional).",!!i.promociones)}
        ${a("n-s-consejos","Consejos y recomendaciones","Sugerencias de uso y bienestar.",i.consejos!==!1)}
      </div>

      <button type="button" class="btn btn--primary btn--sm" data-save-notifs>Guardar notificaciones</button>
    </section>

    <section class="stu-panel">
      <h2 class="h2-inline">Sesión</h2>
      <p class="muted">Vas a cerrar tu sesión en este navegador. Tus datos permanecen guardados.</p>
      <button type="button" class="btn btn--danger-ghost" id="cfg-logout">Cerrar sesión</button>
    </section>
  `}function rg(n){var l,c,d,h;n.querySelectorAll("[data-theme]").forEach(u=>{u.addEventListener("click",()=>{em(u.dataset.theme),n.querySelectorAll("[data-theme]").forEach(v=>v.classList.toggle("is-active",v===u));const p=n.querySelector("[data-tema-actual]");p&&(p.textContent=u.querySelector("strong").textContent),se("Tema actualizado.","ok")})}),n.querySelectorAll("[data-pal]").forEach(u=>{u.addEventListener("click",()=>{const p=u.dataset.pal;Wc({preset:p,accent:kt[p].accent,accent2:kt[p].accent2}),Fi(n),se(`Paleta "${kt[p].nombre}" aplicada.`,"ok")})});const e=n.querySelector("[data-pal-a]"),t=n.querySelector("[data-pal-b]"),i=n.querySelector("[data-pal-a-hex]"),a=n.querySelector("[data-pal-b-hex]");[e,t].forEach(u=>{u&&(u.addEventListener("input",()=>{rh(e.value,t.value),i.textContent=e.value.toUpperCase(),a.textContent=t.value.toUpperCase()}),u.addEventListener("change",()=>{Wc({preset:"custom",accent:e.value,accent2:t.value}),Fi(n),se("Paleta personalizada guardada.","ok")}))}),(l=n.querySelector("[data-pal-restore]"))==null||l.addEventListener("click",()=>{Jf(),Fi(n),se("Paleta restablecida a la de NurseCore.","info")});const s=n.querySelector("#cfg-font-size"),r=n.querySelector("[data-font-size-value]");s==null||s.addEventListener("input",()=>{const u=Number(s.value)||100;r&&(r.textContent=u+"%"),$i({...Nn(),fontScale:u}),xi()}),(c=n.querySelector("#cfg-font-family"))==null||c.addEventListener("change",u=>{$i({...Nn(),fontFamily:u.target.value}),xi(),se("Tipo de fuente actualizado.","ok")}),(d=n.querySelector("[data-export]"))==null||d.addEventListener("click",()=>{const u=vf(),p=new Blob([JSON.stringify(u,null,2)],{type:"application/json"}),v=URL.createObjectURL(p),S=document.createElement("a");S.href=v,S.download=`nursecore-respaldo-${new Date().toISOString().slice(0,10)}.json`,document.body.appendChild(S),S.click(),S.remove(),URL.revokeObjectURL(v),se("Respaldo descargado.","ok")});const o=n.querySelector("[data-import]");o==null||o.addEventListener("change",async()=>{const u=o.files&&o.files[0];if(u)try{const p=await u.text(),v=JSON.parse(p),S=await _f(v);await Vf(),se(`Respaldo restaurado (${S} secciones).`,"ok"),Fi(n)}catch{se("El archivo de respaldo no es válido.","error")}finally{o.value=""}}),(h=n.querySelector("[data-import-clear]"))==null||h.addEventListener("click",async()=>{const u=On()?"Esto borrará todos tus datos en el servidor y en este navegador, y no se puede deshacer. ¿Continuar?":"Esto borrará todos tus datos en este navegador y no se puede deshacer. ¿Continuar?";window.confirm(u)&&(await Hf(),bf(),window.location.hash="/login",window.location.reload())})}function og(n){var e;(e=n.querySelector("[data-clear-history]"))==null||e.addEventListener("click",()=>{Zp(),se("Historial de búsquedas limpiado.","info"),Fi(n)})}function lg(n){var e;(e=n.querySelector("[data-save-langs]"))==null||e.addEventListener("click",()=>{var s,r,o;const t=((s=n.querySelector("#cfg-lang-app"))==null?void 0:s.value)||"es",i=((r=n.querySelector("#cfg-lang-chat"))==null?void 0:r.value)||"es",a=((o=n.querySelector("#cfg-lang-notif"))==null?void 0:o.value)||"es";$i({...Nn(),langApp:t,lang:t,langChat:i,langNotif:a}),xi(),se("Idiomas guardados. (Idioma de chat IA y notificaciones quedan listos para módulos que los consuman.)","ok")})}function cg(n){var e,t;(e=n.querySelector("[data-save-notifs]"))==null||e.addEventListener("click",()=>{var i,a,s,r,o,l,c;$i({...Nn(),notifications:{primary:{enabled:!!((i=n.querySelector("#n-p-enabled"))!=null&&i.checked),recordatorios:!!((a=n.querySelector("#n-p-recordatorios"))!=null&&a.checked),actualizaciones:!!((s=n.querySelector("#n-p-actualizaciones"))!=null&&s.checked),cuenta:!!((r=n.querySelector("#n-p-cuenta"))!=null&&r.checked)},secondary:{enabled:!!((o=n.querySelector("#n-s-enabled"))!=null&&o.checked),promociones:!!((l=n.querySelector("#n-s-promociones"))!=null&&l.checked),consejos:!!((c=n.querySelector("#n-s-consejos"))!=null&&c.checked)}}}),se("Preferencias de notificaciones guardadas.","ok")}),(t=n.querySelector("#cfg-logout"))==null||t.addEventListener("click",()=>{nc(),se("Sesión cerrada. ¡Hasta pronto!","info"),window.location.hash="/login"})}const jr=Object.freeze(Object.defineProperty({__proto__:null,render:Fi},Symbol.toStringTag,{value:"Module"}));function dg(){const n=new Date,e=t=>String(t).padStart(2,"0");return`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`}function ug(n){let e=0;for(let t=0;t<n.length;t++)e=(e<<5)-e+n.charCodeAt(t)|0;return Math.abs(e)}function id(n){if(!n)return"Todo el día";const[e,t]=n.split(":"),i=Number(e),a=i>=12?"PM":"AM";return`${i%12===0?12:i%12}:${t} ${a}`}function mi(n){const e=String(n||"").toLowerCase();return e==="alta"||e==="high"?"alta":e==="baja"||e==="low"?"baja":"media"}function ad(n){const e=mi(n);return e==="alta"?"Prioritaria":e==="baja"?"Baja":"Secundaria"}function Yr(n){const[e,t,i]=String(n||"").split("-").map(Number);return!e||!t||!i?n||"":`${i} ${["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"][t-1]}`}const Xa=[{titulo:"Lavado de manos",texto:"La higiene de manos puede prevenir una gran parte de las infecciones asociadas a la atención en salud."},{titulo:"Signos vitales",texto:"La frecuencia respiratoria es uno de los signos más sensibles para detectar deterioro clínico temprano."},{titulo:"Seguridad del paciente",texto:"Identificar correctamente al paciente (al menos dos identificadores) reduce errores de medicación y procedimientos."},{titulo:"Hidratación",texto:"La valoración hídrica incluye ingesta, egresos, peso y signos clínicos, no solo la sed."},{titulo:"Sueño y aprendizaje",texto:"Dormir bien consolida la memoria: estudiar y descansar mejora la retención más que estudiar sin pausa."}],sd=[{id:"c1",pregunta:"¿Cuál es el rango normal de frecuencia cardíaca en un adulto en reposo?",opciones:["40-60 lpm","60-100 lpm","100-120 lpm"],correcta:1,explicacion:"En adultos, el rango habitual en reposo es 60-100 lpm."},{id:"c2",pregunta:'¿Qué significa el "5to correcto" en administración de medicamentos?',opciones:["Hora correcta","Paciente correcto","Registro/documentación correcta"],correcta:2,explicacion:"Los 5 correctos: paciente, medicamento, dosis, vía y hora. La documentación se incluye como correcto adicional."},{id:"c3",pregunta:"La escala de Glasgow evalúa:",opciones:["Dolor, pulso y respiración","Respuesta ocular, verbal y motora","Presión arterial y temperatura"],correcta:1,explicacion:"Glasgow valora apertura ocular, respuesta verbal y respuesta motora."},{id:"c4",pregunta:"¿Cuál es una medida clave para prevenir úlceras por presión?",opciones:["Cambios posturales regulares","Restringir líquidos","Evitar movilización"],correcta:0,explicacion:"Los cambios posturales y la valoración de riesgo (Braden) son medidas preventivas clave."},{id:"c5",pregunta:"¿Qué valor de IMC se considera rango habitual en adultos?",opciones:["18.5 a 24.9","25 a 29.9","30 a 34.9"],correcta:0,explicacion:"En adultos, 18.5–24.9 se considera rango habitual (interpretar con contexto clínico)."}],hg=[{id:"r1",nombre:"Simulador avanzado (24 h)",costo:30,desc:"Acceso temporal a escenarios premium."},{id:"r2",nombre:"Pack de guías (24 h)",costo:20,desc:"Acceso temporal a contenido destacado."},{id:"r3",nombre:"Insignia de perfil",costo:10,desc:"Insignia visual local en tu perfil."}],rd=["Cada pequeño avance cuenta. Hoy también estás construyendo tu futuro profesional.","Estudiar enfermería es aprender a cuidar con ciencia y humanidad.","No tienes que saberlo todo hoy; tienes que seguir aprendiendo.","Tu esfuerzo de hoy será la seguridad de un paciente mañana.","Respira, enfócate en un paso a la vez. Vas bien."];function pg(n){return{"🙂":"Genial","😊":"Bien","😐":"Neutro","😰":"Estresado","😢":"Triste","😵":"Agotado"}[n]||"Sin registro"}function fg(n){var Q,pe,re,Le,ze,Fe,tt,$e;const e=At();if(!e)return;const t=(e.nombre||"Estudiante").trim().split(/\s+/)[0],i=dg(),a=ug(i),s=Xa[a%Xa.length],r=rd[a%rd.length],o=sd[a%sd.length],c=Vo().solvedDate===i,d=rs(),h=Sf(),u=us();ni();const p=ju(),v=Kn(),S=Ra(),g=pf(),f=v.length,C=v.filter(k=>k.estudiada||(Number(k.repasos)||0)>0).length,R=[{label:"Casos clínicos",value:Math.min(100,Math.round(u.length/10*100)),detail:`${u.length}/10`},{label:"Prácticas (horas)",value:Math.min(100,Math.round(S/100*100)),detail:`${S}/100 h`},{label:"Flashcards repasadas",value:f?Math.round(C/f*100):0,detail:`${C}/${f||0}`},{label:"Evaluaciones",value:Math.min(100,Math.round(p.length/5*100)),detail:g==null?`${p.length} reg.`:`Prom. ${g.toFixed(1)}`}],b=gr().find(k=>k.fecha===i)||null;function M(){return Wn().filter(k=>k.fecha===i).sort((k,X)=>{const K=mi(k.prioridad)==="alta"?0:1,oe=mi(X.prioridad)==="alta"?0:1;return K-oe||(k.hora||"").localeCompare(X.hora||"")})}function A(){const k=M(),X=k.filter(me=>mi(me.prioridad)==="alta"),K=k.filter(me=>mi(me.prioridad)!=="alta"),oe=n.__showSecAgenda===!0,ie=me=>me.map(ce=>`
      <li class="agenda-compact__item ${mi(ce.prioridad)==="alta"?"is-prio":""}" data-open-event="${L(ce.id)}">
        <div class="agenda-compact__time">
          <strong>${L(id(ce.hora))}</strong>
          <span>${L(Yr(ce.fecha))}</span>
        </div>
        <div class="agenda-compact__body">
          <strong>${L(ce.titulo)}</strong>
          <span>${L(ce.tipo||"Evento")}${ce.lugar?` · ${L(ce.lugar)}`:""}</span>
        </div>
        <span class="stu-event__prio stu-event__prio--${mi(ce.prioridad)}">${ad(ce.prioridad)}</span>
      </li>`).join("");return`
      <div class="agenda-compact">
        <div class="agenda-compact__top">
          <p class="agenda-compact__date">Hoy · ${L(Yr(i))}</p>
        </div>
        ${X.length?`<p class="agenda-group__label agenda-group__label--prio">Prioritarias de hoy</p><ul class="agenda-compact__list">${ie(X)}</ul>`:""}
        ${K.length?`
          <button type="button" class="stu-inline-link" id="agenda-toggle-sec">${oe?"Ocultar":"Ver"} secundarias (${K.length})</button>
          ${oe?`<ul class="agenda-compact__list">${ie(K)}</ul>`:""}`:""}
        ${k.length?"":'<p class="stu-hint">No tienes tareas para hoy. Usa <strong>+</strong> para agregar una.</p>'}
      </div>`}function w(){const k=vi().slice().sort((Ce,Oe)=>(Number(Oe.apoyos)||0)-(Number(Ce.apoyos)||0)||new Date(Oe.fecha)-new Date(Ce.fecha)),X=e.id||"anon",K=k.length,oe=K?Math.max(0,Math.min(Number(n.__communityIndex)||0,K-1)):0;n.__communityIndex=oe;const ie=k[oe],me=ie&&Array.isArray(ie.apoyadoPor)&&ie.apoyadoPor.includes(X),ce=ie&&Array.isArray(ie.comentarios)?ie.comentarios:[];return`
      <div class="community" id="community-root">
        <div class="community__compose">
          <textarea id="community-text" rows="2" placeholder="Comparte un aporte, duda o consejo con la comunidad..."></textarea>
          <div class="community__compose-actions">
            <span class="stu-hint">Se publica localmente (demo).</span>
            <button type="button" class="btn btn--primary btn--sm" id="community-post">Publicar</button>
          </div>
        </div>

        ${ie?`
        <div class="community__nav">
          <span class="stu-hint">Más apoyado #${oe+1} de ${K}</span>
          <span class="community__dots" aria-hidden="true">${k.map((Ce,Oe)=>`<span class="community__dot ${Oe===oe?"is-active":""}"></span>`).join("")}</span>
        </div>

        <article class="community-post community-post--featured community-post--fade" data-post-id="${L(ie.id)}">
          <div class="community-post__head">
            <strong>${L(ie.autor||"Comunidad")}</strong>
            <small>${L((ie.fecha||"").slice(0,10))}</small>
          </div>
          <p class="community-post__text">${L(ie.texto||"")}</p>
          <div class="community-post__actions">
            <button type="button" class="community-action ${me?"is-active":""}" data-support="${L(ie.id)}">▲ Apoyar <span>${Number(ie.apoyos)||0}</span></button>
            <button type="button" class="community-action" data-toggle-comments="${L(ie.id)}">💬 Comentar (${ce.length})</button>
          </div>
          <div class="community-comments" id="comments-${L(ie.id)}" hidden>
            ${ce.map(Ce=>`<div class="community-comment"><strong>${L(Ce.autor||"Usuario")}:</strong> <span>${L(Ce.texto||"")}</span></div>`).join("")||'<p class="stu-hint">Sin comentarios aún.</p>'}
            <div class="community-comment-form">
              <input type="text" id="comment-input-${L(ie.id)}" placeholder="Escribe un comentario..." />
              <button type="button" class="btn btn--ghost btn--sm" data-comment="${L(ie.id)}">Enviar</button>
            </div>
          </div>
        </article>`:'<p class="stu-hint">Aún no hay publicaciones. Sé el primero en compartir.</p>'}
      </div>`}n.innerHTML=`
    <div class="view-head view-head--row stu-dash-head">
      <div>
        <span class="eyebrow">Panel estudiantil</span>
        <h1>Hola, ${L(t)}</h1>
        <p>Tu progreso, tu agenda y tu bienestar en un solo lugar.</p>
      </div>
      <div class="stu-dash-head__actions">
        <button type="button" class="btn btn--ghost" id="dash-focus-search" title="Ir a consulta rápida">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          Consulta rápida
        </button>
        <a href="#/casos" class="btn btn--warm">Nueva simulación</a>
      </div>
    </div>

    <div class="stu-dash-grid-v2">
      <section class="stu-panel stu-card-estudios">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Estudios</h2>
          <span class="stu-hint">Progreso por módulo</span>
        </div>
        <div class="study-progress">
          ${R.map(k=>`
            <div class="study-progress__row">
              <div class="study-progress__meta"><span>${L(k.label)}</span><strong>${k.value}%</strong></div>
              <div class="study-progress__bar" role="progressbar" aria-valuenow="${k.value}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${k.value}%"></span></div>
              <small class="study-progress__detail">${L(k.detail)}</small>
            </div>`).join("")}
        </div>
      </section>

      <section class="stu-panel stu-card-agenda">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Agenda</h2>
          <button type="button" class="btn btn--warm btn--sm" id="agenda-add-btn">+</button>
        </div>
        <div id="agenda-compact-wrap">${A()}</div>
      </section>

      <section class="stu-panel stu-card-problem">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Resuelve el problema de hoy</h2>
          <span class="credits-pill">★ ${Number(d.saldo)||0} créditos</span>
        </div>
        <p class="stu-hint">Gana créditos y canjéalos por acceso temporal premium.</p>
        <div class="daily-challenge">
          <p class="daily-challenge__q">${L(o.pregunta)}</p>
          <div class="daily-challenge__opts">
            ${o.opciones.map((k,X)=>`<button type="button" class="daily-challenge__opt" data-ch-opt="${X}" ${c?"disabled":""}>${L(k)}</button>`).join("")}
          </div>
          <p class="daily-challenge__feedback" id="challenge-feedback" aria-live="polite">${c?`✅ Ya resolviste el reto de hoy. ${L(o.explicacion)}`:"Responde para ganar +10 créditos."}</p>
        </div>
        <details class="reward-box">
          <summary class="stu-inline-link">Canjear créditos (acceso premium)</summary>
          <div class="reward-list">
            ${hg.map(k=>`
              <div class="reward-item">
                <div><strong>${L(k.nombre)}</strong><small>${L(k.desc)}</small></div>
                <button type="button" class="btn btn--ghost btn--sm" data-redeem="${k.id}" data-cost="${k.costo}" data-name="${L(k.nombre)}">Canjear ${k.costo}</button>
              </div>`).join("")}
          </div>
          <p class="stu-hint">* Demo local: canje/acceso premium registrados en este dispositivo (pendiente backend).</p>
        </details>
      </section>

      <section class="stu-panel stu-card-culture">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Cultura general</h2>
          <button type="button" class="stu-inline-link" id="culture-next">Otro dato</button>
        </div>
        <p class="stu-hint">¿Sabías qué...?</p>
        <div class="culture-card" id="culture-card">
          <strong>${L(s.titulo)}</strong>
          <p>${L(s.texto)}</p>
        </div>
      </section>

      <section class="stu-panel stu-card-mood">
        <div class="stu-panel__head">
          <h2 class="h2-inline">State of mind</h2>
          <a href="#/estado-animo" class="stu-inline-link">Ver más</a>
        </div>
        <div class="mood-mini">
          <div class="mood-mini__state">
            <span class="mood-mini__emoji">${b?b.emoji||"🙂":"🌤️"}</span>
            <div>
              <strong>${b?L(pg(b.emoji)):"¿Cómo te sientes hoy?"}</strong>
              <small>${b?"Registrado hoy":"Aún no registras tu estado de hoy."}</small>
            </div>
          </div>
          <p class="mood-mini__quote">“${L(r)}”</p>
          <a href="#/estado-animo" class="btn btn--ghost btn--sm">Registrar estado de ánimo</a>
        </div>
      </section>

      <section class="stu-panel stu-card-news">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Noticias de la comunidad</h2>
          <span class="stu-hint">Más apoyadas por la comunidad</span>
        </div>
        <div id="community-wrap">${w()}</div>
      </section>

      <section class="stu-panel stu-card-profile">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Completa tu perfil</h2>
          <strong class="profile-pct">${h.percent}%</strong>
        </div>
        <div class="study-progress__bar" role="progressbar" aria-valuenow="${h.percent}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${h.percent}%"></span></div>
        <p class="stu-hint">${h.done}/${h.total} datos completados.</p>
        ${h.missing.length?`<ul class="profile-missing">${h.missing.slice(0,4).map(k=>`<li>${L(k.label)}</li>`).join("")}</ul>`:'<p class="profile-done">¡Perfil completo! 🎉</p>'}
        <p class="promo-note"><strong>Beneficio:</strong> completa tu perfil para recibir promociones y recomendaciones personalizadas.</p>
        <a href="#/cuenta" class="btn btn--primary btn--sm">Completar mi perfil</a>
      </section>
    </div>

    <div class="modal-overlay" id="dash-agenda-modal" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2>Nuevo evento</h2>
          <button type="button" class="modal__close" id="dash-agenda-close" aria-label="Cerrar">×</button>
        </div>
        <form id="dash-agenda-form" class="modal__body" novalidate>
          <div class="field"><label for="dash-ev-title">Título del evento *</label><input id="dash-ev-title" name="titulo" type="text" required placeholder="Ej. Clase de farmacología" /></div>
          <div class="field-row">
            <div class="field"><label for="dash-ev-date">Fecha *</label><input id="dash-ev-date" name="fecha" type="date" required /></div>
            <div class="field"><label for="dash-ev-time">Hora</label><input id="dash-ev-time" name="hora" type="time" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="dash-ev-type">Tipo</label><select id="dash-ev-type" name="tipo"><option>Clase</option><option>Práctica</option><option>Examen</option><option>Simulación</option><option>Turno</option><option>Reunión</option><option>Personal</option><option>Otro</option></select></div>
            <div class="field"><label for="dash-ev-prio">Prioridad</label><select id="dash-ev-prio" name="prioridad"><option value="alta">Alta (prioritaria)</option><option value="media" selected>Media</option><option value="baja">Baja</option></select></div>
          </div>
          <div class="field"><label for="dash-ev-place">Lugar <small>(opcional)</small></label><input id="dash-ev-place" name="lugar" type="text" placeholder="Hospital, aula, virtual..." /></div>
          <div class="field"><label for="dash-ev-note">Detalles <small>(opcional)</small></label><textarea id="dash-ev-note" name="nota" rows="3" placeholder="Indicaciones, temas, materiales..."></textarea></div>
          <p class="auth__error" id="dash-agenda-err" hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" id="dash-agenda-cancel">Cancelar</button>
          <button type="submit" class="btn btn--primary" form="dash-agenda-form">Guardar evento</button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" id="dash-event-detail" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 id="dash-detail-title">Detalle del evento</h2>
          <button type="button" class="modal__close" id="dash-detail-close" aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" id="dash-detail-body"></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" id="dash-detail-ok">Cerrar</button>
          <button type="button" class="btn btn--danger-ghost" id="dash-detail-delete">Eliminar</button>
        </div>
      </div>
    </div>
  `,(Q=n.querySelector("#dash-focus-search"))==null||Q.addEventListener("click",()=>{const k=document.querySelector("#quick-search");k?(k.focus(),k.scrollIntoView({behavior:"smooth",block:"center"})):se("Usa la barra de consulta rápida en la parte superior.","info")});const m=n.querySelector("#agenda-compact-wrap"),x=()=>{m&&(m.innerHTML=A(),P())};function P(){var k;(k=n.querySelector("#agenda-toggle-sec"))==null||k.addEventListener("click",()=>{n.__showSecAgenda=!n.__showSecAgenda,x()}),n.querySelectorAll("[data-open-event]").forEach(X=>X.addEventListener("click",()=>J(X.getAttribute("data-open-event"))))}P();const E=n.querySelector("#dash-agenda-modal"),D=n.querySelector("#dash-agenda-form"),I=n.querySelector("#dash-agenda-err"),V=()=>{D.reset(),n.querySelector("#dash-ev-date").value=i,I&&(I.hidden=!0,I.textContent=""),E.hidden=!1},U=()=>{E.hidden=!0};(pe=n.querySelector("#agenda-add-btn"))==null||pe.addEventListener("click",V),(re=n.querySelector("#dash-agenda-close"))==null||re.addEventListener("click",U),(Le=n.querySelector("#dash-agenda-cancel"))==null||Le.addEventListener("click",U),E==null||E.addEventListener("click",k=>{k.target===E&&U()}),D==null||D.addEventListener("submit",k=>{k.preventDefault();const X=new FormData(D),K=String(X.get("titulo")||"").trim(),oe=String(X.get("fecha")||"");if(!K||!oe){I&&(I.textContent="Completa el título y la fecha del evento.",I.hidden=!1);return}Gu({titulo:K,fecha:oe,hora:String(X.get("hora")||""),tipo:String(X.get("tipo")||"Clase"),prioridad:String(X.get("prioridad")||"media"),lugar:String(X.get("lugar")||"").trim(),nota:String(X.get("nota")||"").trim()}),U(),se("Evento agregado a tu agenda.","ok"),x()});const q=n.querySelector("#dash-event-detail");let z=null;function J(k){const X=Wn().find(K=>K.id===k);X&&(z=k,n.querySelector("#dash-detail-title").textContent=X.titulo||"Evento",n.querySelector("#dash-detail-body").innerHTML=`
      <dl class="stu-academic">
        <dt>Fecha</dt><dd>${L(Yr(X.fecha))}</dd>
        <dt>Hora</dt><dd>${L(id(X.hora))}</dd>
        <dt>Tipo</dt><dd>${L(X.tipo||"Evento")}</dd>
        <dt>Prioridad</dt><dd><span class="stu-event__prio stu-event__prio--${mi(X.prioridad)}">${ad(X.prioridad)}</span></dd>
        <dt>Lugar</dt><dd>${X.lugar?L(X.lugar):"—"}</dd>
        <dt>Detalles</dt><dd>${X.nota?L(X.nota):"Sin detalles adicionales."}</dd>
      </dl>`,q.hidden=!1)}const ne=()=>{q.hidden=!0,z=null};(ze=n.querySelector("#dash-detail-close"))==null||ze.addEventListener("click",ne),(Fe=n.querySelector("#dash-detail-ok"))==null||Fe.addEventListener("click",ne),q==null||q.addEventListener("click",k=>{k.target===q&&ne()}),(tt=n.querySelector("#dash-detail-delete"))==null||tt.addEventListener("click",()=>{z&&(Ho(z),ne(),se("Evento eliminado.","info"),x())}),n.querySelectorAll("[data-ch-opt]").forEach(k=>{k.addEventListener("click",()=>{if(Vo().solvedDate===i)return;const K=Number(k.getAttribute("data-ch-opt"))===o.correcta,oe=n.querySelector("#challenge-feedback");if(n.querySelectorAll("[data-ch-opt]").forEach(ie=>{ie.disabled=!0,ie.classList.toggle("is-correct",Number(ie.getAttribute("data-ch-opt"))===o.correcta),ie.classList.toggle("is-wrong",ie===k&&!K)}),K){yf(10,"Reto diario"),$c({lastDate:i,solvedDate:i,lastResult:"ok"}),oe&&(oe.textContent=`✅ ¡Correcto! +10 créditos. ${o.explicacion}`);const ie=n.querySelector(".credits-pill");ie&&(ie.textContent=`★ ${rs().saldo} créditos`),se("+10 créditos ganados.","ok")}else $c({lastDate:i,lastResult:"fail"}),oe&&(oe.textContent=`Casi. ${o.explicacion} (Vuelve mañana para un nuevo reto.)`),se("Respuesta incorrecta. Intenta mañana.","info")})}),n.querySelectorAll("[data-redeem]").forEach(k=>{k.addEventListener("click",()=>{const X=Number(k.getAttribute("data-cost")),K=k.getAttribute("data-name")||"Recompensa",oe=xf(X,K);if(!oe.ok){se(oe.error||"No se pudo canjear.","error");return}const ie=n.querySelector(".credits-pill");ie&&(ie.textContent=`★ ${rs().saldo} créditos`),se(`Canje realizado: ${K}. Acceso temporal registrado (demo local).`,"ok")})});let he=a%Xa.length;($e=n.querySelector("#culture-next"))==null||$e.addEventListener("click",()=>{he=(he+1)%Xa.length;const k=Xa[he],X=n.querySelector("#culture-card");X&&(X.innerHTML=`<strong>${L(k.titulo)}</strong><p>${L(k.texto)}</p>`)});const de=n.querySelector("#community-wrap"),Se=()=>{n.__communityTimer&&(clearInterval(n.__communityTimer),n.__communityTimer=null)},qe=()=>{Se(),!(vi().length<=1)&&(n.__communityPaused||(n.__communityTimer=setInterval(()=>{if(!n.isConnected){Se();return}const X=vi();if(X.length<=1){Se();return}const K=Math.max(0,Math.min(Number(n.__communityIndex)||0,X.length-1));n.__communityIndex=(K+1)%X.length,ot()},5e3)))},ot=(k={})=>{Se(),de&&(de.innerHTML=w(),Je())};function Je(){var ie;const k=n.querySelector("#community-root"),X=()=>{n.__communityPaused=!0,Se()},K=()=>{const me=document.activeElement;k&&me&&k.contains(me)&&(me.tagName==="TEXTAREA"||me.tagName==="INPUT")||k&&k.querySelector(".community-comments:not([hidden])")||(n.__communityPaused=!1,qe())};(ie=n.querySelector("#community-post"))==null||ie.addEventListener("click",()=>{const me=n.querySelector("#community-text"),ce=String((me==null?void 0:me.value)||"").trim();if(!ce){se("Escribe un mensaje para publicar.","error");return}Mf({autor:e.nombre||"Estudiante",texto:ce}),n.__communityIndex=0,n.__communityPaused=!1,se("Publicado en la comunidad.","ok"),ot()}),n.querySelectorAll("[data-support]").forEach(me=>me.addEventListener("click",()=>{const ce=me.getAttribute("data-support");Ef(ce,e.id||"anon");const Ce=vi().slice().sort((N,nt)=>(Number(nt.apoyos)||0)-(Number(N.apoyos)||0)||new Date(nt.fecha)-new Date(N.fecha)),Oe=Ce.findIndex(N=>N.id===ce);n.__communityIndex=Oe>=0?Oe:Math.min(Number(n.__communityIndex)||0,Math.max(0,Ce.length-1)),ot()})),n.querySelectorAll("[data-toggle-comments]").forEach(me=>me.addEventListener("click",()=>{const ce=n.querySelector(`#comments-${CSS.escape(me.getAttribute("data-toggle-comments"))}`);if(ce)if(ce.hidden=!ce.hidden,ce.hidden)K();else{X();const Ce=ce.querySelector("input");Ce&&Ce.focus()}})),n.querySelectorAll("[data-comment]").forEach(me=>me.addEventListener("click",()=>{const ce=me.getAttribute("data-comment"),Ce=n.querySelector(`#comment-input-${CSS.escape(ce)}`),Oe=String((Ce==null?void 0:Ce.value)||"").trim();if(!Oe)return;Af(ce,{autor:e.nombre||"Estudiante",texto:Oe});const nt=vi().slice().sort((T,_)=>(Number(_.apoyos)||0)-(Number(T.apoyos)||0)||new Date(_.fecha)-new Date(T.fecha)).findIndex(T=>T.id===ce);n.__communityIndex=nt>=0?nt:0,n.__communityPaused=!0,ot();const je=n.querySelector(`#comments-${CSS.escape(ce)}`);if(je){je.hidden=!1;const T=je.querySelector("input");T&&T.focus()}})),k&&(k.addEventListener("mouseenter",X),k.addEventListener("mouseleave",K),k.addEventListener("focusin",X),k.addEventListener("focusout",me=>{const ce=me.relatedTarget;ce&&k.contains(ce)||setTimeout(K,0)})),k&&k.querySelector(".community-comments:not([hidden])")||n.__communityPaused?X():qe()}Je()}const mg=Object.freeze(Object.defineProperty({__proto__:null,render:fg},Symbol.toStringTag,{value:"Module"})),od=Object.freeze(Object.defineProperty({__proto__:null,render:fh},Symbol.toStringTag,{value:"Module"}));/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const rc="185",Aa={ROTATE:0,DOLLY:1,PAN:2},va={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},gg=0,ld=1,vg=2,rr=1,_g=2,ns=3,Si=0,Wt=1,Tn=2,jn=0,Ta=1,cd=2,dd=3,ud=4,bg=5,Ii=100,yg=101,xg=102,Sg=103,Mg=104,Eg=200,Ag=201,Tg=202,wg=203,qo=204,Wo=205,Cg=206,Rg=207,Pg=208,Lg=209,Dg=210,Ig=211,Ng=212,Ug=213,Fg=214,Xo=0,jo=1,Yo=2,Ia=3,Zo=4,Ko=5,Jo=6,Qo=7,Sh=0,Og=1,kg=2,Rn=0,Mh=1,Eh=2,Ah=3,Th=4,wh=5,Ch=6,Rh=7,Ph=300,Gi=301,Na=302,Zr=303,Kr=304,Fr=306,el=1e3,Xn=1001,tl=1002,Nt=1003,Bg=1004,Is=1005,Bt=1006,Jr=1007,Oi=1008,nn=1009,Lh=1010,Dh=1011,hs=1012,oc=1013,Un=1014,wn=1015,Jn=1016,lc=1017,cc=1018,ps=1020,Ih=35902,Nh=35899,Uh=1021,Fh=1022,vn=1023,Qn=1026,ki=1027,Oh=1028,dc=1029,qi=1030,uc=1031,hc=1033,or=33776,lr=33777,cr=33778,dr=33779,nl=35840,il=35841,al=35842,sl=35843,rl=36196,ol=37492,ll=37496,cl=37488,dl=37489,yr=37490,ul=37491,hl=37808,pl=37809,fl=37810,ml=37811,gl=37812,vl=37813,_l=37814,bl=37815,yl=37816,xl=37817,Sl=37818,Ml=37819,El=37820,Al=37821,Tl=36492,wl=36494,Cl=36495,Rl=36283,Pl=36284,xr=36285,Ll=36286,zg=3200,Dl=0,Hg=1,_i="",ln="srgb",Sr="srgb-linear",Mr="linear",lt="srgb",Qi=7680,hd=519,Vg=512,$g=513,Gg=514,pc=515,qg=516,Wg=517,fc=518,Xg=519,pd=35044,fd="300 es",Cn=2e3,fs=2001;function jg(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Er(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Yg(){const n=Er("canvas");return n.style.display="block",n}const md={};function gd(...n){const e="THREE."+n.shift();console.log(e,...n)}function kh(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ve(...n){n=kh(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Qe(...n){n=kh(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function wa(...n){const e=n.join(" ");e in md||(md[e]=!0,Ve(...n))}function Zg(n,e,t){return new Promise(function(i,a){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:a();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}const Kg={[Xo]:jo,[Yo]:Jo,[Zo]:Qo,[Ia]:Ko,[jo]:Xo,[Jo]:Yo,[Qo]:Zo,[Ko]:Ia};class Ti{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const a=i[e];if(a!==void 0){const s=a.indexOf(t);s!==-1&&a.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const a=i.slice(0);for(let s=0,r=a.length;s<r;s++)a[s].call(this,e);e.target=null}}}const Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ur=Math.PI/180,Il=180/Math.PI;function Va(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[i&255]+Ft[i>>8&255]+Ft[i>>16&255]+Ft[i>>24&255]).toLowerCase()}function Ze(n,e,t){return Math.max(e,Math.min(t,n))}function Jg(n,e){return(n%e+e)%e}function Qr(n,e,t){return(1-t)*n+t*e}function ja(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Gt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}const Qg={DEG2RAD:ur},Rc=class Rc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,a=e.elements;return this.x=a[0]*t+a[3]*i+a[6],this.y=a[1]*t+a[4]*i+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ze(this.x,e.x,t.x),this.y=Ze(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ze(this.x,e,t),this.y=Ze(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),a=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*i-r*a+e.x,this.y=s*a+r*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Rc.prototype.isVector2=!0;let le=Rc;class Mi{constructor(e=0,t=0,i=0,a=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=a}static slerpFlat(e,t,i,a,s,r,o){let l=i[a+0],c=i[a+1],d=i[a+2],h=i[a+3],u=s[r+0],p=s[r+1],v=s[r+2],S=s[r+3];if(h!==S||l!==u||c!==p||d!==v){let g=l*u+c*p+d*v+h*S;g<0&&(u=-u,p=-p,v=-v,S=-S,g=-g);let f=1-o;if(g<.9995){const C=Math.acos(g),R=Math.sin(C);f=Math.sin(f*C)/R,o=Math.sin(o*C)/R,l=l*f+u*o,c=c*f+p*o,d=d*f+v*o,h=h*f+S*o}else{l=l*f+u*o,c=c*f+p*o,d=d*f+v*o,h=h*f+S*o;const C=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=C,c*=C,d*=C,h*=C}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,a,s,r){const o=i[a],l=i[a+1],c=i[a+2],d=i[a+3],h=s[r],u=s[r+1],p=s[r+2],v=s[r+3];return e[t]=o*v+d*h+l*p-c*u,e[t+1]=l*v+d*u+c*h-o*p,e[t+2]=c*v+d*p+o*u-l*h,e[t+3]=d*v-o*h-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,a){return this._x=e,this._y=t,this._z=i,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,a=e._y,s=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(a/2),h=o(s/2),u=l(i/2),p=l(a/2),v=l(s/2);switch(r){case"XYZ":this._x=u*d*h+c*p*v,this._y=c*p*h-u*d*v,this._z=c*d*v+u*p*h,this._w=c*d*h-u*p*v;break;case"YXZ":this._x=u*d*h+c*p*v,this._y=c*p*h-u*d*v,this._z=c*d*v-u*p*h,this._w=c*d*h+u*p*v;break;case"ZXY":this._x=u*d*h-c*p*v,this._y=c*p*h+u*d*v,this._z=c*d*v+u*p*h,this._w=c*d*h-u*p*v;break;case"ZYX":this._x=u*d*h-c*p*v,this._y=c*p*h+u*d*v,this._z=c*d*v-u*p*h,this._w=c*d*h+u*p*v;break;case"YZX":this._x=u*d*h+c*p*v,this._y=c*p*h+u*d*v,this._z=c*d*v-u*p*h,this._w=c*d*h-u*p*v;break;case"XZY":this._x=u*d*h-c*p*v,this._y=c*p*h-u*d*v,this._z=c*d*v+u*p*h,this._w=c*d*h+u*p*v;break;default:Ve("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,a=Math.sin(i);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],a=t[4],s=t[8],r=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],u=i+o+h;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-l)*p,this._y=(s-c)*p,this._z=(r-a)*p}else if(i>o&&i>h){const p=2*Math.sqrt(1+i-o-h);this._w=(d-l)/p,this._x=.25*p,this._y=(a+r)/p,this._z=(s+c)/p}else if(o>h){const p=2*Math.sqrt(1+o-i-h);this._w=(s-c)/p,this._x=(a+r)/p,this._y=.25*p,this._z=(l+d)/p}else{const p=2*Math.sqrt(1+h-i-o);this._w=(r-a)/p,this._x=(s+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ze(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const a=Math.min(1,t/i);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,a=e._y,s=e._z,r=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+r*o+a*c-s*l,this._y=a*d+r*l+s*o-i*c,this._z=s*d+r*c+i*l-a*o,this._w=r*d-i*o-a*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,a=e._y,s=e._z,r=e._w,o=this.dot(e);o<0&&(i=-i,a=-a,s=-s,r=-r,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+a*t,this._z=this._z*l+s*t,this._w=this._w*l+r*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+a*t,this._z=this._z*l+s*t,this._w=this._w*l+r*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),a=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(a*Math.sin(e),a*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const Pc=class Pc{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(vd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(vd.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*a,this.y=s[1]*t+s[4]*i+s[7]*a,this.z=s[2]*t+s[5]*i+s[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,a=this.z,s=e.elements,r=1/(s[3]*t+s[7]*i+s[11]*a+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*a+s[12])*r,this.y=(s[1]*t+s[5]*i+s[9]*a+s[13])*r,this.z=(s[2]*t+s[6]*i+s[10]*a+s[14])*r,this}applyQuaternion(e){const t=this.x,i=this.y,a=this.z,s=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*a-o*i),d=2*(o*t-s*a),h=2*(s*i-r*t);return this.x=t+l*c+r*h-o*d,this.y=i+l*d+o*c-s*h,this.z=a+l*h+s*d-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*a,this.y=s[1]*t+s[5]*i+s[9]*a,this.z=s[2]*t+s[6]*i+s[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ze(this.x,e.x,t.x),this.y=Ze(this.y,e.y,t.y),this.z=Ze(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ze(this.x,e,t),this.y=Ze(this.y,e,t),this.z=Ze(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,a=e.y,s=e.z,r=t.x,o=t.y,l=t.z;return this.x=a*l-s*o,this.y=s*r-i*l,this.z=i*o-a*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return eo.copy(this).projectOnVector(e),this.sub(eo)}reflect(e){return this.sub(eo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(Ze(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,a=this.z-e.z;return t*t+i*i+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const a=Math.sin(t)*e;return this.x=a*Math.sin(i),this.y=Math.cos(t)*e,this.z=a*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=a,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Pc.prototype.isVector3=!0;let F=Pc;const eo=new F,vd=new Mi,Lc=class Lc{constructor(e,t,i,a,s,r,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,l,c)}set(e,t,i,a,s,r,o,l,c){const d=this.elements;return d[0]=e,d[1]=a,d[2]=o,d[3]=t,d[4]=s,d[5]=l,d[6]=i,d[7]=r,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],u=i[2],p=i[5],v=i[8],S=a[0],g=a[3],f=a[6],C=a[1],R=a[4],b=a[7],M=a[2],A=a[5],w=a[8];return s[0]=r*S+o*C+l*M,s[3]=r*g+o*R+l*A,s[6]=r*f+o*b+l*w,s[1]=c*S+d*C+h*M,s[4]=c*g+d*R+h*A,s[7]=c*f+d*b+h*w,s[2]=u*S+p*C+v*M,s[5]=u*g+p*R+v*A,s[8]=u*f+p*b+v*w,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*r*d-t*o*c-i*s*d+i*o*l+a*s*c-a*r*l}invert(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*r-o*c,u=o*l-d*s,p=c*s-r*l,v=t*h+i*u+a*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const S=1/v;return e[0]=h*S,e[1]=(a*c-d*i)*S,e[2]=(o*i-a*r)*S,e[3]=u*S,e[4]=(d*t-a*l)*S,e[5]=(a*s-o*t)*S,e[6]=p*S,e[7]=(i*l-c*t)*S,e[8]=(r*t-i*s)*S,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,a,s,r,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*r+c*o)+r+e,-a*c,a*l,-a*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return wa("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(to.makeScale(e,t)),this}rotate(e){return wa("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(to.makeRotation(-e)),this}translate(e,t){return wa("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(to.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let a=0;a<9;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Lc.prototype.isMatrix3=!0;let Ge=Lc;const to=new Ge,_d=new Ge().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),bd=new Ge().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ev(){const n={enabled:!0,workingColorSpace:Sr,spaces:{},convert:function(a,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===lt&&(a.r=Yn(a.r),a.g=Yn(a.g),a.b=Yn(a.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(a.applyMatrix3(this.spaces[s].toXYZ),a.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===lt&&(a.r=Ca(a.r),a.g=Ca(a.g),a.b=Ca(a.b))),a},workingToColorSpace:function(a,s){return this.convert(a,this.workingColorSpace,s)},colorSpaceToWorking:function(a,s){return this.convert(a,s,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===_i?Mr:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,s=this.workingColorSpace){return a.fromArray(this.spaces[s].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,s,r){return a.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,s){return wa("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(a,s)},toWorkingColorSpace:function(a,s){return wa("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(a,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Sr]:{primaries:e,whitePoint:i,transfer:Mr,toXYZ:_d,fromXYZ:bd,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:e,whitePoint:i,transfer:lt,toXYZ:_d,fromXYZ:bd,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}}),n}const et=ev();function Yn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ca(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let ea;class tv{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ea===void 0&&(ea=Er("canvas")),ea.width=e.width,ea.height=e.height;const a=ea.getContext("2d");e instanceof ImageData?a.putImageData(e,0,0):a.drawImage(e,0,0,e.width,e.height),i=ea}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Er("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const a=i.getImageData(0,0,e.width,e.height),s=a.data;for(let r=0;r<s.length;r++)s[r]=Yn(s[r]/255)*255;return i.putImageData(a,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Yn(t[i]/255)*255):t[i]=Yn(t[i]);return{data:t,width:e.width,height:e.height}}else return Ve("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let nv=0;class mc{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:nv++}),this.uuid=Va(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},a=this.data;if(a!==null){let s;if(Array.isArray(a)){s=[];for(let r=0,o=a.length;r<o;r++)a[r].isDataTexture?s.push(no(a[r].image)):s.push(no(a[r]))}else s=no(a);i.url=s}return t||(e.images[this.uuid]=i),i}}function no(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?tv.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ve("Texture: Unable to serialize Texture."),{})}let iv=0;const io=new F;class Vt extends Ti{constructor(e=Vt.DEFAULT_IMAGE,t=Vt.DEFAULT_MAPPING,i=Xn,a=Xn,s=Bt,r=Oi,o=vn,l=nn,c=Vt.DEFAULT_ANISOTROPY,d=_i){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:iv++}),this.uuid=Va(),this.name="",this.source=new mc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new le(0,0),this.repeat=new le(1,1),this.center=new le(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(io).x}get height(){return this.source.getSize(io).y}get depth(){return this.source.getSize(io).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){Ve(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const a=this[t];if(a===void 0){Ve(`Texture.setValues(): property '${t}' does not exist.`);continue}a&&i&&a.isVector2&&i.isVector2||a&&i&&a.isVector3&&i.isVector3||a&&i&&a.isMatrix3&&i.isMatrix3?a.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ph)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case el:e.x=e.x-Math.floor(e.x);break;case Xn:e.x=e.x<0?0:1;break;case tl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case el:e.y=e.y-Math.floor(e.y);break;case Xn:e.y=e.y<0?0:1;break;case tl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Vt.DEFAULT_IMAGE=null;Vt.DEFAULT_MAPPING=Ph;Vt.DEFAULT_ANISOTROPY=1;const Dc=class Dc{constructor(e=0,t=0,i=0,a=1){this.x=e,this.y=t,this.z=i,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,a){return this.x=e,this.y=t,this.z=i,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,a=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*a+r[12]*s,this.y=r[1]*t+r[5]*i+r[9]*a+r[13]*s,this.z=r[2]*t+r[6]*i+r[10]*a+r[14]*s,this.w=r[3]*t+r[7]*i+r[11]*a+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,a,s;const l=e.elements,c=l[0],d=l[4],h=l[8],u=l[1],p=l[5],v=l[9],S=l[2],g=l[6],f=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-S)<.01&&Math.abs(v-g)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+S)<.1&&Math.abs(v+g)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const R=(c+1)/2,b=(p+1)/2,M=(f+1)/2,A=(d+u)/4,w=(h+S)/4,m=(v+g)/4;return R>b&&R>M?R<.01?(i=0,a=.707106781,s=.707106781):(i=Math.sqrt(R),a=A/i,s=w/i):b>M?b<.01?(i=.707106781,a=0,s=.707106781):(a=Math.sqrt(b),i=A/a,s=m/a):M<.01?(i=.707106781,a=.707106781,s=0):(s=Math.sqrt(M),i=w/s,a=m/s),this.set(i,a,s,t),this}let C=Math.sqrt((g-v)*(g-v)+(h-S)*(h-S)+(u-d)*(u-d));return Math.abs(C)<.001&&(C=1),this.x=(g-v)/C,this.y=(h-S)/C,this.z=(u-d)/C,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ze(this.x,e.x,t.x),this.y=Ze(this.y,e.y,t.y),this.z=Ze(this.z,e.z,t.z),this.w=Ze(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ze(this.x,e,t),this.y=Ze(this.y,e,t),this.z=Ze(this.z,e,t),this.w=Ze(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Ze(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Dc.prototype.isVector4=!0;let _t=Dc;class av extends Ti{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t),this.textures=[];const a={width:e,height:t,depth:i.depth},s=new Vt(a),r=i.count;for(let o=0;o<r;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:Bt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let a=0,s=this.textures.length;a<s;a++)this.textures[a].image.width=e,this.textures[a].image.height=t,this.textures[a].image.depth=i,this.textures[a].isData3DTexture!==!0&&(this.textures[a].isArrayTexture=this.textures[a].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const a=Object.assign({},e.textures[t].image);this.textures[t].source=new mc(a)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Pn extends av{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Bh extends Vt{constructor(e=null,t=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class sv extends Vt{constructor(e=null,t=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=Xn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Lr=class Lr{constructor(e,t,i,a,s,r,o,l,c,d,h,u,p,v,S,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,l,c,d,h,u,p,v,S,g)}set(e,t,i,a,s,r,o,l,c,d,h,u,p,v,S,g){const f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=a,f[1]=s,f[5]=r,f[9]=o,f[13]=l,f[2]=c,f[6]=d,f[10]=h,f[14]=u,f[3]=p,f[7]=v,f[11]=S,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Lr().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,a=1/ta.setFromMatrixColumn(e,0).length(),s=1/ta.setFromMatrixColumn(e,1).length(),r=1/ta.setFromMatrixColumn(e,2).length();return t[0]=i[0]*a,t[1]=i[1]*a,t[2]=i[2]*a,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*r,t[9]=i[9]*r,t[10]=i[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,a=e.y,s=e.z,r=Math.cos(i),o=Math.sin(i),l=Math.cos(a),c=Math.sin(a),d=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const u=r*d,p=r*h,v=o*d,S=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=p+v*c,t[5]=u-S*c,t[9]=-o*l,t[2]=S-u*c,t[6]=v+p*c,t[10]=r*l}else if(e.order==="YXZ"){const u=l*d,p=l*h,v=c*d,S=c*h;t[0]=u+S*o,t[4]=v*o-p,t[8]=r*c,t[1]=r*h,t[5]=r*d,t[9]=-o,t[2]=p*o-v,t[6]=S+u*o,t[10]=r*l}else if(e.order==="ZXY"){const u=l*d,p=l*h,v=c*d,S=c*h;t[0]=u-S*o,t[4]=-r*h,t[8]=v+p*o,t[1]=p+v*o,t[5]=r*d,t[9]=S-u*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){const u=r*d,p=r*h,v=o*d,S=o*h;t[0]=l*d,t[4]=v*c-p,t[8]=u*c+S,t[1]=l*h,t[5]=S*c+u,t[9]=p*c-v,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){const u=r*l,p=r*c,v=o*l,S=o*c;t[0]=l*d,t[4]=S-u*h,t[8]=v*h+p,t[1]=h,t[5]=r*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*h+v,t[10]=u-S*h}else if(e.order==="XZY"){const u=r*l,p=r*c,v=o*l,S=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=u*h+S,t[5]=r*d,t[9]=p*h-v,t[2]=v*h-p,t[6]=o*d,t[10]=S*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(rv,e,ov)}lookAt(e,t,i){const a=this.elements;return Qt.subVectors(e,t),Qt.lengthSq()===0&&(Qt.z=1),Qt.normalize(),oi.crossVectors(i,Qt),oi.lengthSq()===0&&(Math.abs(i.z)===1?Qt.x+=1e-4:Qt.z+=1e-4,Qt.normalize(),oi.crossVectors(i,Qt)),oi.normalize(),Ns.crossVectors(Qt,oi),a[0]=oi.x,a[4]=Ns.x,a[8]=Qt.x,a[1]=oi.y,a[5]=Ns.y,a[9]=Qt.y,a[2]=oi.z,a[6]=Ns.z,a[10]=Qt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],u=i[9],p=i[13],v=i[2],S=i[6],g=i[10],f=i[14],C=i[3],R=i[7],b=i[11],M=i[15],A=a[0],w=a[4],m=a[8],x=a[12],P=a[1],E=a[5],D=a[9],I=a[13],V=a[2],U=a[6],q=a[10],z=a[14],J=a[3],ne=a[7],he=a[11],de=a[15];return s[0]=r*A+o*P+l*V+c*J,s[4]=r*w+o*E+l*U+c*ne,s[8]=r*m+o*D+l*q+c*he,s[12]=r*x+o*I+l*z+c*de,s[1]=d*A+h*P+u*V+p*J,s[5]=d*w+h*E+u*U+p*ne,s[9]=d*m+h*D+u*q+p*he,s[13]=d*x+h*I+u*z+p*de,s[2]=v*A+S*P+g*V+f*J,s[6]=v*w+S*E+g*U+f*ne,s[10]=v*m+S*D+g*q+f*he,s[14]=v*x+S*I+g*z+f*de,s[3]=C*A+R*P+b*V+M*J,s[7]=C*w+R*E+b*U+M*ne,s[11]=C*m+R*D+b*q+M*he,s[15]=C*x+R*I+b*z+M*de,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],a=e[8],s=e[12],r=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],u=e[10],p=e[14],v=e[3],S=e[7],g=e[11],f=e[15],C=l*p-c*u,R=o*p-c*h,b=o*u-l*h,M=r*p-c*d,A=r*u-l*d,w=r*h-o*d;return t*(S*C-g*R+f*b)-i*(v*C-g*M+f*A)+a*(v*R-S*M+f*w)-s*(v*b-S*A+g*w)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],a=e[8],s=e[1],r=e[5],o=e[9],l=e[2],c=e[6],d=e[10];return t*(r*d-o*c)-i*(s*d-o*l)+a*(s*c-r*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=t,a[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],u=e[10],p=e[11],v=e[12],S=e[13],g=e[14],f=e[15],C=t*o-i*r,R=t*l-a*r,b=t*c-s*r,M=i*l-a*o,A=i*c-s*o,w=a*c-s*l,m=d*S-h*v,x=d*g-u*v,P=d*f-p*v,E=h*g-u*S,D=h*f-p*S,I=u*f-p*g,V=C*I-R*D+b*E+M*P-A*x+w*m;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/V;return e[0]=(o*I-l*D+c*E)*U,e[1]=(a*D-i*I-s*E)*U,e[2]=(S*w-g*A+f*M)*U,e[3]=(u*A-h*w-p*M)*U,e[4]=(l*P-r*I-c*x)*U,e[5]=(t*I-a*P+s*x)*U,e[6]=(g*b-v*w-f*R)*U,e[7]=(d*w-u*b+p*R)*U,e[8]=(r*D-o*P+c*m)*U,e[9]=(i*P-t*D-s*m)*U,e[10]=(v*A-S*b+f*C)*U,e[11]=(h*b-d*A-p*C)*U,e[12]=(o*x-r*E-l*m)*U,e[13]=(t*E-i*x+a*m)*U,e[14]=(S*R-v*M-g*C)*U,e[15]=(d*M-h*R+u*C)*U,this}scale(e){const t=this.elements,i=e.x,a=e.y,s=e.z;return t[0]*=i,t[4]*=a,t[8]*=s,t[1]*=i,t[5]*=a,t[9]*=s,t[2]*=i,t[6]*=a,t[10]*=s,t[3]*=i,t[7]*=a,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,a))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),a=Math.sin(t),s=1-i,r=e.x,o=e.y,l=e.z,c=s*r,d=s*o;return this.set(c*r+i,c*o-a*l,c*l+a*o,0,c*o+a*l,d*o+i,d*l-a*r,0,c*l-a*o,d*l+a*r,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,a,s,r){return this.set(1,i,s,0,e,1,r,0,t,a,1,0,0,0,0,1),this}compose(e,t,i){const a=this.elements,s=t._x,r=t._y,o=t._z,l=t._w,c=s+s,d=r+r,h=o+o,u=s*c,p=s*d,v=s*h,S=r*d,g=r*h,f=o*h,C=l*c,R=l*d,b=l*h,M=i.x,A=i.y,w=i.z;return a[0]=(1-(S+f))*M,a[1]=(p+b)*M,a[2]=(v-R)*M,a[3]=0,a[4]=(p-b)*A,a[5]=(1-(u+f))*A,a[6]=(g+C)*A,a[7]=0,a[8]=(v+R)*w,a[9]=(g-C)*w,a[10]=(1-(u+S))*w,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,t,i){const a=this.elements;e.x=a[12],e.y=a[13],e.z=a[14];const s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let r=ta.set(a[0],a[1],a[2]).length();const o=ta.set(a[4],a[5],a[6]).length(),l=ta.set(a[8],a[9],a[10]).length();s<0&&(r=-r),pn.copy(this);const c=1/r,d=1/o,h=1/l;return pn.elements[0]*=c,pn.elements[1]*=c,pn.elements[2]*=c,pn.elements[4]*=d,pn.elements[5]*=d,pn.elements[6]*=d,pn.elements[8]*=h,pn.elements[9]*=h,pn.elements[10]*=h,t.setFromRotationMatrix(pn),i.x=r,i.y=o,i.z=l,this}makePerspective(e,t,i,a,s,r,o=Cn,l=!1){const c=this.elements,d=2*s/(t-e),h=2*s/(i-a),u=(t+e)/(t-e),p=(i+a)/(i-a);let v,S;if(l)v=s/(r-s),S=r*s/(r-s);else if(o===Cn)v=-(r+s)/(r-s),S=-2*r*s/(r-s);else if(o===fs)v=-r/(r-s),S=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=v,c[14]=S,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,a,s,r,o=Cn,l=!1){const c=this.elements,d=2/(t-e),h=2/(i-a),u=-(t+e)/(t-e),p=-(i+a)/(i-a);let v,S;if(l)v=1/(r-s),S=r/(r-s);else if(o===Cn)v=-2/(r-s),S=-(r+s)/(r-s);else if(o===fs)v=-1/(r-s),S=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=h,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=v,c[14]=S,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let a=0;a<16;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Lr.prototype.isMatrix4=!0;let vt=Lr;const ta=new F,pn=new vt,rv=new F(0,0,0),ov=new F(1,1,1),oi=new F,Ns=new F,Qt=new F,yd=new vt,xd=new Mi;class Ei{constructor(e=0,t=0,i=0,a=Ei.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,a=this._order){return this._x=e,this._y=t,this._z=i,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const a=e.elements,s=a[0],r=a[4],o=a[8],l=a[1],c=a[5],d=a[9],h=a[2],u=a[6],p=a[10];switch(t){case"XYZ":this._y=Math.asin(Ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ze(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ze(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Ze(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(Ze(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Ze(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-d,p),this._y=0);break;default:Ve("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return yd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(yd,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xd.setFromEuler(this),this.setFromQuaternion(xd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ei.DEFAULT_ORDER="XYZ";class gc{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let lv=0;const Sd=new F,na=new Mi,Bn=new vt,Us=new F,Ya=new F,cv=new F,dv=new Mi,Md=new F(1,0,0),Ed=new F(0,1,0),Ad=new F(0,0,1),Td={type:"added"},uv={type:"removed"},ia={type:"childadded",child:null},ao={type:"childremoved",child:null};class zt extends Ti{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lv++}),this.uuid=Va(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=zt.DEFAULT_UP.clone();const e=new F,t=new Ei,i=new Mi,a=new F(1,1,1);function s(){i.setFromEuler(t,!1)}function r(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new vt},normalMatrix:{value:new Ge}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=zt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new gc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return na.setFromAxisAngle(e,t),this.quaternion.multiply(na),this}rotateOnWorldAxis(e,t){return na.setFromAxisAngle(e,t),this.quaternion.premultiply(na),this}rotateX(e){return this.rotateOnAxis(Md,e)}rotateY(e){return this.rotateOnAxis(Ed,e)}rotateZ(e){return this.rotateOnAxis(Ad,e)}translateOnAxis(e,t){return Sd.copy(e).applyQuaternion(this.quaternion),this.position.add(Sd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Md,e)}translateY(e){return this.translateOnAxis(Ed,e)}translateZ(e){return this.translateOnAxis(Ad,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Us.copy(e):Us.set(e,t,i);const a=this.parent;this.updateWorldMatrix(!0,!1),Ya.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bn.lookAt(Ya,Us,this.up):Bn.lookAt(Us,Ya,this.up),this.quaternion.setFromRotationMatrix(Bn),a&&(Bn.extractRotation(a.matrixWorld),na.setFromRotationMatrix(Bn),this.quaternion.premultiply(na.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Qe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Td),ia.child=e,this.dispatchEvent(ia),ia.child=null):Qe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(uv),ao.child=e,this.dispatchEvent(ao),ao.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Td),ia.child=e,this.dispatchEvent(ia),ia.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,a=this.children.length;i<a;i++){const r=this.children[i].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const a=this.children;for(let s=0,r=a.length;s<r;s++)a[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ya,e,cv),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ya,dv,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,a=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*a,s[13]+=i-s[1]*t-s[5]*i-s[9]*a,s[14]+=a-s[2]*t-s[6]*i-s[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const a=this.parent;if(e===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,i)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const a={};a.uuid=this.uuid,a.type=this.type,this.name!==""&&(a.name=this.name),this.castShadow===!0&&(a.castShadow=!0),this.receiveShadow===!0&&(a.receiveShadow=!0),this.visible===!1&&(a.visible=!1),this.frustumCulled===!1&&(a.frustumCulled=!1),this.renderOrder!==0&&(a.renderOrder=this.renderOrder),this.static!==!1&&(a.static=this.static),Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(a.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(o=>({...o})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const h=l[c];s(e.shapes,h)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));a.material=o}else a.material=s(e.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];a.animations.push(s(e.animations,l))}}if(t){const o=r(e.geometries),l=r(e.materials),c=r(e.textures),d=r(e.images),h=r(e.shapes),u=r(e.skeletons),p=r(e.animations),v=r(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),v.length>0&&(i.nodes=v)}return i.object=a,i;function r(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const a=e.children[i];this.add(a.clone())}return this}}zt.DEFAULT_UP=new F(0,1,0);zt.DEFAULT_MATRIX_AUTO_UPDATE=!0;zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class _a extends zt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const hv={type:"move"};class so{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _a,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _a,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _a,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let a=null,s=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){r=!0;for(const S of e.hand.values()){const g=t.getJointPose(S,i),f=this._getHandJoint(c,S);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,v=.005;c.inputState.pinching&&u>p+v?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-v&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(a=t.getPose(e.targetRaySpace,i),a===null&&s!==null&&(a=s),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(hv)))}return o!==null&&(o.visible=a!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new _a;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const zh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Fs={h:0,s:0,l:0};function ro(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class rt{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ln){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,i,a=et.workingColorSpace){return this.r=e,this.g=t,this.b=i,et.colorSpaceToWorking(this,a),this}setHSL(e,t,i,a=et.workingColorSpace){if(e=Jg(e,1),t=Ze(t,0,1),i=Ze(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,r=2*i-s;this.r=ro(r,s,e+1/3),this.g=ro(r,s,e),this.b=ro(r,s,e-1/3)}return et.colorSpaceToWorking(this,a),this}setStyle(e,t=ln){function i(s){s!==void 0&&parseFloat(s)<1&&Ve("Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const r=a[1],o=a[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:Ve("Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=a[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);Ve("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ln){const i=zh[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ve("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yn(e.r),this.g=Yn(e.g),this.b=Yn(e.b),this}copyLinearToSRGB(e){return this.r=Ca(e.r),this.g=Ca(e.g),this.b=Ca(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ln){return et.workingToColorSpace(Ot.copy(this),e),Math.round(Ze(Ot.r*255,0,255))*65536+Math.round(Ze(Ot.g*255,0,255))*256+Math.round(Ze(Ot.b*255,0,255))}getHexString(e=ln){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace(Ot.copy(this),t);const i=Ot.r,a=Ot.g,s=Ot.b,r=Math.max(i,a,s),o=Math.min(i,a,s);let l,c;const d=(o+r)/2;if(o===r)l=0,c=0;else{const h=r-o;switch(c=d<=.5?h/(r+o):h/(2-r-o),r){case i:l=(a-s)/h+(a<s?6:0);break;case a:l=(s-i)/h+2;break;case s:l=(i-a)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace(Ot.copy(this),t),e.r=Ot.r,e.g=Ot.g,e.b=Ot.b,e}getStyle(e=ln){et.workingToColorSpace(Ot.copy(this),e);const t=Ot.r,i=Ot.g,a=Ot.b;return e!==ln?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(a*255)})`}offsetHSL(e,t,i){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(li),e.getHSL(Fs);const i=Qr(li.h,Fs.h,t),a=Qr(li.s,Fs.s,t),s=Qr(li.l,Fs.l,t);return this.setHSL(i,a,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,a=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*a,this.g=s[1]*t+s[4]*i+s[7]*a,this.b=s[2]*t+s[5]*i+s[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ot=new rt;rt.NAMES=zh;class pv extends zt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ei,this.environmentIntensity=1,this.environmentRotation=new Ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}const fn=new F,zn=new F,oo=new F,Hn=new F,aa=new F,sa=new F,wd=new F,lo=new F,co=new F,uo=new F,ho=new _t,po=new _t,fo=new _t;class gn{constructor(e=new F,t=new F,i=new F){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,a){a.subVectors(i,t),fn.subVectors(e,t),a.cross(fn);const s=a.lengthSq();return s>0?a.multiplyScalar(1/Math.sqrt(s)):a.set(0,0,0)}static getBarycoord(e,t,i,a,s){fn.subVectors(a,t),zn.subVectors(i,t),oo.subVectors(e,t);const r=fn.dot(fn),o=fn.dot(zn),l=fn.dot(oo),c=zn.dot(zn),d=zn.dot(oo),h=r*c-o*o;if(h===0)return s.set(0,0,0),null;const u=1/h,p=(c*l-o*d)*u,v=(r*d-o*l)*u;return s.set(1-p-v,v,p)}static containsPoint(e,t,i,a){return this.getBarycoord(e,t,i,a,Hn)===null?!1:Hn.x>=0&&Hn.y>=0&&Hn.x+Hn.y<=1}static getInterpolation(e,t,i,a,s,r,o,l){return this.getBarycoord(e,t,i,a,Hn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Hn.x),l.addScaledVector(r,Hn.y),l.addScaledVector(o,Hn.z),l)}static getInterpolatedAttribute(e,t,i,a,s,r){return ho.setScalar(0),po.setScalar(0),fo.setScalar(0),ho.fromBufferAttribute(e,t),po.fromBufferAttribute(e,i),fo.fromBufferAttribute(e,a),r.setScalar(0),r.addScaledVector(ho,s.x),r.addScaledVector(po,s.y),r.addScaledVector(fo,s.z),r}static isFrontFacing(e,t,i,a){return fn.subVectors(i,t),zn.subVectors(e,t),fn.cross(zn).dot(a)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,a){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[a]),this}setFromAttributeAndIndices(e,t,i,a){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,a),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return fn.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),fn.cross(zn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return gn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return gn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,a,s){return gn.getInterpolation(e,this.a,this.b,this.c,t,i,a,s)}containsPoint(e){return gn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return gn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,a=this.b,s=this.c;let r,o;aa.subVectors(a,i),sa.subVectors(s,i),lo.subVectors(e,i);const l=aa.dot(lo),c=sa.dot(lo);if(l<=0&&c<=0)return t.copy(i);co.subVectors(e,a);const d=aa.dot(co),h=sa.dot(co);if(d>=0&&h<=d)return t.copy(a);const u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return r=l/(l-d),t.copy(i).addScaledVector(aa,r);uo.subVectors(e,s);const p=aa.dot(uo),v=sa.dot(uo);if(v>=0&&p<=v)return t.copy(s);const S=p*c-l*v;if(S<=0&&c>=0&&v<=0)return o=c/(c-v),t.copy(i).addScaledVector(sa,o);const g=d*v-p*h;if(g<=0&&h-d>=0&&p-v>=0)return wd.subVectors(s,a),o=(h-d)/(h-d+(p-v)),t.copy(a).addScaledVector(wd,o);const f=1/(g+S+u);return r=S*f,o=u*f,t.copy(i).addScaledVector(aa,r).addScaledVector(sa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class Ts{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(mn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(mn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=mn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,mn):mn.fromBufferAttribute(s,r),mn.applyMatrix4(e.matrixWorld),this.expandByPoint(mn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Os.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Os.copy(i.boundingBox)),Os.applyMatrix4(e.matrixWorld),this.union(Os)}const a=e.children;for(let s=0,r=a.length;s<r;s++)this.expandByObject(a[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,mn),mn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Za),ks.subVectors(this.max,Za),ra.subVectors(e.a,Za),oa.subVectors(e.b,Za),la.subVectors(e.c,Za),ci.subVectors(oa,ra),di.subVectors(la,oa),Ri.subVectors(ra,la);let t=[0,-ci.z,ci.y,0,-di.z,di.y,0,-Ri.z,Ri.y,ci.z,0,-ci.x,di.z,0,-di.x,Ri.z,0,-Ri.x,-ci.y,ci.x,0,-di.y,di.x,0,-Ri.y,Ri.x,0];return!mo(t,ra,oa,la,ks)||(t=[1,0,0,0,1,0,0,0,1],!mo(t,ra,oa,la,ks))?!1:(Bs.crossVectors(ci,di),t=[Bs.x,Bs.y,Bs.z],mo(t,ra,oa,la,ks))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,mn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(mn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Vn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Vn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Vn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Vn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Vn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Vn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Vn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Vn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Vn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Vn=[new F,new F,new F,new F,new F,new F,new F,new F],mn=new F,Os=new Ts,ra=new F,oa=new F,la=new F,ci=new F,di=new F,Ri=new F,Za=new F,ks=new F,Bs=new F,Pi=new F;function mo(n,e,t,i,a){for(let s=0,r=n.length-3;s<=r;s+=3){Pi.fromArray(n,s);const o=a.x*Math.abs(Pi.x)+a.y*Math.abs(Pi.y)+a.z*Math.abs(Pi.z),l=e.dot(Pi),c=t.dot(Pi),d=i.dot(Pi);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const wt=new F,zs=new le;let fv=0;class Ln extends Ti{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fv++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=pd,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let a=0,s=this.itemSize;a<s;a++)this.array[e+a]=t.array[i+a];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)zs.fromBufferAttribute(this,t),zs.applyMatrix3(e),this.setXY(t,zs.x,zs.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix3(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyMatrix4(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.applyNormalMatrix(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)wt.fromBufferAttribute(this,t),wt.transformDirection(e),this.setXYZ(t,wt.x,wt.y,wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=ja(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Gt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ja(t,this.array)),t}setX(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ja(t,this.array)),t}setY(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ja(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ja(t,this.array)),t}setW(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),i=Gt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,a){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),i=Gt(i,this.array),a=Gt(a,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this}setXYZW(e,t,i,a,s){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),i=Gt(i,this.array),a=Gt(a,this.array),s=Gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==pd&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}}class Hh extends Ln{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Vh extends Ln{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class yt extends Ln{constructor(e,t,i){super(new Float32Array(e),t,i)}}const mv=new Ts,Ka=new F,go=new F;class vc{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):mv.setFromPoints(e).getCenter(i);let a=0;for(let s=0,r=e.length;s<r;s++)a=Math.max(a,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(a),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ka.subVectors(e,this.center);const t=Ka.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),a=(i-this.radius)*.5;this.center.addScaledVector(Ka,a/i),this.radius+=a}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(go.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ka.copy(e.center).add(go)),this.expandByPoint(Ka.copy(e.center).sub(go))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let gv=0;const rn=new vt,vo=new zt,ca=new F,en=new Ts,Ja=new Ts,Dt=new F;class Yt extends Ti{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gv++}),this.uuid=Va(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(jg(e)?Vh:Hh)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ge().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return rn.makeRotationFromQuaternion(e),this.applyMatrix4(rn),this}rotateX(e){return rn.makeRotationX(e),this.applyMatrix4(rn),this}rotateY(e){return rn.makeRotationY(e),this.applyMatrix4(rn),this}rotateZ(e){return rn.makeRotationZ(e),this.applyMatrix4(rn),this}translate(e,t,i){return rn.makeTranslation(e,t,i),this.applyMatrix4(rn),this}scale(e,t,i){return rn.makeScale(e,t,i),this.applyMatrix4(rn),this}lookAt(e){return vo.lookAt(e),vo.updateMatrix(),this.applyMatrix4(vo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ca).negate(),this.translate(ca.x,ca.y,ca.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let a=0,s=e.length;a<s;a++){const r=e[a];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new yt(i,3))}else{const i=Math.min(e.length,t.count);for(let a=0;a<i;a++){const s=e[a];t.setXYZ(a,s.x,s.y,s.z||0)}e.length>t.count&&Ve("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ts);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,a=t.length;i<a;i++){const s=t[i];en.setFromBufferAttribute(s),this.morphTargetsRelative?(Dt.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Dt),Dt.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Dt)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Qe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vc);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Qe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){const i=this.boundingSphere.center;if(en.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){const o=t[s];Ja.setFromBufferAttribute(o),this.morphTargetsRelative?(Dt.addVectors(en.min,Ja.min),en.expandByPoint(Dt),Dt.addVectors(en.max,Ja.max),en.expandByPoint(Dt)):(en.expandByPoint(Ja.min),en.expandByPoint(Ja.max))}en.getCenter(i);let a=0;for(let s=0,r=e.count;s<r;s++)Dt.fromBufferAttribute(e,s),a=Math.max(a,i.distanceToSquared(Dt));if(t)for(let s=0,r=t.length;s<r;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Dt.fromBufferAttribute(o,c),l&&(ca.fromBufferAttribute(e,c),Dt.add(ca)),a=Math.max(a,i.distanceToSquared(Dt))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&Qe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Qe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,a=t.normal,s=t.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new Ln(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));const o=[],l=[];for(let m=0;m<i.count;m++)o[m]=new F,l[m]=new F;const c=new F,d=new F,h=new F,u=new le,p=new le,v=new le,S=new F,g=new F;function f(m,x,P){c.fromBufferAttribute(i,m),d.fromBufferAttribute(i,x),h.fromBufferAttribute(i,P),u.fromBufferAttribute(s,m),p.fromBufferAttribute(s,x),v.fromBufferAttribute(s,P),d.sub(c),h.sub(c),p.sub(u),v.sub(u);const E=1/(p.x*v.y-v.x*p.y);isFinite(E)&&(S.copy(d).multiplyScalar(v.y).addScaledVector(h,-p.y).multiplyScalar(E),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-v.x).multiplyScalar(E),o[m].add(S),o[x].add(S),o[P].add(S),l[m].add(g),l[x].add(g),l[P].add(g))}let C=this.groups;C.length===0&&(C=[{start:0,count:e.count}]);for(let m=0,x=C.length;m<x;++m){const P=C[m],E=P.start,D=P.count;for(let I=E,V=E+D;I<V;I+=3)f(e.getX(I+0),e.getX(I+1),e.getX(I+2))}const R=new F,b=new F,M=new F,A=new F;function w(m){M.fromBufferAttribute(a,m),A.copy(M);const x=o[m];R.copy(x),R.sub(M.multiplyScalar(M.dot(x))).normalize(),b.crossVectors(A,x);const E=b.dot(l[m])<0?-1:1;r.setXYZW(m,R.x,R.y,R.z,E)}for(let m=0,x=C.length;m<x;++m){const P=C[m],E=P.start,D=P.count;for(let I=E,V=E+D;I<V;I+=3)w(e.getX(I+0)),w(e.getX(I+1)),w(e.getX(I+2))}this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Ln(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);const a=new F,s=new F,r=new F,o=new F,l=new F,c=new F,d=new F,h=new F;if(e)for(let u=0,p=e.count;u<p;u+=3){const v=e.getX(u+0),S=e.getX(u+1),g=e.getX(u+2);a.fromBufferAttribute(t,v),s.fromBufferAttribute(t,S),r.fromBufferAttribute(t,g),d.subVectors(r,s),h.subVectors(a,s),d.cross(h),o.fromBufferAttribute(i,v),l.fromBufferAttribute(i,S),c.fromBufferAttribute(i,g),o.add(d),l.add(d),c.add(d),i.setXYZ(v,o.x,o.y,o.z),i.setXYZ(S,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)a.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),d.subVectors(r,s),h.subVectors(a,s),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Dt.fromBufferAttribute(e,t),Dt.normalize(),e.setXYZ(t,Dt.x,Dt.y,Dt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,h=o.normalized,u=new c.constructor(l.length*d);let p=0,v=0;for(let S=0,g=l.length;S<g;S++){o.isInterleavedBufferAttribute?p=l[S]*o.data.stride+o.offset:p=l[S]*d;for(let f=0;f<d;f++)u[v++]=c[p++]}return new Ln(u,d,h)}if(this.index===null)return Ve("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Yt,i=this.index.array,a=this.attributes;for(const o in a){const l=a[o],c=e(l,i);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let d=0,h=c.length;d<h;d++){const u=c[d],p=e(u,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const a={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){const p=c[h];d.push(p.toJSON(e.data))}d.length>0&&(a[l]=d,s=!0)}s&&(e.data.morphAttributes=a,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const a=e.attributes;for(const c in a){const d=a[c];this.setAttribute(c,d.clone(t))}const s=e.morphAttributes;for(const c in s){const d=[],h=s[c];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let c=0,d=r.length;c<d;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}let vv=0;class ws extends Ti{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vv++}),this.uuid=Va(),this.name="",this.type="Material",this.blending=Ta,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=qo,this.blendDst=Wo,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new rt(0,0,0),this.blendAlpha=0,this.depthFunc=Ia,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qi,this.stencilZFail=Qi,this.stencilZPass=Qi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){Ve(`Material: parameter '${t}' has value of undefined.`);continue}const a=this[t];if(a===void 0){Ve(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}a&&a.isColor?a.set(i):a&&a.isVector2&&i&&i.isVector2||a&&a.isEuler&&i&&i.isEuler||a&&a.isVector3&&i&&i.isVector3?a.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ta&&(i.blending=this.blending),this.side!==Si&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==qo&&(i.blendSrc=this.blendSrc),this.blendDst!==Wo&&(i.blendDst=this.blendDst),this.blendEquation!==Ii&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ia&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==hd&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Qi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Qi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Qi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function a(s){const r=[];for(const o in s){const l=s[o];delete l.metadata,r.push(l)}return r}if(t){const s=a(e.textures),r=a(e.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new rt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new le().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new le().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const a=t.length;i=new Array(a);for(let s=0;s!==a;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const $n=new F,_o=new F,Hs=new F,ui=new F,bo=new F,Vs=new F,yo=new F;class _c{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,$n)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=$n.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):($n.copy(this.origin).addScaledVector(this.direction,t),$n.distanceToSquared(e))}distanceSqToSegment(e,t,i,a){_o.copy(e).add(t).multiplyScalar(.5),Hs.copy(t).sub(e).normalize(),ui.copy(this.origin).sub(_o);const s=e.distanceTo(t)*.5,r=-this.direction.dot(Hs),o=ui.dot(this.direction),l=-ui.dot(Hs),c=ui.lengthSq(),d=Math.abs(1-r*r);let h,u,p,v;if(d>0)if(h=r*l-o,u=r*o-l,v=s*d,h>=0)if(u>=-v)if(u<=v){const S=1/d;h*=S,u*=S,p=h*(h+r*u+2*o)+u*(r*h+u+2*l)+c}else u=s,h=Math.max(0,-(r*u+o)),p=-h*h+u*(u+2*l)+c;else u=-s,h=Math.max(0,-(r*u+o)),p=-h*h+u*(u+2*l)+c;else u<=-v?(h=Math.max(0,-(-r*s+o)),u=h>0?-s:Math.min(Math.max(-s,-l),s),p=-h*h+u*(u+2*l)+c):u<=v?(h=0,u=Math.min(Math.max(-s,-l),s),p=u*(u+2*l)+c):(h=Math.max(0,-(r*s+o)),u=h>0?s:Math.min(Math.max(-s,-l),s),p=-h*h+u*(u+2*l)+c);else u=r>0?-s:s,h=Math.max(0,-(r*u+o)),p=-h*h+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),a&&a.copy(_o).addScaledVector(Hs,u),p}intersectSphere(e,t){$n.subVectors(e.center,this.origin);const i=$n.dot(this.direction),a=$n.dot($n)-i*i,s=e.radius*e.radius;if(a>s)return null;const r=Math.sqrt(s-a),o=i-r,l=i+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,a,s,r,o,l;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,a=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,a=(e.min.x-u.x)*c),d>=0?(s=(e.min.y-u.y)*d,r=(e.max.y-u.y)*d):(s=(e.max.y-u.y)*d,r=(e.min.y-u.y)*d),i>r||s>a||((s>i||isNaN(i))&&(i=s),(r<a||isNaN(a))&&(a=r),h>=0?(o=(e.min.z-u.z)*h,l=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,l=(e.min.z-u.z)*h),i>l||o>a)||((o>i||i!==i)&&(i=o),(l<a||a!==a)&&(a=l),a<0)?null:this.at(i>=0?i:a,t)}intersectsBox(e){return this.intersectBox(e,$n)!==null}intersectTriangle(e,t,i,a,s){bo.subVectors(t,e),Vs.subVectors(i,e),yo.crossVectors(bo,Vs);let r=this.direction.dot(yo),o;if(r>0){if(a)return null;o=1}else if(r<0)o=-1,r=-r;else return null;ui.subVectors(this.origin,e);const l=o*this.direction.dot(Vs.crossVectors(ui,Vs));if(l<0)return null;const c=o*this.direction.dot(bo.cross(ui));if(c<0||l+c>r)return null;const d=-o*ui.dot(yo);return d<0?null:this.at(d/r,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class $h extends ws{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.combine=Sh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Cd=new vt,Li=new _c,$s=new vc,Rd=new F,Gs=new F,qs=new F,Ws=new F,xo=new F,Xs=new F,Pd=new F,js=new F;class gt extends zt{constructor(e=new Yt,t=new $h){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const a=t[i[0]];if(a!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=a.length;s<r;s++){const o=a[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,a=i.attributes.position,s=i.morphAttributes.position,r=i.morphTargetsRelative;t.fromBufferAttribute(a,e);const o=this.morphTargetInfluences;if(s&&o){Xs.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const d=o[l],h=s[l];d!==0&&(xo.fromBufferAttribute(h,e),r?Xs.addScaledVector(xo,d):Xs.addScaledVector(xo.sub(t),d))}t.add(Xs)}return t}raycast(e,t){const i=this.geometry,a=this.material,s=this.matrixWorld;a!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),$s.copy(i.boundingSphere),$s.applyMatrix4(s),Li.copy(e.ray).recast(e.near),!($s.containsPoint(Li.origin)===!1&&(Li.intersectSphere($s,Rd)===null||Li.origin.distanceToSquared(Rd)>(e.far-e.near)**2))&&(Cd.copy(s).invert(),Li.copy(e.ray).applyMatrix4(Cd),!(i.boundingBox!==null&&Li.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Li)))}_computeIntersections(e,t,i){let a;const s=this.geometry,r=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,d=s.attributes.uv1,h=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(r))for(let v=0,S=u.length;v<S;v++){const g=u[v],f=r[g.materialIndex],C=Math.max(g.start,p.start),R=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let b=C,M=R;b<M;b+=3){const A=o.getX(b),w=o.getX(b+1),m=o.getX(b+2);a=Ys(this,f,e,i,c,d,h,A,w,m),a&&(a.faceIndex=Math.floor(b/3),a.face.materialIndex=g.materialIndex,t.push(a))}}else{const v=Math.max(0,p.start),S=Math.min(o.count,p.start+p.count);for(let g=v,f=S;g<f;g+=3){const C=o.getX(g),R=o.getX(g+1),b=o.getX(g+2);a=Ys(this,r,e,i,c,d,h,C,R,b),a&&(a.faceIndex=Math.floor(g/3),t.push(a))}}else if(l!==void 0)if(Array.isArray(r))for(let v=0,S=u.length;v<S;v++){const g=u[v],f=r[g.materialIndex],C=Math.max(g.start,p.start),R=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let b=C,M=R;b<M;b+=3){const A=b,w=b+1,m=b+2;a=Ys(this,f,e,i,c,d,h,A,w,m),a&&(a.faceIndex=Math.floor(b/3),a.face.materialIndex=g.materialIndex,t.push(a))}}else{const v=Math.max(0,p.start),S=Math.min(l.count,p.start+p.count);for(let g=v,f=S;g<f;g+=3){const C=g,R=g+1,b=g+2;a=Ys(this,r,e,i,c,d,h,C,R,b),a&&(a.faceIndex=Math.floor(g/3),t.push(a))}}}}function _v(n,e,t,i,a,s,r,o){let l;if(e.side===Wt?l=i.intersectTriangle(r,s,a,!0,o):l=i.intersectTriangle(a,s,r,e.side===Si,o),l===null)return null;js.copy(o),js.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(js);return c<t.near||c>t.far?null:{distance:c,point:js.clone(),object:n}}function Ys(n,e,t,i,a,s,r,o,l,c){n.getVertexPosition(o,Gs),n.getVertexPosition(l,qs),n.getVertexPosition(c,Ws);const d=_v(n,e,t,i,Gs,qs,Ws,Pd);if(d){const h=new F;gn.getBarycoord(Pd,Gs,qs,Ws,h),a&&(d.uv=gn.getInterpolatedAttribute(a,o,l,c,h,new le)),s&&(d.uv1=gn.getInterpolatedAttribute(s,o,l,c,h,new le)),r&&(d.normal=gn.getInterpolatedAttribute(r,o,l,c,h,new F),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new F,materialIndex:0};gn.getNormal(Gs,qs,Ws,u.normal),d.face=u,d.barycoord=h}return d}class bv extends Vt{constructor(e=null,t=1,i=1,a,s,r,o,l,c=Nt,d=Nt,h,u){super(null,r,o,l,c,d,a,s,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const So=new F,yv=new F,xv=new Ge;class gi{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,a){return this.normal.set(e,t,i),this.constant=a,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const a=So.subVectors(i,t).cross(yv.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(a,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const a=e.delta(So),s=this.normal.dot(a);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(r<0||r>1)?null:t.copy(e.start).addScaledVector(a,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||xv.getNormalMatrix(e),a=this.coplanarPoint(So).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-a.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Di=new vc,Sv=new le(.5,.5),Zs=new F;class bc{constructor(e=new gi,t=new gi,i=new gi,a=new gi,s=new gi,r=new gi){this.planes=[e,t,i,a,s,r]}set(e,t,i,a,s,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(a),o[4].copy(s),o[5].copy(r),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Cn,i=!1){const a=this.planes,s=e.elements,r=s[0],o=s[1],l=s[2],c=s[3],d=s[4],h=s[5],u=s[6],p=s[7],v=s[8],S=s[9],g=s[10],f=s[11],C=s[12],R=s[13],b=s[14],M=s[15];if(a[0].setComponents(c-r,p-d,f-v,M-C).normalize(),a[1].setComponents(c+r,p+d,f+v,M+C).normalize(),a[2].setComponents(c+o,p+h,f+S,M+R).normalize(),a[3].setComponents(c-o,p-h,f-S,M-R).normalize(),i)a[4].setComponents(l,u,g,b).normalize(),a[5].setComponents(c-l,p-u,f-g,M-b).normalize();else if(a[4].setComponents(c-l,p-u,f-g,M-b).normalize(),t===Cn)a[5].setComponents(c+l,p+u,f+g,M+b).normalize();else if(t===fs)a[5].setComponents(l,u,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Di.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Di.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Di)}intersectsSprite(e){Di.center.set(0,0,0);const t=Sv.distanceTo(e.center);return Di.radius=.7071067811865476+t,Di.applyMatrix4(e.matrixWorld),this.intersectsSphere(Di)}intersectsSphere(e){const t=this.planes,i=e.center,a=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<a)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const a=t[i];if(Zs.x=a.normal.x>0?e.max.x:e.min.x,Zs.y=a.normal.y>0?e.max.y:e.min.y,Zs.z=a.normal.z>0?e.max.z:e.min.z,a.distanceToPoint(Zs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Gh extends Vt{constructor(e=[],t=Gi,i,a,s,r,o,l,c,d){super(e,t,i,a,s,r,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Ua extends Vt{constructor(e,t,i=Un,a,s,r,o=Nt,l=Nt,c,d=Qn,h=1){if(d!==Qn&&d!==ki)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:h};super(u,a,s,r,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new mc(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Mv extends Ua{constructor(e,t=Un,i=Gi,a,s,r=Nt,o=Nt,l,c=Qn){const d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,a,s,r,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class qh extends Vt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Cs extends Yt{constructor(e=1,t=1,i=1,a=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:a,heightSegments:s,depthSegments:r};const o=this;a=Math.floor(a),s=Math.floor(s),r=Math.floor(r);const l=[],c=[],d=[],h=[];let u=0,p=0;v("z","y","x",-1,-1,i,t,e,r,s,0),v("z","y","x",1,-1,i,t,-e,r,s,1),v("x","z","y",1,1,e,i,t,a,r,2),v("x","z","y",1,-1,e,i,-t,a,r,3),v("x","y","z",1,-1,e,t,i,a,s,4),v("x","y","z",-1,-1,e,t,-i,a,s,5),this.setIndex(l),this.setAttribute("position",new yt(c,3)),this.setAttribute("normal",new yt(d,3)),this.setAttribute("uv",new yt(h,2));function v(S,g,f,C,R,b,M,A,w,m,x){const P=b/w,E=M/m,D=b/2,I=M/2,V=A/2,U=w+1,q=m+1;let z=0,J=0;const ne=new F;for(let he=0;he<q;he++){const de=he*E-I;for(let Se=0;Se<U;Se++){const qe=Se*P-D;ne[S]=qe*C,ne[g]=de*R,ne[f]=V,c.push(ne.x,ne.y,ne.z),ne[S]=0,ne[g]=0,ne[f]=A>0?1:-1,d.push(ne.x,ne.y,ne.z),h.push(Se/w),h.push(1-he/m),z+=1}}for(let he=0;he<m;he++)for(let de=0;de<w;de++){const Se=u+de+U*he,qe=u+de+U*(he+1),ot=u+(de+1)+U*(he+1),Je=u+(de+1)+U*he;l.push(Se,qe,Je),l.push(qe,ot,Je),J+=6}o.addGroup(p,J,x),p+=J,u+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Cs(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Ar extends Yt{constructor(e=1,t=1,i=4,a=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:a,heightSegments:s},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),a=Math.max(3,Math.floor(a)),s=Math.max(1,Math.floor(s));const r=[],o=[],l=[],c=[],d=t/2,h=Math.PI/2*e,u=t,p=2*h+u,v=i*2+s,S=a+1,g=new F,f=new F;for(let C=0;C<=v;C++){let R=0,b=0,M=0,A=0;if(C<=i){const x=C/i,P=x*Math.PI/2;b=-d-e*Math.cos(P),M=e*Math.sin(P),A=-e*Math.cos(P),R=x*h}else if(C<=i+s){const x=(C-i)/s;b=-d+x*t,M=e,A=0,R=h+x*u}else{const x=(C-i-s)/i,P=x*Math.PI/2;b=d+e*Math.sin(P),M=e*Math.cos(P),A=e*Math.sin(P),R=h+u+x*h}const w=Math.max(0,Math.min(1,R/p));let m=0;C===0?m=.5/a:C===v&&(m=-.5/a);for(let x=0;x<=a;x++){const P=x/a,E=P*Math.PI*2,D=Math.sin(E),I=Math.cos(E);f.x=-M*I,f.y=b,f.z=M*D,o.push(f.x,f.y,f.z),g.set(-M*I,A,M*D),g.normalize(),l.push(g.x,g.y,g.z),c.push(P+m,w)}if(C>0){const x=(C-1)*S;for(let P=0;P<a;P++){const E=x+P,D=x+P+1,I=C*S+P,V=C*S+P+1;r.push(E,D,I),r.push(D,V,I)}}}this.setIndex(r),this.setAttribute("position",new yt(o,3)),this.setAttribute("normal",new yt(l,3)),this.setAttribute("uv",new yt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ar(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class ms extends Yt{constructor(e=1,t=1,i=1,a=32,s=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:a,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:l};const c=this;a=Math.floor(a),s=Math.floor(s);const d=[],h=[],u=[],p=[];let v=0;const S=[],g=i/2;let f=0;C(),r===!1&&(e>0&&R(!0),t>0&&R(!1)),this.setIndex(d),this.setAttribute("position",new yt(h,3)),this.setAttribute("normal",new yt(u,3)),this.setAttribute("uv",new yt(p,2));function C(){const b=new F,M=new F;let A=0;const w=(t-e)/i;for(let m=0;m<=s;m++){const x=[],P=m/s,E=P*(t-e)+e;for(let D=0;D<=a;D++){const I=D/a,V=I*l+o,U=Math.sin(V),q=Math.cos(V);M.x=E*U,M.y=-P*i+g,M.z=E*q,h.push(M.x,M.y,M.z),b.set(U,w,q).normalize(),u.push(b.x,b.y,b.z),p.push(I,1-P),x.push(v++)}S.push(x)}for(let m=0;m<a;m++)for(let x=0;x<s;x++){const P=S[x][m],E=S[x+1][m],D=S[x+1][m+1],I=S[x][m+1];(e>0||x!==0)&&(d.push(P,E,I),A+=3),(t>0||x!==s-1)&&(d.push(E,D,I),A+=3)}c.addGroup(f,A,0),f+=A}function R(b){const M=v,A=new le,w=new F;let m=0;const x=b===!0?e:t,P=b===!0?1:-1;for(let D=1;D<=a;D++)h.push(0,g*P,0),u.push(0,P,0),p.push(.5,.5),v++;const E=v;for(let D=0;D<=a;D++){const V=D/a*l+o,U=Math.cos(V),q=Math.sin(V);w.x=x*q,w.y=g*P,w.z=x*U,h.push(w.x,w.y,w.z),u.push(0,P,0),A.x=U*.5+.5,A.y=q*.5*P+.5,p.push(A.x,A.y),v++}for(let D=0;D<a;D++){const I=M+D,V=E+D;b===!0?d.push(V,V+1,I):d.push(V+1,V,I),m+=3}c.addGroup(f,m,b===!0?1:2),f+=m}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ms(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class kn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ve("Curve: .getPoint() not implemented.")}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,a=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)i=this.getPoint(r/e),s+=i.distanceTo(a),t.push(s),a=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const i=this.getLengths();let a=0;const s=i.length;let r;t?r=t:r=e*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(a=Math.floor(o+(l-o)/2),c=i[a]-r,c<0)o=a+1;else if(c>0)l=a-1;else{l=a;break}if(a=l,i[a]===r)return a/(s-1);const d=i[a],u=i[a+1]-d,p=(r-d)/u;return(a+p)/(s-1)}getTangent(e,t){let a=e-1e-4,s=e+1e-4;a<0&&(a=0),s>1&&(s=1);const r=this.getPoint(a),o=this.getPoint(s),l=t||(r.isVector2?new le:new F);return l.copy(o).sub(r).normalize(),l}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){const i=new F,a=[],s=[],r=[],o=new F,l=new vt;for(let p=0;p<=e;p++){const v=p/e;a[p]=this.getTangentAt(v,new F)}s[0]=new F,r[0]=new F;let c=Number.MAX_VALUE;const d=Math.abs(a[0].x),h=Math.abs(a[0].y),u=Math.abs(a[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),u<=c&&i.set(0,0,1),o.crossVectors(a[0],i).normalize(),s[0].crossVectors(a[0],o),r[0].crossVectors(a[0],s[0]);for(let p=1;p<=e;p++){if(s[p]=s[p-1].clone(),r[p]=r[p-1].clone(),o.crossVectors(a[p-1],a[p]),o.length()>Number.EPSILON){o.normalize();const v=Math.acos(Ze(a[p-1].dot(a[p]),-1,1));s[p].applyMatrix4(l.makeRotationAxis(o,v))}r[p].crossVectors(a[p],s[p])}if(t===!0){let p=Math.acos(Ze(s[0].dot(s[e]),-1,1));p/=e,a[0].dot(o.crossVectors(s[0],s[e]))>0&&(p=-p);for(let v=1;v<=e;v++)s[v].applyMatrix4(l.makeRotationAxis(a[v],p*v)),r[v].crossVectors(a[v],s[v])}return{tangents:a,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class yc extends kn{constructor(e=0,t=0,i=1,a=1,s=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=a,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new le){const i=t,a=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=a;for(;s>a;)s-=a;s<Number.EPSILON&&(r?s=0:s=a),this.aClockwise===!0&&!r&&(s===a?s=-a:s=s-a);const o=this.aStartAngle+e*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*d-p*h+this.aX,c=u*h+p*d+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Ev extends yc{constructor(e,t,i,a,s,r){super(e,t,i,i,a,s,r),this.isArcCurve=!0,this.type="ArcCurve"}}function xc(){let n=0,e=0,t=0,i=0;function a(s,r,o,l){n=s,e=o,t=-3*s+3*r-2*o-l,i=2*s-2*r+o+l}return{initCatmullRom:function(s,r,o,l,c){a(r,o,c*(o-s),c*(l-r))},initNonuniformCatmullRom:function(s,r,o,l,c,d,h){let u=(r-s)/c-(o-s)/(c+d)+(o-r)/d,p=(o-r)/d-(l-r)/(d+h)+(l-o)/h;u*=d,p*=d,a(r,o,u,p)},calc:function(s){const r=s*s,o=r*s;return n+e*s+t*r+i*o}}}const Ld=new F,Dd=new F,Mo=new xc,Eo=new xc,Ao=new xc;class Av extends kn{constructor(e=[],t=!1,i="centripetal",a=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=a}getPoint(e,t=new F){const i=t,a=this.points,s=a.length,r=(s-(this.closed?0:1))*e;let o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,d;this.closed||o>0?c=a[(o-1)%s]:(Dd.subVectors(a[0],a[1]).add(a[0]),c=Dd);const h=a[o%s],u=a[(o+1)%s];if(this.closed||o+2<s?d=a[(o+2)%s]:(Ld.subVectors(a[s-1],a[s-2]).add(a[s-1]),d=Ld),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let v=Math.pow(c.distanceToSquared(h),p),S=Math.pow(h.distanceToSquared(u),p),g=Math.pow(u.distanceToSquared(d),p);S<1e-4&&(S=1),v<1e-4&&(v=S),g<1e-4&&(g=S),Mo.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,v,S,g),Eo.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,v,S,g),Ao.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,v,S,g)}else this.curveType==="catmullrom"&&(Mo.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),Eo.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),Ao.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return i.set(Mo.calc(l),Eo.calc(l),Ao.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(a.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const a=this.points[t];e.points.push(a.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(new F().fromArray(a))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Id(n,e,t,i,a){const s=(i-e)*.5,r=(a-t)*.5,o=n*n,l=n*o;return(2*t-2*i+s+r)*l+(-3*t+3*i-2*s-r)*o+s*n+t}function Tv(n,e){const t=1-n;return t*t*e}function wv(n,e){return 2*(1-n)*n*e}function Cv(n,e){return n*n*e}function ls(n,e,t,i){return Tv(n,e)+wv(n,t)+Cv(n,i)}function Rv(n,e){const t=1-n;return t*t*t*e}function Pv(n,e){const t=1-n;return 3*t*t*n*e}function Lv(n,e){return 3*(1-n)*n*n*e}function Dv(n,e){return n*n*n*e}function cs(n,e,t,i,a){return Rv(n,e)+Pv(n,t)+Lv(n,i)+Dv(n,a)}class Wh extends kn{constructor(e=new le,t=new le,i=new le,a=new le){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=a}getPoint(e,t=new le){const i=t,a=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(cs(e,a.x,s.x,r.x,o.x),cs(e,a.y,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Iv extends kn{constructor(e=new F,t=new F,i=new F,a=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=a}getPoint(e,t=new F){const i=t,a=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(cs(e,a.x,s.x,r.x,o.x),cs(e,a.y,s.y,r.y,o.y),cs(e,a.z,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Xh extends kn{constructor(e=new le,t=new le){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new le){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new le){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Nv extends kn{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class jh extends kn{constructor(e=new le,t=new le,i=new le){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new le){const i=t,a=this.v0,s=this.v1,r=this.v2;return i.set(ls(e,a.x,s.x,r.x),ls(e,a.y,s.y,r.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Uv extends kn{constructor(e=new F,t=new F,i=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new F){const i=t,a=this.v0,s=this.v1,r=this.v2;return i.set(ls(e,a.x,s.x,r.x),ls(e,a.y,s.y,r.y),ls(e,a.z,s.z,r.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Yh extends kn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new le){const i=t,a=this.points,s=(a.length-1)*e,r=Math.floor(s),o=s-r,l=a[r===0?r:r-1],c=a[r],d=a[r>a.length-2?a.length-1:r+1],h=a[r>a.length-3?a.length-1:r+2];return i.set(Id(o,l.x,c.x,d.x,h.x),Id(o,l.y,c.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(a.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const a=this.points[t];e.points.push(a.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(new le().fromArray(a))}return this}}var Nl=Object.freeze({__proto__:null,ArcCurve:Ev,CatmullRomCurve3:Av,CubicBezierCurve:Wh,CubicBezierCurve3:Iv,EllipseCurve:yc,LineCurve:Xh,LineCurve3:Nv,QuadraticBezierCurve:jh,QuadraticBezierCurve3:Uv,SplineCurve:Yh});class Fv extends kn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Nl[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),a=this.getCurveLengths();let s=0;for(;s<a.length;){if(a[s]>=i){const r=a[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-r/l;return o.getPointAt(c,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,a=this.curves.length;i<a;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let a=0,s=this.curves;a<s.length;a++){const r=s[a],o=r.isEllipseCurve?e*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?e*r.points.length:e,l=r.getPoints(o);for(let c=0;c<l.length;c++){const d=l[c];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const a=e.curves[t];this.curves.push(a.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const a=this.curves[t];e.curves.push(a.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const a=e.curves[t];this.curves.push(new Nl[a.type]().fromJSON(a))}return this}}class Nd extends Fv{constructor(e){super(),this.type="Path",this.currentPoint=new le,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new Xh(this.currentPoint.clone(),new le(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,a){const s=new jh(this.currentPoint.clone(),new le(e,t),new le(i,a));return this.curves.push(s),this.currentPoint.set(i,a),this}bezierCurveTo(e,t,i,a,s,r){const o=new Wh(this.currentPoint.clone(),new le(e,t),new le(i,a),new le(s,r));return this.curves.push(o),this.currentPoint.set(s,r),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new Yh(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,a,s,r){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,a,s,r),this}absarc(e,t,i,a,s,r){return this.absellipse(e,t,i,i,a,s,r),this}ellipse(e,t,i,a,s,r,o,l){const c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,i,a,s,r,o,l),this}absellipse(e,t,i,a,s,r,o,l){const c=new yc(e,t,i,a,s,r,o,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Zh extends Nd{constructor(e){super(e),this.uuid=Va(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,a=this.holes.length;i<a;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const a=e.holes[t];this.holes.push(a.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const a=this.holes[t];e.holes.push(a.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const a=e.holes[t];this.holes.push(new Nd().fromJSON(a))}return this}}function Ov(n,e,t=2){const i=e&&e.length,a=i?e[0]*t:n.length;let s=Kh(n,0,a,t,!0);const r=[];if(!s||s.next===s.prev)return r;let o,l,c;if(i&&(s=Vv(n,e,s,t)),n.length>80*t){o=n[0],l=n[1];let d=o,h=l;for(let u=t;u<a;u+=t){const p=n[u],v=n[u+1];p<o&&(o=p),v<l&&(l=v),p>d&&(d=p),v>h&&(h=v)}c=Math.max(d-o,h-l),c=c!==0?32767/c:0}return gs(s,r,t,o,l,c,0),r}function Kh(n,e,t,i,a){let s;if(a===Qv(n,e,t,i)>0)for(let r=e;r<t;r+=i)s=Ud(r/i|0,n[r],n[r+1],s);else for(let r=t-i;r>=e;r-=i)s=Ud(r/i|0,n[r],n[r+1],s);return s&&Fa(s,s.next)&&(_s(s),s=s.next),s}function Wi(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Fa(t,t.next)||bt(t.prev,t,t.next)===0)){if(_s(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function gs(n,e,t,i,a,s,r){if(!n)return;!r&&s&&Xv(n,i,a,s);let o=n;for(;n.prev!==n.next;){const l=n.prev,c=n.next;if(s?Bv(n,i,a,s):kv(n)){e.push(l.i,n.i,c.i),_s(n),n=c.next,o=c.next;continue}if(n=c,n===o){r?r===1?(n=zv(Wi(n),e),gs(n,e,t,i,a,s,2)):r===2&&Hv(n,e,t,i,a,s):gs(Wi(n),e,t,i,a,s,1);break}}}function kv(n){const e=n.prev,t=n,i=n.next;if(bt(e,t,i)>=0)return!1;const a=e.x,s=t.x,r=i.x,o=e.y,l=t.y,c=i.y,d=Math.min(a,s,r),h=Math.min(o,l,c),u=Math.max(a,s,r),p=Math.max(o,l,c);let v=i.next;for(;v!==e;){if(v.x>=d&&v.x<=u&&v.y>=h&&v.y<=p&&is(a,o,s,l,r,c,v.x,v.y)&&bt(v.prev,v,v.next)>=0)return!1;v=v.next}return!0}function Bv(n,e,t,i){const a=n.prev,s=n,r=n.next;if(bt(a,s,r)>=0)return!1;const o=a.x,l=s.x,c=r.x,d=a.y,h=s.y,u=r.y,p=Math.min(o,l,c),v=Math.min(d,h,u),S=Math.max(o,l,c),g=Math.max(d,h,u),f=Ul(p,v,e,t,i),C=Ul(S,g,e,t,i);let R=n.prevZ,b=n.nextZ;for(;R&&R.z>=f&&b&&b.z<=C;){if(R.x>=p&&R.x<=S&&R.y>=v&&R.y<=g&&R!==a&&R!==r&&is(o,d,l,h,c,u,R.x,R.y)&&bt(R.prev,R,R.next)>=0||(R=R.prevZ,b.x>=p&&b.x<=S&&b.y>=v&&b.y<=g&&b!==a&&b!==r&&is(o,d,l,h,c,u,b.x,b.y)&&bt(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;R&&R.z>=f;){if(R.x>=p&&R.x<=S&&R.y>=v&&R.y<=g&&R!==a&&R!==r&&is(o,d,l,h,c,u,R.x,R.y)&&bt(R.prev,R,R.next)>=0)return!1;R=R.prevZ}for(;b&&b.z<=C;){if(b.x>=p&&b.x<=S&&b.y>=v&&b.y<=g&&b!==a&&b!==r&&is(o,d,l,h,c,u,b.x,b.y)&&bt(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function zv(n,e){let t=n;do{const i=t.prev,a=t.next.next;!Fa(i,a)&&Qh(i,t,t.next,a)&&vs(i,a)&&vs(a,i)&&(e.push(i.i,t.i,a.i),_s(t),_s(t.next),t=n=a),t=t.next}while(t!==n);return Wi(t)}function Hv(n,e,t,i,a,s){let r=n;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&Zv(r,o)){let l=ep(r,o);r=Wi(r,r.next),l=Wi(l,l.next),gs(r,e,t,i,a,s,0),gs(l,e,t,i,a,s,0);return}o=o.next}r=r.next}while(r!==n)}function Vv(n,e,t,i){const a=[];for(let s=0,r=e.length;s<r;s++){const o=e[s]*i,l=s<r-1?e[s+1]*i:n.length,c=Kh(n,o,l,i,!1);c===c.next&&(c.steiner=!0),a.push(Yv(c))}a.sort($v);for(let s=0;s<a.length;s++)t=Gv(a[s],t);return t}function $v(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),a=(e.next.y-e.y)/(e.next.x-e.x);t=i-a}return t}function Gv(n,e){const t=qv(n,e);if(!t)return e;const i=ep(t,n);return Wi(i,i.next),Wi(t,t.next)}function qv(n,e){let t=e;const i=n.x,a=n.y;let s=-1/0,r;if(Fa(n,t))return t;do{if(Fa(n,t.next))return t.next;if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const h=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>s&&(s=h,r=t.x<t.next.x?t:t.next,h===i))return r}t=t.next}while(t!==e);if(!r)return null;const o=r,l=r.x,c=r.y;let d=1/0;t=r;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Jh(a<c?i:s,a,l,c,a<c?s:i,a,t.x,t.y)){const h=Math.abs(a-t.y)/(i-t.x);vs(t,n)&&(h<d||h===d&&(t.x>r.x||t.x===r.x&&Wv(r,t)))&&(r=t,d=h)}t=t.next}while(t!==o);return r}function Wv(n,e){return bt(n.prev,n,e.prev)<0&&bt(e.next,n,n.next)<0}function Xv(n,e,t,i){let a=n;do a.z===0&&(a.z=Ul(a.x,a.y,e,t,i)),a.prevZ=a.prev,a.nextZ=a.next,a=a.next;while(a!==n);a.prevZ.nextZ=null,a.prevZ=null,jv(a)}function jv(n){let e,t=1;do{let i=n,a;n=null;let s=null;for(e=0;i;){e++;let r=i,o=0;for(let c=0;c<t&&(o++,r=r.nextZ,!!r);c++);let l=t;for(;o>0||l>0&&r;)o!==0&&(l===0||!r||i.z<=r.z)?(a=i,i=i.nextZ,o--):(a=r,r=r.nextZ,l--),s?s.nextZ=a:n=a,a.prevZ=s,s=a;i=r}s.nextZ=null,t*=2}while(e>1);return n}function Ul(n,e,t,i,a){return n=(n-t)*a|0,e=(e-i)*a|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Yv(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Jh(n,e,t,i,a,s,r,o){return(a-r)*(e-o)>=(n-r)*(s-o)&&(n-r)*(i-o)>=(t-r)*(e-o)&&(t-r)*(s-o)>=(a-r)*(i-o)}function is(n,e,t,i,a,s,r,o){return!(n===r&&e===o)&&Jh(n,e,t,i,a,s,r,o)}function Zv(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Kv(n,e)&&(vs(n,e)&&vs(e,n)&&Jv(n,e)&&(bt(n.prev,n,e.prev)||bt(n,e.prev,e))||Fa(n,e)&&bt(n.prev,n,n.next)>0&&bt(e.prev,e,e.next)>0)}function bt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Fa(n,e){return n.x===e.x&&n.y===e.y}function Qh(n,e,t,i){const a=Js(bt(n,e,t)),s=Js(bt(n,e,i)),r=Js(bt(t,i,n)),o=Js(bt(t,i,e));return!!(a!==s&&r!==o||a===0&&Ks(n,t,e)||s===0&&Ks(n,i,e)||r===0&&Ks(t,n,i)||o===0&&Ks(t,e,i))}function Ks(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Js(n){return n>0?1:n<0?-1:0}function Kv(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Qh(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function vs(n,e){return bt(n.prev,n,n.next)<0?bt(n,e,n.next)>=0&&bt(n,n.prev,e)>=0:bt(n,e,n.prev)<0||bt(n,n.next,e)<0}function Jv(n,e){let t=n,i=!1;const a=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&a<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function ep(n,e){const t=Fl(n.i,n.x,n.y),i=Fl(e.i,e.x,e.y),a=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=a,a.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function Ud(n,e,t,i){const a=Fl(n,e,t);return i?(a.next=i.next,a.prev=i,i.next.prev=a,i.next=a):(a.prev=a,a.next=a),a}function _s(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Fl(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Qv(n,e,t,i){let a=0;for(let s=e,r=t-i;s<t;s+=i)a+=(n[r]-n[s])*(n[s+1]+n[r+1]),r=s;return a}class e_{static triangulate(e,t,i=2){return Ov(e,t,i)}}class ba{static area(e){const t=e.length;let i=0;for(let a=t-1,s=0;s<t;a=s++)i+=e[a].x*e[s].y-e[s].x*e[a].y;return i*.5}static isClockWise(e){return ba.area(e)<0}static triangulateShape(e,t){const i=[],a=[],s=[];Fd(e),Od(i,e);let r=e.length;t.forEach(Fd);for(let l=0;l<t.length;l++)a.push(r),r+=t[l].length,Od(i,t[l]);const o=e_.triangulate(i,a);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function Fd(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Od(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Sc extends Yt{constructor(e=new Zh([new le(.5,.5),new le(-.5,.5),new le(-.5,-.5),new le(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,a=[],s=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];r(c)}this.setAttribute("position",new yt(a,3)),this.setAttribute("uv",new yt(s,2)),this.computeVertexNormals();function r(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,v=t.bevelSize!==void 0?t.bevelSize:p-.1,S=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3;const f=t.extrudePath,C=t.UVGenerator!==void 0?t.UVGenerator:t_;let R,b=!1,M,A,w,m;if(f){R=f.getSpacedPoints(d),b=!0,u=!1;const k=f.isCatmullRomCurve3?f.closed:!1;M=f.computeFrenetFrames(d,k),A=new F,w=new F,m=new F}u||(g=0,p=0,v=0,S=0);const x=o.extractPoints(c);let P=x.shape;const E=x.holes;if(!ba.isClockWise(P)){P=P.reverse();for(let k=0,X=E.length;k<X;k++){const K=E[k];ba.isClockWise(K)&&(E[k]=K.reverse())}}function I(k){const K=10000000000000001e-36;let oe=k[0];for(let ie=1;ie<=k.length;ie++){const me=ie%k.length,ce=k[me],Ce=ce.x-oe.x,Oe=ce.y-oe.y,N=Ce*Ce+Oe*Oe,nt=Math.max(Math.abs(ce.x),Math.abs(ce.y),Math.abs(oe.x),Math.abs(oe.y)),je=K*nt*nt;if(N<=je){k.splice(me,1),ie--;continue}oe=ce}}I(P),E.forEach(I);const V=E.length,U=P;for(let k=0;k<V;k++){const X=E[k];P=P.concat(X)}function q(k,X,K){return X||Qe("ExtrudeGeometry: vec does not exist"),k.clone().addScaledVector(X,K)}const z=P.length;function J(k,X,K){let oe,ie,me;const ce=k.x-X.x,Ce=k.y-X.y,Oe=K.x-k.x,N=K.y-k.y,nt=ce*ce+Ce*Ce,je=ce*N-Ce*Oe;if(Math.abs(je)>Number.EPSILON){const T=Math.sqrt(nt),_=Math.sqrt(Oe*Oe+N*N),H=X.x-Ce/T,W=X.y+ce/T,Y=K.x-N/_,ue=K.y+Oe/_,fe=((Y-H)*N-(ue-W)*Oe)/(ce*N-Ce*Oe);oe=H+ce*fe-k.x,ie=W+Ce*fe-k.y;const Z=oe*oe+ie*ie;if(Z<=2)return new le(oe,ie);me=Math.sqrt(Z/2)}else{let T=!1;ce>Number.EPSILON?Oe>Number.EPSILON&&(T=!0):ce<-Number.EPSILON?Oe<-Number.EPSILON&&(T=!0):Math.sign(Ce)===Math.sign(N)&&(T=!0),T?(oe=-Ce,ie=ce,me=Math.sqrt(nt)):(oe=ce,ie=Ce,me=Math.sqrt(nt/2))}return new le(oe/me,ie/me)}const ne=[];for(let k=0,X=U.length,K=X-1,oe=k+1;k<X;k++,K++,oe++)K===X&&(K=0),oe===X&&(oe=0),ne[k]=J(U[k],U[K],U[oe]);const he=[];let de,Se=ne.concat();for(let k=0,X=V;k<X;k++){const K=E[k];de=[];for(let oe=0,ie=K.length,me=ie-1,ce=oe+1;oe<ie;oe++,me++,ce++)me===ie&&(me=0),ce===ie&&(ce=0),de[oe]=J(K[oe],K[me],K[ce]);he.push(de),Se=Se.concat(de)}let qe;if(g===0)qe=ba.triangulateShape(U,E);else{const k=[],X=[];for(let K=0;K<g;K++){const oe=K/g,ie=p*Math.cos(oe*Math.PI/2),me=v*Math.sin(oe*Math.PI/2)+S;for(let ce=0,Ce=U.length;ce<Ce;ce++){const Oe=q(U[ce],ne[ce],me);Le(Oe.x,Oe.y,-ie),oe===0&&k.push(Oe)}for(let ce=0,Ce=V;ce<Ce;ce++){const Oe=E[ce];de=he[ce];const N=[];for(let nt=0,je=Oe.length;nt<je;nt++){const T=q(Oe[nt],de[nt],me);Le(T.x,T.y,-ie),oe===0&&N.push(T)}oe===0&&X.push(N)}}qe=ba.triangulateShape(k,X)}const ot=qe.length,Je=v+S;for(let k=0;k<z;k++){const X=u?q(P[k],Se[k],Je):P[k];b?(w.copy(M.normals[0]).multiplyScalar(X.x),A.copy(M.binormals[0]).multiplyScalar(X.y),m.copy(R[0]).add(w).add(A),Le(m.x,m.y,m.z)):Le(X.x,X.y,0)}for(let k=1;k<=d;k++)for(let X=0;X<z;X++){const K=u?q(P[X],Se[X],Je):P[X];b?(w.copy(M.normals[k]).multiplyScalar(K.x),A.copy(M.binormals[k]).multiplyScalar(K.y),m.copy(R[k]).add(w).add(A),Le(m.x,m.y,m.z)):Le(K.x,K.y,h/d*k)}for(let k=g-1;k>=0;k--){const X=k/g,K=p*Math.cos(X*Math.PI/2),oe=v*Math.sin(X*Math.PI/2)+S;for(let ie=0,me=U.length;ie<me;ie++){const ce=q(U[ie],ne[ie],oe);Le(ce.x,ce.y,h+K)}for(let ie=0,me=E.length;ie<me;ie++){const ce=E[ie];de=he[ie];for(let Ce=0,Oe=ce.length;Ce<Oe;Ce++){const N=q(ce[Ce],de[Ce],oe);b?Le(N.x,N.y+R[d-1].y,R[d-1].x+K):Le(N.x,N.y,h+K)}}}Q(),pe();function Q(){const k=a.length/3;if(u){let X=0,K=z*X;for(let oe=0;oe<ot;oe++){const ie=qe[oe];ze(ie[2]+K,ie[1]+K,ie[0]+K)}X=d+g*2,K=z*X;for(let oe=0;oe<ot;oe++){const ie=qe[oe];ze(ie[0]+K,ie[1]+K,ie[2]+K)}}else{for(let X=0;X<ot;X++){const K=qe[X];ze(K[2],K[1],K[0])}for(let X=0;X<ot;X++){const K=qe[X];ze(K[0]+z*d,K[1]+z*d,K[2]+z*d)}}i.addGroup(k,a.length/3-k,0)}function pe(){const k=a.length/3;let X=0;re(U,X),X+=U.length;for(let K=0,oe=E.length;K<oe;K++){const ie=E[K];re(ie,X),X+=ie.length}i.addGroup(k,a.length/3-k,1)}function re(k,X){let K=k.length;for(;--K>=0;){const oe=K;let ie=K-1;ie<0&&(ie=k.length-1);for(let me=0,ce=d+g*2;me<ce;me++){const Ce=z*me,Oe=z*(me+1),N=X+oe+Ce,nt=X+ie+Ce,je=X+ie+Oe,T=X+oe+Oe;Fe(N,nt,je,T)}}}function Le(k,X,K){l.push(k),l.push(X),l.push(K)}function ze(k,X,K){tt(k),tt(X),tt(K);const oe=a.length/3,ie=C.generateTopUV(i,a,oe-3,oe-2,oe-1);$e(ie[0]),$e(ie[1]),$e(ie[2])}function Fe(k,X,K,oe){tt(k),tt(X),tt(oe),tt(X),tt(K),tt(oe);const ie=a.length/3,me=C.generateSideWallUV(i,a,ie-6,ie-3,ie-2,ie-1);$e(me[0]),$e(me[1]),$e(me[3]),$e(me[1]),$e(me[2]),$e(me[3])}function tt(k){a.push(l[k*3+0]),a.push(l[k*3+1]),a.push(l[k*3+2])}function $e(k){s.push(k.x),s.push(k.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return n_(t,i,e)}static fromJSON(e,t){const i=[];for(let s=0,r=e.shapes.length;s<r;s++){const o=t[e.shapes[s]];i.push(o)}const a=e.options.extrudePath;return a!==void 0&&(e.options.extrudePath=new Nl[a.type]().fromJSON(a)),new Sc(i,e.options)}}const t_={generateTopUV:function(n,e,t,i,a){const s=e[t*3],r=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[a*3],d=e[a*3+1];return[new le(s,r),new le(o,l),new le(c,d)]},generateSideWallUV:function(n,e,t,i,a,s){const r=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],d=e[i*3+1],h=e[i*3+2],u=e[a*3],p=e[a*3+1],v=e[a*3+2],S=e[s*3],g=e[s*3+1],f=e[s*3+2];return Math.abs(o-d)<Math.abs(r-c)?[new le(r,1-l),new le(c,1-h),new le(u,1-v),new le(S,1-f)]:[new le(o,1-l),new le(d,1-h),new le(p,1-v),new le(g,1-f)]}};function n_(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,a=n.length;i<a;i++){const s=n[i];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Mc extends Yt{constructor(e=[new le(0,-.5),new le(.5,0),new le(0,.5)],t=12,i=0,a=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:a},t=Math.floor(t),a=Ze(a,0,Math.PI*2);const s=[],r=[],o=[],l=[],c=[],d=1/t,h=new F,u=new le,p=new F,v=new F,S=new F;let g=0,f=0;for(let C=0;C<=e.length-1;C++)switch(C){case 0:g=e[C+1].x-e[C].x,f=e[C+1].y-e[C].y,p.x=f*1,p.y=-g,p.z=f*0,S.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(S.x,S.y,S.z);break;default:g=e[C+1].x-e[C].x,f=e[C+1].y-e[C].y,p.x=f*1,p.y=-g,p.z=f*0,v.copy(p),p.x+=S.x,p.y+=S.y,p.z+=S.z,p.normalize(),l.push(p.x,p.y,p.z),S.copy(v)}for(let C=0;C<=t;C++){const R=i+C*d*a,b=Math.sin(R),M=Math.cos(R);for(let A=0;A<=e.length-1;A++){h.x=e[A].x*b,h.y=e[A].y,h.z=e[A].x*M,r.push(h.x,h.y,h.z),u.x=C/t,u.y=A/(e.length-1),o.push(u.x,u.y);const w=l[3*A+0]*b,m=l[3*A+1],x=l[3*A+0]*M;c.push(w,m,x)}}for(let C=0;C<t;C++)for(let R=0;R<e.length-1;R++){const b=R+C*e.length,M=b,A=b+e.length,w=b+e.length+1,m=b+1;s.push(M,A,m),s.push(w,m,A)}this.setIndex(s),this.setAttribute("position",new yt(r,3)),this.setAttribute("uv",new yt(o,2)),this.setAttribute("normal",new yt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mc(e.points,e.segments,e.phiStart,e.phiLength)}}class Or extends Yt{constructor(e=1,t=1,i=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:a};const s=e/2,r=t/2,o=Math.floor(i),l=Math.floor(a),c=o+1,d=l+1,h=e/o,u=t/l,p=[],v=[],S=[],g=[];for(let f=0;f<d;f++){const C=f*u-r;for(let R=0;R<c;R++){const b=R*h-s;v.push(b,-C,0),S.push(0,0,1),g.push(R/o),g.push(1-f/l)}}for(let f=0;f<l;f++)for(let C=0;C<o;C++){const R=C+c*f,b=C+c*(f+1),M=C+1+c*(f+1),A=C+1+c*f;p.push(R,b,A),p.push(b,M,A)}this.setIndex(p),this.setAttribute("position",new yt(v,3)),this.setAttribute("normal",new yt(S,3)),this.setAttribute("uv",new yt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Or(e.width,e.height,e.widthSegments,e.heightSegments)}}class dn extends Yt{constructor(e=1,t=32,i=16,a=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:a,phiLength:s,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(r+o,Math.PI);let c=0;const d=[],h=new F,u=new F,p=[],v=[],S=[],g=[];for(let f=0;f<=i;f++){const C=[],R=f/i,b=r+R*o,M=e*Math.cos(b),A=Math.sqrt(e*e-M*M);let w=0;f===0&&r===0?w=.5/t:f===i&&l===Math.PI&&(w=-.5/t);for(let m=0;m<=t;m++){const x=m/t,P=a+x*s;h.x=-A*Math.cos(P),h.y=M,h.z=A*Math.sin(P),v.push(h.x,h.y,h.z),u.copy(h).normalize(),S.push(u.x,u.y,u.z),g.push(x+w,1-R),C.push(c++)}d.push(C)}for(let f=0;f<i;f++)for(let C=0;C<t;C++){const R=d[f][C+1],b=d[f][C],M=d[f+1][C],A=d[f+1][C+1];(f!==0||r>0)&&p.push(R,b,A),(f!==i-1||l<Math.PI)&&p.push(b,M,A)}this.setIndex(p),this.setAttribute("position",new yt(v,3)),this.setAttribute("normal",new yt(S,3)),this.setAttribute("uv",new yt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new dn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Oa(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const a=n[t][i];if(kd(a))a.isRenderTargetTexture?(Ve("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=a.clone();else if(Array.isArray(a))if(kd(a[0])){const s=[];for(let r=0,o=a.length;r<o;r++)s[r]=a[r].clone();e[t][i]=s}else e[t][i]=a.slice();else e[t][i]=a}}return e}function Ht(n){const e={};for(let t=0;t<n.length;t++){const i=Oa(n[t]);for(const a in i)e[a]=i[a]}return e}function kd(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function i_(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function tp(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}const a_={clone:Oa,merge:Ht};var s_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,r_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Fn extends ws{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=s_,this.fragmentShader=r_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Oa(e.uniforms),this.uniformsGroups=i_(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const a in this.uniforms){const r=this.uniforms[a].value;r&&r.isTexture?t.uniforms[a]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[a]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[a]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[a]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[a]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[a]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[a]={type:"m4",value:r.toArray()}:t.uniforms[a]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const a in this.extensions)this.extensions[a]===!0&&(i[a]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const a=e.uniforms[i];switch(this.uniforms[i]={},a.type){case"t":this.uniforms[i].value=t[a.value]||null;break;case"c":this.uniforms[i].value=new rt().setHex(a.value);break;case"v2":this.uniforms[i].value=new le().fromArray(a.value);break;case"v3":this.uniforms[i].value=new F().fromArray(a.value);break;case"v4":this.uniforms[i].value=new _t().fromArray(a.value);break;case"m3":this.uniforms[i].value=new Ge().fromArray(a.value);break;case"m4":this.uniforms[i].value=new vt().fromArray(a.value);break;default:this.uniforms[i].value=a.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class o_ extends Fn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class np extends ws{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dl,this.normalScale=new le(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class l_ extends ws{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=zg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class c_ extends ws{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class ip extends zt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new rt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}const To=new vt,Bd=new F,zd=new F;class d_{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new le(512,512),this.mapType=nn,this.map=null,this.mapPass=null,this.matrix=new vt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new bc,this._frameExtents=new le(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;Bd.setFromMatrixPosition(e.matrixWorld),t.position.copy(Bd),zd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(zd),t.updateMatrixWorld(),To.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(To,t.coordinateSystem,t.reversedDepth),t.coordinateSystem===fs||t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(To)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Qs=new F,er=new Mi,xn=new F;class ap extends zt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Qs,er,xn),xn.x===1&&xn.y===1&&xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Qs,er,xn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(Qs,er,xn),xn.x===1&&xn.y===1&&xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Qs,er,xn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const hi=new F,Hd=new le,Vd=new le;class cn extends ap{constructor(e=50,t=1,i=.1,a=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=a,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Il*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ur*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Il*2*Math.atan(Math.tan(ur*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hi.x,hi.y).multiplyScalar(-e/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(hi.x,hi.y).multiplyScalar(-e/hi.z)}getViewSize(e,t){return this.getViewBounds(e,Hd,Vd),t.subVectors(Vd,Hd)}setViewOffset(e,t,i,a,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ur*.5*this.fov)/this.zoom,i=2*t,a=this.aspect*i,s=-.5*a;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;s+=r.offsetX*a/l,t-=r.offsetY*i/c,a*=r.width/l,i*=r.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+a,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Ec extends ap{constructor(e=-1,t=1,i=1,a=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=a,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,a,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,a=(this.top+this.bottom)/2;let s=i-e,r=i+e,o=a+t,l=a-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,r=s+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class u_ extends d_{constructor(){super(new Ec(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class $d extends ip{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(zt.DEFAULT_UP),this.updateMatrix(),this.target=new zt,this.shadow=new u_}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}class h_ extends ip{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const da=-90,ua=1;class p_ extends zt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const a=new cn(da,ua,e,t);a.layers=this.layers,this.add(a);const s=new cn(da,ua,e,t);s.layers=this.layers,this.add(s);const r=new cn(da,ua,e,t);r.layers=this.layers,this.add(r);const o=new cn(da,ua,e,t);o.layers=this.layers,this.add(o);const l=new cn(da,ua,e,t);l.layers=this.layers,this.add(l);const c=new cn(da,ua,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,a,s,r,o,l]=t;for(const c of t)this.remove(c);if(e===Cn)i.up.set(0,1,0),i.lookAt(1,0,0),a.up.set(0,1,0),a.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===fs)i.up.set(0,-1,0),i.lookAt(-1,0,0),a.up.set(0,-1,0),a.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:a}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,r,o,l,c,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;const S=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,a),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,a),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,2,a),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,a),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,a),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.generateMipmaps=S,e.setRenderTarget(i,5,a),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(h,u,p),e.xr.enabled=v,i.texture.needsPMREMUpdate=!0}}class f_ extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const Gd=new vt;class m_{constructor(e,t,i=0,a=1/0){this.ray=new _c(e,t),this.near=i,this.far=a,this.camera=null,this.layers=new gc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Qe("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Gd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Gd),this}intersectObject(e,t=!0,i=[]){return Ol(e,this,i,t),i.sort(qd),i}intersectObjects(e,t=!0,i=[]){for(let a=0,s=e.length;a<s;a++)Ol(e[a],this,i,t);return i.sort(qd),i}}function qd(n,e){return n.distance-e.distance}function Ol(n,e,t,i){let a=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(a=!1),a===!0&&i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Ol(s[r],e,t,!0)}}class g_{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Ve("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}class Wd{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Ze(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(Ze(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const Ic=class Ic{constructor(e,t,i,a){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,a)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,a){const s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=a,this}};Ic.prototype.isMatrix2=!0;let Xd=Ic;class v_ extends Ti{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){Ve("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}}function jd(n,e,t,i){const a=__(i);switch(t){case Uh:return n*e;case Oh:return n*e/a.components*a.byteLength;case dc:return n*e/a.components*a.byteLength;case qi:return n*e*2/a.components*a.byteLength;case uc:return n*e*2/a.components*a.byteLength;case Fh:return n*e*3/a.components*a.byteLength;case vn:return n*e*4/a.components*a.byteLength;case hc:return n*e*4/a.components*a.byteLength;case or:case lr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case cr:case dr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case il:case sl:return Math.max(n,16)*Math.max(e,8)/4;case nl:case al:return Math.max(n,8)*Math.max(e,8)/2;case rl:case ol:case cl:case dl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ll:case yr:case ul:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case hl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case pl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case fl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ml:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case gl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case vl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case _l:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case bl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case yl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case xl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Sl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Ml:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case El:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Al:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Tl:case wl:case Cl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Rl:case Pl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case xr:case Ll:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function __(n){switch(n){case nn:case Lh:return{byteLength:1,components:1};case hs:case Dh:case Jn:return{byteLength:2,components:1};case lc:case cc:return{byteLength:2,components:4};case Un:case oc:case wn:return{byteLength:4,components:1};case Ih:case Nh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:rc}}));typeof window<"u"&&(window.__THREE__?Ve("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=rc);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function sp(){let n=null,e=!1,t=null,i=null;function a(s,r){t(s,r),i=n.requestAnimationFrame(a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(a),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function b_(n){const e=new WeakMap;function t(o,l){const c=o.array,d=o.usage,h=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){const d=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,v)=>p.start-v.start);let u=0;for(let p=1;p<h.length;p++){const v=h[u],S=h[p];S.start<=v.start+v.count+1?v.count=Math.max(v.count,S.start+S.count-v.start):(++u,h[u]=S)}h.length=u+1;for(let p=0,v=h.length;p<v;p++){const S=h[p];n.bufferSubData(c,S.start*d.BYTES_PER_ELEMENT,d,S.start,S.count)}l.clearUpdateRanges()}l.onUploadCallback()}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:a,remove:s,update:r}}var y_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,x_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,S_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,M_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,E_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,A_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,T_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,w_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,C_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,R_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,P_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,L_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,D_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,I_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,N_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,U_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,F_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,O_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,k_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,B_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,z_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,H_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,V_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,$_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,G_=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,q_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,W_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,X_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,j_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Y_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Z_="gl_FragColor = linearToOutputTexel( gl_FragColor );",K_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,J_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Q_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,t0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,n0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,i0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,a0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,s0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,r0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,o0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,l0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,c0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,d0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,u0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,h0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,p0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,f0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,m0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,g0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,v0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,_0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,b0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,y0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,x0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S0=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,E0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,A0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,w0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,C0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,R0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,P0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,D0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,I0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,N0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,U0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,F0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,O0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,k0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,B0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,H0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,$0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,G0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,q0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,W0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,X0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,j0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Y0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Z0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,K0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,J0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Q0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,eb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nb=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ib=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ab=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,sb=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,rb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ob=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lb=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cb=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,db=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ub=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,hb=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pb=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,fb=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mb=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_b=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,bb=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const yb=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xb=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mb=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Eb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ab=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,wb=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cb=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Rb=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Pb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Lb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Db=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ib=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Nb=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ub=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fb=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ob=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kb=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bb=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zb=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Hb=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vb=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$b=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gb=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,qb=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wb=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xb=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jb=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Yb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Zb=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kb=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jb=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qb=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ye={alphahash_fragment:y_,alphahash_pars_fragment:x_,alphamap_fragment:S_,alphamap_pars_fragment:M_,alphatest_fragment:E_,alphatest_pars_fragment:A_,aomap_fragment:T_,aomap_pars_fragment:w_,batching_pars_vertex:C_,batching_vertex:R_,begin_vertex:P_,beginnormal_vertex:L_,bsdfs:D_,iridescence_fragment:I_,bumpmap_pars_fragment:N_,clipping_planes_fragment:U_,clipping_planes_pars_fragment:F_,clipping_planes_pars_vertex:O_,clipping_planes_vertex:k_,color_fragment:B_,color_pars_fragment:z_,color_pars_vertex:H_,color_vertex:V_,common:$_,cube_uv_reflection_fragment:G_,defaultnormal_vertex:q_,displacementmap_pars_vertex:W_,displacementmap_vertex:X_,emissivemap_fragment:j_,emissivemap_pars_fragment:Y_,colorspace_fragment:Z_,colorspace_pars_fragment:K_,envmap_fragment:J_,envmap_common_pars_fragment:Q_,envmap_pars_fragment:e0,envmap_pars_vertex:t0,envmap_physical_pars_fragment:h0,envmap_vertex:n0,fog_vertex:i0,fog_pars_vertex:a0,fog_fragment:s0,fog_pars_fragment:r0,gradientmap_pars_fragment:o0,lightmap_pars_fragment:l0,lights_lambert_fragment:c0,lights_lambert_pars_fragment:d0,lights_pars_begin:u0,lights_toon_fragment:p0,lights_toon_pars_fragment:f0,lights_phong_fragment:m0,lights_phong_pars_fragment:g0,lights_physical_fragment:v0,lights_physical_pars_fragment:_0,lights_fragment_begin:b0,lights_fragment_maps:y0,lights_fragment_end:x0,lightprobes_pars_fragment:S0,logdepthbuf_fragment:M0,logdepthbuf_pars_fragment:E0,logdepthbuf_pars_vertex:A0,logdepthbuf_vertex:T0,map_fragment:w0,map_pars_fragment:C0,map_particle_fragment:R0,map_particle_pars_fragment:P0,metalnessmap_fragment:L0,metalnessmap_pars_fragment:D0,morphinstance_vertex:I0,morphcolor_vertex:N0,morphnormal_vertex:U0,morphtarget_pars_vertex:F0,morphtarget_vertex:O0,normal_fragment_begin:k0,normal_fragment_maps:B0,normal_pars_fragment:z0,normal_pars_vertex:H0,normal_vertex:V0,normalmap_pars_fragment:$0,clearcoat_normal_fragment_begin:G0,clearcoat_normal_fragment_maps:q0,clearcoat_pars_fragment:W0,iridescence_pars_fragment:X0,opaque_fragment:j0,packing:Y0,premultiplied_alpha_fragment:Z0,project_vertex:K0,dithering_fragment:J0,dithering_pars_fragment:Q0,roughnessmap_fragment:eb,roughnessmap_pars_fragment:tb,shadowmap_pars_fragment:nb,shadowmap_pars_vertex:ib,shadowmap_vertex:ab,shadowmask_pars_fragment:sb,skinbase_vertex:rb,skinning_pars_vertex:ob,skinning_vertex:lb,skinnormal_vertex:cb,specularmap_fragment:db,specularmap_pars_fragment:ub,tonemapping_fragment:hb,tonemapping_pars_fragment:pb,transmission_fragment:fb,transmission_pars_fragment:mb,uv_pars_fragment:gb,uv_pars_vertex:vb,uv_vertex:_b,worldpos_vertex:bb,background_vert:yb,background_frag:xb,backgroundCube_vert:Sb,backgroundCube_frag:Mb,cube_vert:Eb,cube_frag:Ab,depth_vert:Tb,depth_frag:wb,distance_vert:Cb,distance_frag:Rb,equirect_vert:Pb,equirect_frag:Lb,linedashed_vert:Db,linedashed_frag:Ib,meshbasic_vert:Nb,meshbasic_frag:Ub,meshlambert_vert:Fb,meshlambert_frag:Ob,meshmatcap_vert:kb,meshmatcap_frag:Bb,meshnormal_vert:zb,meshnormal_frag:Hb,meshphong_vert:Vb,meshphong_frag:$b,meshphysical_vert:Gb,meshphysical_frag:qb,meshtoon_vert:Wb,meshtoon_frag:Xb,points_vert:jb,points_frag:Yb,shadow_vert:Zb,shadow_frag:Kb,sprite_vert:Jb,sprite_frag:Qb},xe={common:{diffuse:{value:new rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ge}},envmap:{envMap:{value:null},envMapRotation:{value:new Ge},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ge},normalScale:{value:new le(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new F},probesMax:{value:new F},probesResolution:{value:new F}},points:{diffuse:{value:new rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0},uvTransform:{value:new Ge}},sprite:{diffuse:{value:new rt(16777215)},opacity:{value:1},center:{value:new le(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}}},An={basic:{uniforms:Ht([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.fog]),vertexShader:Ye.meshbasic_vert,fragmentShader:Ye.meshbasic_frag},lambert:{uniforms:Ht([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new rt(0)},envMapIntensity:{value:1}}]),vertexShader:Ye.meshlambert_vert,fragmentShader:Ye.meshlambert_frag},phong:{uniforms:Ht([xe.common,xe.specularmap,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,xe.lights,{emissive:{value:new rt(0)},specular:{value:new rt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphong_vert,fragmentShader:Ye.meshphong_frag},standard:{uniforms:Ht([xe.common,xe.envmap,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.roughnessmap,xe.metalnessmap,xe.fog,xe.lights,{emissive:{value:new rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag},toon:{uniforms:Ht([xe.common,xe.aomap,xe.lightmap,xe.emissivemap,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.gradientmap,xe.fog,xe.lights,{emissive:{value:new rt(0)}}]),vertexShader:Ye.meshtoon_vert,fragmentShader:Ye.meshtoon_frag},matcap:{uniforms:Ht([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,xe.fog,{matcap:{value:null}}]),vertexShader:Ye.meshmatcap_vert,fragmentShader:Ye.meshmatcap_frag},points:{uniforms:Ht([xe.points,xe.fog]),vertexShader:Ye.points_vert,fragmentShader:Ye.points_frag},dashed:{uniforms:Ht([xe.common,xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ye.linedashed_vert,fragmentShader:Ye.linedashed_frag},depth:{uniforms:Ht([xe.common,xe.displacementmap]),vertexShader:Ye.depth_vert,fragmentShader:Ye.depth_frag},normal:{uniforms:Ht([xe.common,xe.bumpmap,xe.normalmap,xe.displacementmap,{opacity:{value:1}}]),vertexShader:Ye.meshnormal_vert,fragmentShader:Ye.meshnormal_frag},sprite:{uniforms:Ht([xe.sprite,xe.fog]),vertexShader:Ye.sprite_vert,fragmentShader:Ye.sprite_frag},background:{uniforms:{uvTransform:{value:new Ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ye.background_vert,fragmentShader:Ye.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ge}},vertexShader:Ye.backgroundCube_vert,fragmentShader:Ye.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ye.cube_vert,fragmentShader:Ye.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ye.equirect_vert,fragmentShader:Ye.equirect_frag},distance:{uniforms:Ht([xe.common,xe.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ye.distance_vert,fragmentShader:Ye.distance_frag},shadow:{uniforms:Ht([xe.lights,xe.fog,{color:{value:new rt(0)},opacity:{value:1}}]),vertexShader:Ye.shadow_vert,fragmentShader:Ye.shadow_frag}};An.physical={uniforms:Ht([An.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ge},clearcoatNormalScale:{value:new le(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ge},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ge},sheen:{value:0},sheenColor:{value:new rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ge},transmissionSamplerSize:{value:new le},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ge},attenuationDistance:{value:0},attenuationColor:{value:new rt(0)},specularColor:{value:new rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ge},anisotropyVector:{value:new le},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ge}}]),vertexShader:Ye.meshphysical_vert,fragmentShader:Ye.meshphysical_frag};const tr={r:0,b:0,g:0},ey=new vt,rp=new Ge;rp.set(-1,0,0,0,1,0,0,0,1);function ty(n,e,t,i,a,s){const r=new rt(0);let o=a===!0?0:1,l,c,d=null,h=0,u=null;function p(C){let R=C.isScene===!0?C.background:null;if(R&&R.isTexture){const b=C.backgroundBlurriness>0;R=e.get(R,b)}return R}function v(C){let R=!1;const b=p(C);b===null?g(r,o):b&&b.isColor&&(g(b,1),R=!0);const M=n.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,s):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||R)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function S(C,R){const b=p(R);b&&(b.isCubeTexture||b.mapping===Fr)?(c===void 0&&(c=new gt(new Cs(1,1,1),new Fn({name:"BackgroundCubeMaterial",uniforms:Oa(An.backgroundCube.uniforms),vertexShader:An.backgroundCube.vertexShader,fragmentShader:An.backgroundCube.fragmentShader,side:Wt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,A,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=R.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(ey.makeRotationFromEuler(R.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(rp),c.material.toneMapped=et.getTransfer(b.colorSpace)!==lt,(d!==b||h!==b.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,d=b,h=b.version,u=n.toneMapping),c.layers.enableAll(),C.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new gt(new Or(2,2),new Fn({name:"BackgroundMaterial",uniforms:Oa(An.background.uniforms),vertexShader:An.background.vertexShader,fragmentShader:An.background.fragmentShader,side:Si,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,l.material.toneMapped=et.getTransfer(b.colorSpace)!==lt,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(d!==b||h!==b.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,d=b,h=b.version,u=n.toneMapping),l.layers.enableAll(),C.unshift(l,l.geometry,l.material,0,0,null))}function g(C,R){C.getRGB(tr,tp(n)),t.buffers.color.setClear(tr.r,tr.g,tr.b,R,s)}function f(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(C,R=1){r.set(C),o=R,g(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(C){o=C,g(r,o)},render:v,addToRenderList:S,dispose:f}}function ny(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},a=u(null);let s=a,r=!1;function o(E,D,I,V,U){let q=!1;const z=h(E,V,I,D);s!==z&&(s=z,c(s.object)),q=p(E,V,I,U),q&&v(E,V,I,U),U!==null&&e.update(U,n.ELEMENT_ARRAY_BUFFER),(q||r)&&(r=!1,b(E,D,I,V),U!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return n.createVertexArray()}function c(E){return n.bindVertexArray(E)}function d(E){return n.deleteVertexArray(E)}function h(E,D,I,V){const U=V.wireframe===!0;let q=i[D.id];q===void 0&&(q={},i[D.id]=q);const z=E.isInstancedMesh===!0?E.id:0;let J=q[z];J===void 0&&(J={},q[z]=J);let ne=J[I.id];ne===void 0&&(ne={},J[I.id]=ne);let he=ne[U];return he===void 0&&(he=u(l()),ne[U]=he),he}function u(E){const D=[],I=[],V=[];for(let U=0;U<t;U++)D[U]=0,I[U]=0,V[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:I,attributeDivisors:V,object:E,attributes:{},index:null}}function p(E,D,I,V){const U=s.attributes,q=D.attributes;let z=0;const J=I.getAttributes();for(const ne in J)if(J[ne].location>=0){const de=U[ne];let Se=q[ne];if(Se===void 0&&(ne==="instanceMatrix"&&E.instanceMatrix&&(Se=E.instanceMatrix),ne==="instanceColor"&&E.instanceColor&&(Se=E.instanceColor)),de===void 0||de.attribute!==Se||Se&&de.data!==Se.data)return!0;z++}return s.attributesNum!==z||s.index!==V}function v(E,D,I,V){const U={},q=D.attributes;let z=0;const J=I.getAttributes();for(const ne in J)if(J[ne].location>=0){let de=q[ne];de===void 0&&(ne==="instanceMatrix"&&E.instanceMatrix&&(de=E.instanceMatrix),ne==="instanceColor"&&E.instanceColor&&(de=E.instanceColor));const Se={};Se.attribute=de,de&&de.data&&(Se.data=de.data),U[ne]=Se,z++}s.attributes=U,s.attributesNum=z,s.index=V}function S(){const E=s.newAttributes;for(let D=0,I=E.length;D<I;D++)E[D]=0}function g(E){f(E,0)}function f(E,D){const I=s.newAttributes,V=s.enabledAttributes,U=s.attributeDivisors;I[E]=1,V[E]===0&&(n.enableVertexAttribArray(E),V[E]=1),U[E]!==D&&(n.vertexAttribDivisor(E,D),U[E]=D)}function C(){const E=s.newAttributes,D=s.enabledAttributes;for(let I=0,V=D.length;I<V;I++)D[I]!==E[I]&&(n.disableVertexAttribArray(I),D[I]=0)}function R(E,D,I,V,U,q,z){z===!0?n.vertexAttribIPointer(E,D,I,U,q):n.vertexAttribPointer(E,D,I,V,U,q)}function b(E,D,I,V){S();const U=V.attributes,q=I.getAttributes(),z=D.defaultAttributeValues;for(const J in q){const ne=q[J];if(ne.location>=0){let he=U[J];if(he===void 0&&(J==="instanceMatrix"&&E.instanceMatrix&&(he=E.instanceMatrix),J==="instanceColor"&&E.instanceColor&&(he=E.instanceColor)),he!==void 0){const de=he.normalized,Se=he.itemSize,qe=e.get(he);if(qe===void 0)continue;const ot=qe.buffer,Je=qe.type,Q=qe.bytesPerElement,pe=Je===n.INT||Je===n.UNSIGNED_INT||he.gpuType===oc;if(he.isInterleavedBufferAttribute){const re=he.data,Le=re.stride,ze=he.offset;if(re.isInstancedInterleavedBuffer){for(let Fe=0;Fe<ne.locationSize;Fe++)f(ne.location+Fe,re.meshPerAttribute);E.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let Fe=0;Fe<ne.locationSize;Fe++)g(ne.location+Fe);n.bindBuffer(n.ARRAY_BUFFER,ot);for(let Fe=0;Fe<ne.locationSize;Fe++)R(ne.location+Fe,Se/ne.locationSize,Je,de,Le*Q,(ze+Se/ne.locationSize*Fe)*Q,pe)}else{if(he.isInstancedBufferAttribute){for(let re=0;re<ne.locationSize;re++)f(ne.location+re,he.meshPerAttribute);E.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let re=0;re<ne.locationSize;re++)g(ne.location+re);n.bindBuffer(n.ARRAY_BUFFER,ot);for(let re=0;re<ne.locationSize;re++)R(ne.location+re,Se/ne.locationSize,Je,de,Se*Q,Se/ne.locationSize*re*Q,pe)}}else if(z!==void 0){const de=z[J];if(de!==void 0)switch(de.length){case 2:n.vertexAttrib2fv(ne.location,de);break;case 3:n.vertexAttrib3fv(ne.location,de);break;case 4:n.vertexAttrib4fv(ne.location,de);break;default:n.vertexAttrib1fv(ne.location,de)}}}}C()}function M(){x();for(const E in i){const D=i[E];for(const I in D){const V=D[I];for(const U in V){const q=V[U];for(const z in q)d(q[z].object),delete q[z];delete V[U]}}delete i[E]}}function A(E){if(i[E.id]===void 0)return;const D=i[E.id];for(const I in D){const V=D[I];for(const U in V){const q=V[U];for(const z in q)d(q[z].object),delete q[z];delete V[U]}}delete i[E.id]}function w(E){for(const D in i){const I=i[D];for(const V in I){const U=I[V];if(U[E.id]===void 0)continue;const q=U[E.id];for(const z in q)d(q[z].object),delete q[z];delete U[E.id]}}}function m(E){for(const D in i){const I=i[D],V=E.isInstancedMesh===!0?E.id:0,U=I[V];if(U!==void 0){for(const q in U){const z=U[q];for(const J in z)d(z[J].object),delete z[J];delete U[q]}delete I[V],Object.keys(I).length===0&&delete i[D]}}}function x(){P(),r=!0,s!==a&&(s=a,c(s.object))}function P(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:x,resetDefaultState:P,dispose:M,releaseStatesOfGeometry:A,releaseStatesOfObject:m,releaseStatesOfProgram:w,initAttributes:S,enableAttribute:g,disableUnusedAttributes:C}}function iy(n,e,t){let i;function a(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function r(l,c,d){d!==0&&(n.drawArraysInstanced(i,l,c,d),t.update(c,i,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,d);let u=0;for(let p=0;p<d;p++)u+=c[p];t.update(u,i,1)}this.setMode=a,this.render=s,this.renderInstances=r,this.renderMultiDraw=o}function ay(n,e,t,i){let a;function s(){if(a!==void 0)return a;if(e.has("EXT_texture_filter_anisotropic")===!0){const w=e.get("EXT_texture_filter_anisotropic");a=n.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function r(w){return!(w!==vn&&i.convert(w)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){const m=w===Jn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(w!==nn&&i.convert(w)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==wn&&!m)}function l(w){if(w==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=l(c);d!==c&&(Ve("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const h=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&u===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),C=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),R=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),M=n.getParameter(n.MAX_SAMPLES),A=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:v,maxTextureSize:S,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:C,maxVaryings:R,maxFragmentUniforms:b,maxSamples:M,samples:A}}function sy(n){const e=this;let t=null,i=0,a=!1,s=!1;const r=new gi,o=new Ge,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const p=h.length!==0||u||i!==0||a;return a=u,i=h.length,p},this.beginShadows=function(){s=!0,d(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,p){const v=h.clippingPlanes,S=h.clipIntersection,g=h.clipShadows,f=n.get(h);if(!a||v===null||v.length===0||s&&!g)s?d(null):c();else{const C=s?0:i,R=C*4;let b=f.clippingState||null;l.value=b,b=d(v,u,R,p);for(let M=0;M!==R;++M)b[M]=t[M];f.clippingState=b,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=C}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,u,p,v){const S=h!==null?h.length:0;let g=null;if(S!==0){if(g=l.value,v!==!0||g===null){const f=p+S*4,C=u.matrixWorldInverse;o.getNormalMatrix(C),(g===null||g.length<f)&&(g=new Float32Array(f));for(let R=0,b=p;R!==S;++R,b+=4)r.copy(h[R]).applyMatrix4(C,o),r.normal.toArray(g,b),g[b+3]=r.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,g}}const bi=4,Yd=[.125,.215,.35,.446,.526,.582],Ni=20,ry=256,Qa=new Ec,Zd=new rt;let wo=null,Co=0,Ro=0,Po=!1;const oy=new F;class Kd{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,a=100,s={}){const{size:r=256,position:o=oy}=s;wo=this._renderer.getRenderTarget(),Co=this._renderer.getActiveCubeFace(),Ro=this._renderer.getActiveMipmapLevel(),Po=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,a,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=eu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Qd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(wo,Co,Ro),this._renderer.xr.enabled=Po,e.scissorTest=!1,ha(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Gi||e.mapping===Na?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),wo=this._renderer.getRenderTarget(),Co=this._renderer.getActiveCubeFace(),Ro=this._renderer.getActiveMipmapLevel(),Po=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Bt,minFilter:Bt,generateMipmaps:!1,type:Jn,format:vn,colorSpace:Sr,depthBuffer:!1},a=Jd(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Jd(e,t,i);const{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=ly(s)),this._blurMaterial=dy(s,e,t),this._ggxMaterial=cy(s,e,t)}return a}_compileMaterial(e){const t=new gt(new Yt,e);this._renderer.compile(t,Qa)}_sceneToCubeUV(e,t,i,a,s){const l=new cn(90,1,t,i),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,p=h.toneMapping;h.getClearColor(Zd),h.toneMapping=Rn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(a),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new gt(new Cs,new $h({name:"PMREM.Background",side:Wt,depthWrite:!1,depthTest:!1})));const S=this._backgroundBox,g=S.material;let f=!1;const C=e.background;C?C.isColor&&(g.color.copy(C),e.background=null,f=!0):(g.color.copy(Zd),f=!0);for(let R=0;R<6;R++){const b=R%3;b===0?(l.up.set(0,c[R],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+d[R],s.y,s.z)):b===1?(l.up.set(0,0,c[R]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+d[R],s.z)):(l.up.set(0,c[R],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+d[R]));const M=this._cubeSize;ha(a,b*M,R>2?M:0,M,M),h.setRenderTarget(a),f&&h.render(S,l),h.render(e,l)}h.toneMapping=p,h.autoClear=u,e.background=C}_textureToCubeUV(e,t){const i=this._renderer,a=e.mapping===Gi||e.mapping===Na;a?(this._cubemapMaterial===null&&(this._cubemapMaterial=eu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Qd());const s=a?this._cubemapMaterial:this._equirectMaterial,r=this._lodMeshes[0];r.material=s;const o=s.uniforms;o.envMap.value=e;const l=this._cubeSize;ha(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(r,Qa)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const a=this._lodMeshes.length;for(let s=1;s<a;s++)this._applyGGXFilter(e,s-1,s);t.autoClear=i}_applyGGXFilter(e,t,i){const a=this._renderer,s=this._pingPongRenderTarget,r=this._ggxMaterial,o=this._lodMeshes[i];o.material=r;const l=r.uniforms,c=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(c*c-d*d),u=0+c*1.25,p=h*u,{_lodMax:v}=this,S=this._sizeLods[i],g=3*S*(i>v-bi?i-v+bi:0),f=4*(this._cubeSize-S);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=v-t,ha(s,g,f,3*S,2*S),a.setRenderTarget(s),a.render(o,Qa),l.envMap.value=s.texture,l.roughness.value=0,l.mipInt.value=v-i,ha(e,g,f,3*S,2*S),a.setRenderTarget(e),a.render(o,Qa)}_blur(e,t,i,a,s){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,i,a,"latitudinal",s),this._halfBlur(r,e,i,i,a,"longitudinal",s)}_halfBlur(e,t,i,a,s,r,o){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&Qe("blur direction must be either latitudinal or longitudinal!");const d=3,h=this._lodMeshes[a];h.material=c;const u=c.uniforms,p=this._sizeLods[i]-1,v=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*Ni-1),S=s/v,g=isFinite(s)?1+Math.floor(d*S):Ni;g>Ni&&Ve(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Ni}`);const f=[];let C=0;for(let w=0;w<Ni;++w){const m=w/S,x=Math.exp(-m*m/2);f.push(x),w===0?C+=x:w<g&&(C+=2*x)}for(let w=0;w<f.length;w++)f[w]=f[w]/C;u.envMap.value=e.texture,u.samples.value=g,u.weights.value=f,u.latitudinal.value=r==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:R}=this;u.dTheta.value=v,u.mipInt.value=R-i;const b=this._sizeLods[a],M=3*b*(a>R-bi?a-R+bi:0),A=4*(this._cubeSize-b);ha(t,M,A,3*b,2*b),l.setRenderTarget(t),l.render(h,Qa)}}function ly(n){const e=[],t=[],i=[];let a=n;const s=n-bi+1+Yd.length;for(let r=0;r<s;r++){const o=Math.pow(2,a);e.push(o);let l=1/o;r>n-bi?l=Yd[r-n+bi-1]:r===0&&(l=0),t.push(l);const c=1/(o-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,v=6,S=3,g=2,f=1,C=new Float32Array(S*v*p),R=new Float32Array(g*v*p),b=new Float32Array(f*v*p);for(let A=0;A<p;A++){const w=A%3*2/3-1,m=A>2?0:-1,x=[w,m,0,w+2/3,m,0,w+2/3,m+1,0,w,m,0,w+2/3,m+1,0,w,m+1,0];C.set(x,S*v*A),R.set(u,g*v*A);const P=[A,A,A,A,A,A];b.set(P,f*v*A)}const M=new Yt;M.setAttribute("position",new Ln(C,S)),M.setAttribute("uv",new Ln(R,g)),M.setAttribute("faceIndex",new Ln(b,f)),i.push(new gt(M,null)),a>bi&&a--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Jd(n,e,t){const i=new Pn(n,e,t);return i.texture.mapping=Fr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ha(n,e,t,i,a){n.viewport.set(e,t,i,a),n.scissor.set(e,t,i,a)}function cy(n,e,t){return new Fn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:ry,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:kr(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function dy(n,e,t){const i=new Float32Array(Ni),a=new F(0,1,0);return new Fn({name:"SphericalGaussianBlur",defines:{n:Ni,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:a}},vertexShader:kr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function Qd(){return new Fn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:kr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function eu(){return new Fn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:kr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function kr(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}class op extends Pn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},a=[i,i,i,i,i,i];this.texture=new Gh(a),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},a=new Cs(5,5,5),s=new Fn({name:"CubemapFromEquirect",uniforms:Oa(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Wt,blending:jn});s.uniforms.tEquirect.value=t;const r=new gt(a,s),o=t.minFilter;return t.minFilter===Oi&&(t.minFilter=Bt),new p_(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,i=!0,a=!0){const s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,i,a);e.setRenderTarget(s)}}function uy(n){let e=new WeakMap,t=new WeakMap,i=null;function a(u,p=!1){return u==null?null:p?r(u):s(u)}function s(u){if(u&&u.isTexture){const p=u.mapping;if(p===Zr||p===Kr)if(e.has(u)){const v=e.get(u).texture;return o(v,u.mapping)}else{const v=u.image;if(v&&v.height>0){const S=new op(v.height);return S.fromEquirectangularTexture(n,u),e.set(u,S),u.addEventListener("dispose",c),o(S.texture,u.mapping)}else return null}}return u}function r(u){if(u&&u.isTexture){const p=u.mapping,v=p===Zr||p===Kr,S=p===Gi||p===Na;if(v||S){let g=t.get(u);const f=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==f)return i===null&&(i=new Kd(n)),g=v?i.fromEquirectangular(u,g):i.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),g.texture;if(g!==void 0)return g.texture;{const C=u.image;return v&&C&&C.height>0||S&&C&&l(C)?(i===null&&(i=new Kd(n)),g=v?i.fromEquirectangular(u):i.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),u.addEventListener("dispose",d),g.texture):null}}}return u}function o(u,p){return p===Zr?u.mapping=Gi:p===Kr&&(u.mapping=Na),u}function l(u){let p=0;const v=6;for(let S=0;S<v;S++)u[S]!==void 0&&p++;return p===v}function c(u){const p=u.target;p.removeEventListener("dispose",c);const v=e.get(p);v!==void 0&&(e.delete(p),v.dispose())}function d(u){const p=u.target;p.removeEventListener("dispose",d);const v=t.get(p);v!==void 0&&(t.delete(p),v.dispose())}function h(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:a,dispose:h}}function hy(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const a=n.getExtension(i);return e[i]=a,a}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const a=t(i);return a===null&&wa("WebGLRenderer: "+i+" extension not supported."),a}}}function py(n,e,t,i){const a={},s=new WeakMap;function r(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const v in u.attributes)e.remove(u.attributes[v]);u.removeEventListener("dispose",r),delete a[u.id];const p=s.get(u);p&&(e.remove(p),s.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(h,u){return a[u.id]===!0||(u.addEventListener("dispose",r),a[u.id]=!0,t.memory.geometries++),u}function l(h){const u=h.attributes;for(const p in u)e.update(u[p],n.ARRAY_BUFFER)}function c(h){const u=[],p=h.index,v=h.attributes.position;let S=0;if(v===void 0)return;if(p!==null){const C=p.array;S=p.version;for(let R=0,b=C.length;R<b;R+=3){const M=C[R+0],A=C[R+1],w=C[R+2];u.push(M,A,A,w,w,M)}}else{const C=v.array;S=v.version;for(let R=0,b=C.length/3-1;R<b;R+=3){const M=R+0,A=R+1,w=R+2;u.push(M,A,A,w,w,M)}}const g=new(v.count>=65535?Vh:Hh)(u,1);g.version=S;const f=s.get(h);f&&e.remove(f),s.set(h,g)}function d(h){const u=s.get(h);if(u){const p=h.index;p!==null&&u.version<p.version&&c(h)}else c(h);return s.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function fy(n,e,t){let i;function a(h){i=h}let s,r;function o(h){s=h.type,r=h.bytesPerElement}function l(h,u){n.drawElements(i,u,s,h*r),t.update(u,i,1)}function c(h,u,p){p!==0&&(n.drawElementsInstanced(i,u,s,h*r,p),t.update(u,i,p))}function d(h,u,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,s,h,0,p);let S=0;for(let g=0;g<p;g++)S+=u[g];t.update(S,i,1)}this.setMode=a,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d}function my(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,o){switch(t.calls++,r){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:Qe("WebGLInfo: Unknown draw mode:",r);break}}function a(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:a,update:i}}function gy(n,e,t){const i=new WeakMap,a=new _t;function s(r,o,l){const c=r.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0;let u=i.get(o);if(u===void 0||u.count!==h){let P=function(){m.dispose(),i.delete(o),o.removeEventListener("dispose",P)};var p=P;u!==void 0&&u.texture.dispose();const v=o.morphAttributes.position!==void 0,S=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],C=o.morphAttributes.normal||[],R=o.morphAttributes.color||[];let b=0;v===!0&&(b=1),S===!0&&(b=2),g===!0&&(b=3);let M=o.attributes.position.count*b,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);const w=new Float32Array(M*A*4*h),m=new Bh(w,M,A,h);m.type=wn,m.needsUpdate=!0;const x=b*4;for(let E=0;E<h;E++){const D=f[E],I=C[E],V=R[E],U=M*A*4*E;for(let q=0;q<D.count;q++){const z=q*x;v===!0&&(a.fromBufferAttribute(D,q),w[U+z+0]=a.x,w[U+z+1]=a.y,w[U+z+2]=a.z,w[U+z+3]=0),S===!0&&(a.fromBufferAttribute(I,q),w[U+z+4]=a.x,w[U+z+5]=a.y,w[U+z+6]=a.z,w[U+z+7]=0),g===!0&&(a.fromBufferAttribute(V,q),w[U+z+8]=a.x,w[U+z+9]=a.y,w[U+z+10]=a.z,w[U+z+11]=V.itemSize===4?a.w:1)}}u={count:h,texture:m,size:new le(M,A)},i.set(o,u),o.addEventListener("dispose",P)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",r.morphTexture,t);else{let v=0;for(let g=0;g<c.length;g++)v+=c[g];const S=o.morphTargetsRelative?1:1-v;l.getUniforms().setValue(n,"morphTargetBaseInfluence",S),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function vy(n,e,t,i,a){let s=new WeakMap;function r(c){const d=a.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==d&&(e.update(u),s.set(u,d)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==d&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,d))),c.isSkinnedMesh){const p=c.skeleton;s.get(p)!==d&&(p.update(),s.set(p,d))}return u}function o(){s=new WeakMap}function l(c){const d=c.target;d.removeEventListener("dispose",l),i.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:r,dispose:o}}const _y={[Mh]:"LINEAR_TONE_MAPPING",[Eh]:"REINHARD_TONE_MAPPING",[Ah]:"CINEON_TONE_MAPPING",[Th]:"ACES_FILMIC_TONE_MAPPING",[Ch]:"AGX_TONE_MAPPING",[Rh]:"NEUTRAL_TONE_MAPPING",[wh]:"CUSTOM_TONE_MAPPING"};function by(n,e,t,i,a,s){const r=new Pn(e,t,{type:n,depthBuffer:a,stencilBuffer:s,samples:i?4:0,depthTexture:a?new Ua(e,t):void 0}),o=new Pn(e,t,{type:Jn,depthBuffer:!1,stencilBuffer:!1}),l=new Yt;l.setAttribute("position",new yt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new yt([0,2,0,0,2,0],2));const c=new o_({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new gt(l,c),h=new Ec(-1,1,1,-1,0,1);let u=null,p=null,v=!1,S,g=null,f=[],C=!1;this.setSize=function(R,b){r.setSize(R,b),o.setSize(R,b);for(let M=0;M<f.length;M++){const A=f[M];A.setSize&&A.setSize(R,b)}},this.setEffects=function(R){f=R,C=f.length>0&&f[0].isRenderPass===!0;const b=r.width,M=r.height;for(let A=0;A<f.length;A++){const w=f[A];w.setSize&&w.setSize(b,M)}},this.begin=function(R,b){if(v||R.toneMapping===Rn&&f.length===0)return!1;if(g=b,b!==null){const M=b.width,A=b.height;(r.width!==M||r.height!==A)&&this.setSize(M,A)}return C===!1&&R.setRenderTarget(r),S=R.toneMapping,R.toneMapping=Rn,!0},this.hasRenderPass=function(){return C},this.end=function(R,b){R.toneMapping=S,v=!0;let M=r,A=o;for(let w=0;w<f.length;w++){const m=f[w];if(m.enabled!==!1&&(m.render(R,A,M,b),m.needsSwap!==!1)){const x=M;M=A,A=x}}if(u!==R.outputColorSpace||p!==R.toneMapping){u=R.outputColorSpace,p=R.toneMapping,c.defines={},et.getTransfer(u)===lt&&(c.defines.SRGB_TRANSFER="");const w=_y[p];w&&(c.defines[w]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=M.texture,R.setRenderTarget(g),R.render(d,h),g=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){r.depthTexture&&r.depthTexture.dispose(),r.dispose(),o.dispose(),l.dispose(),c.dispose()}}const lp=new Vt,kl=new Ua(1,1),cp=new Bh,dp=new sv,up=new Gh,tu=[],nu=[],iu=new Float32Array(16),au=new Float32Array(9),su=new Float32Array(4);function $a(n,e,t){const i=n[0];if(i<=0||i>0)return n;const a=e*t;let s=tu[a];if(s===void 0&&(s=new Float32Array(a),tu[a]=s),e!==0){i.toArray(s,0);for(let r=1,o=0;r!==e;++r)o+=t,n[r].toArray(s,o)}return s}function Pt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Lt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Br(n,e){let t=nu[e];t===void 0&&(t=new Int32Array(e),nu[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function yy(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function xy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;n.uniform2fv(this.addr,e),Lt(t,e)}}function Sy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Pt(t,e))return;n.uniform3fv(this.addr,e),Lt(t,e)}}function My(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;n.uniform4fv(this.addr,e),Lt(t,e)}}function Ey(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Pt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Lt(t,e)}else{if(Pt(t,i))return;su.set(i),n.uniformMatrix2fv(this.addr,!1,su),Lt(t,i)}}function Ay(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Pt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Lt(t,e)}else{if(Pt(t,i))return;au.set(i),n.uniformMatrix3fv(this.addr,!1,au),Lt(t,i)}}function Ty(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Pt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Lt(t,e)}else{if(Pt(t,i))return;iu.set(i),n.uniformMatrix4fv(this.addr,!1,iu),Lt(t,i)}}function wy(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Cy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;n.uniform2iv(this.addr,e),Lt(t,e)}}function Ry(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Pt(t,e))return;n.uniform3iv(this.addr,e),Lt(t,e)}}function Py(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;n.uniform4iv(this.addr,e),Lt(t,e)}}function Ly(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Dy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Pt(t,e))return;n.uniform2uiv(this.addr,e),Lt(t,e)}}function Iy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Pt(t,e))return;n.uniform3uiv(this.addr,e),Lt(t,e)}}function Ny(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Pt(t,e))return;n.uniform4uiv(this.addr,e),Lt(t,e)}}function Uy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a);let s;this.type===n.SAMPLER_2D_SHADOW?(kl.compareFunction=t.isReversedDepthBuffer()?fc:pc,s=kl):s=lp,t.setTexture2D(e||s,a)}function Fy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture3D(e||dp,a)}function Oy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTextureCube(e||up,a)}function ky(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture2DArray(e||cp,a)}function By(n){switch(n){case 5126:return yy;case 35664:return xy;case 35665:return Sy;case 35666:return My;case 35674:return Ey;case 35675:return Ay;case 35676:return Ty;case 5124:case 35670:return wy;case 35667:case 35671:return Cy;case 35668:case 35672:return Ry;case 35669:case 35673:return Py;case 5125:return Ly;case 36294:return Dy;case 36295:return Iy;case 36296:return Ny;case 35678:case 36198:case 36298:case 36306:case 35682:return Uy;case 35679:case 36299:case 36307:return Fy;case 35680:case 36300:case 36308:case 36293:return Oy;case 36289:case 36303:case 36311:case 36292:return ky}}function zy(n,e){n.uniform1fv(this.addr,e)}function Hy(n,e){const t=$a(e,this.size,2);n.uniform2fv(this.addr,t)}function Vy(n,e){const t=$a(e,this.size,3);n.uniform3fv(this.addr,t)}function $y(n,e){const t=$a(e,this.size,4);n.uniform4fv(this.addr,t)}function Gy(n,e){const t=$a(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function qy(n,e){const t=$a(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Wy(n,e){const t=$a(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Xy(n,e){n.uniform1iv(this.addr,e)}function jy(n,e){n.uniform2iv(this.addr,e)}function Yy(n,e){n.uniform3iv(this.addr,e)}function Zy(n,e){n.uniform4iv(this.addr,e)}function Ky(n,e){n.uniform1uiv(this.addr,e)}function Jy(n,e){n.uniform2uiv(this.addr,e)}function Qy(n,e){n.uniform3uiv(this.addr,e)}function ex(n,e){n.uniform4uiv(this.addr,e)}function tx(n,e,t){const i=this.cache,a=e.length,s=Br(t,a);Pt(i,s)||(n.uniform1iv(this.addr,s),Lt(i,s));let r;this.type===n.SAMPLER_2D_SHADOW?r=kl:r=lp;for(let o=0;o!==a;++o)t.setTexture2D(e[o]||r,s[o])}function nx(n,e,t){const i=this.cache,a=e.length,s=Br(t,a);Pt(i,s)||(n.uniform1iv(this.addr,s),Lt(i,s));for(let r=0;r!==a;++r)t.setTexture3D(e[r]||dp,s[r])}function ix(n,e,t){const i=this.cache,a=e.length,s=Br(t,a);Pt(i,s)||(n.uniform1iv(this.addr,s),Lt(i,s));for(let r=0;r!==a;++r)t.setTextureCube(e[r]||up,s[r])}function ax(n,e,t){const i=this.cache,a=e.length,s=Br(t,a);Pt(i,s)||(n.uniform1iv(this.addr,s),Lt(i,s));for(let r=0;r!==a;++r)t.setTexture2DArray(e[r]||cp,s[r])}function sx(n){switch(n){case 5126:return zy;case 35664:return Hy;case 35665:return Vy;case 35666:return $y;case 35674:return Gy;case 35675:return qy;case 35676:return Wy;case 5124:case 35670:return Xy;case 35667:case 35671:return jy;case 35668:case 35672:return Yy;case 35669:case 35673:return Zy;case 5125:return Ky;case 36294:return Jy;case 36295:return Qy;case 36296:return ex;case 35678:case 36198:case 36298:case 36306:case 35682:return tx;case 35679:case 36299:case 36307:return nx;case 35680:case 36300:case 36308:case 36293:return ix;case 36289:case 36303:case 36311:case 36292:return ax}}class rx{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=By(t.type)}}class ox{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=sx(t.type)}}class lx{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const a=this.seq;for(let s=0,r=a.length;s!==r;++s){const o=a[s];o.setValue(e,t[o.id],i)}}}const Lo=/(\w+)(\])?(\[|\.)?/g;function ru(n,e){n.seq.push(e),n.map[e.id]=e}function cx(n,e,t){const i=n.name,a=i.length;for(Lo.lastIndex=0;;){const s=Lo.exec(i),r=Lo.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===a){ru(t,c===void 0?new rx(o,n,e):new ox(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new lx(o),ru(t,h)),t=h}}}class hr{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const o=e.getActiveUniform(t,r),l=e.getUniformLocation(t,o.name);cx(o,l,this)}const a=[],s=[];for(const r of this.seq)r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW?a.push(r):s.push(r);a.length>0&&(this.seq=a.concat(s))}setValue(e,t,i,a){const s=this.map[t];s!==void 0&&s.setValue(e,i,a)}setOptional(e,t,i){const a=t[i];a!==void 0&&this.setValue(e,i,a)}static upload(e,t,i,a){for(let s=0,r=t.length;s!==r;++s){const o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,a)}}static seqWithValue(e,t){const i=[];for(let a=0,s=e.length;a!==s;++a){const r=e[a];r.id in t&&i.push(r)}return i}}function ou(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const dx=37297;let ux=0;function hx(n,e){const t=n.split(`
`),i=[],a=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let r=a;r<s;r++){const o=r+1;i.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return i.join(`
`)}const lu=new Ge;function px(n){et._getMatrix(lu,et.workingColorSpace,n);const e=`mat3( ${lu.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(n)){case Mr:return[e,"LinearTransferOETF"];case lt:return[e,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function cu(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+hx(n.getShaderSource(e),o)}else return s}function fx(n,e){const t=px(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const mx={[Mh]:"Linear",[Eh]:"Reinhard",[Ah]:"Cineon",[Th]:"ACESFilmic",[Ch]:"AgX",[Rh]:"Neutral",[wh]:"Custom"};function gx(n,e){const t=mx[e];return t===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const nr=new F;function vx(){et.getLuminanceCoefficients(nr);const n=nr.x.toFixed(4),e=nr.y.toFixed(4),t=nr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function _x(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(as).join(`
`)}function bx(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function yx(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){const s=n.getActiveAttrib(e,a),r=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[r]={type:s.type,location:n.getAttribLocation(e,r),locationSize:o}}return t}function as(n){return n!==""}function du(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function uu(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const xx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Bl(n){return n.replace(xx,Mx)}const Sx=new Map;function Mx(n,e){let t=Ye[e];if(t===void 0){const i=Sx.get(e);if(i!==void 0)t=Ye[i],Ve('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Bl(t)}const Ex=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function hu(n){return n.replace(Ex,Ax)}function Ax(n,e,t,i){let a="";for(let s=parseInt(e);s<parseInt(t);s++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return a}function pu(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}const Tx={[rr]:"SHADOWMAP_TYPE_PCF",[ns]:"SHADOWMAP_TYPE_VSM"};function wx(n){return Tx[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const Cx={[Gi]:"ENVMAP_TYPE_CUBE",[Na]:"ENVMAP_TYPE_CUBE",[Fr]:"ENVMAP_TYPE_CUBE_UV"};function Rx(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":Cx[n.envMapMode]||"ENVMAP_TYPE_CUBE"}const Px={[Na]:"ENVMAP_MODE_REFRACTION"};function Lx(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Px[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const Dx={[Sh]:"ENVMAP_BLENDING_MULTIPLY",[Og]:"ENVMAP_BLENDING_MIX",[kg]:"ENVMAP_BLENDING_ADD"};function Ix(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Dx[n.combine]||"ENVMAP_BLENDING_NONE"}function Nx(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function Ux(n,e,t,i){const a=n.getContext(),s=t.defines;let r=t.vertexShader,o=t.fragmentShader;const l=wx(t),c=Rx(t),d=Lx(t),h=Ix(t),u=Nx(t),p=_x(t),v=bx(s),S=a.createProgram();let g,f,C=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(as).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(as).join(`
`),f.length>0&&(f+=`
`)):(g=[pu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(as).join(`
`),f=[pu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Rn?"#define TONE_MAPPING":"",t.toneMapping!==Rn?Ye.tonemapping_pars_fragment:"",t.toneMapping!==Rn?gx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ye.colorspace_pars_fragment,fx("linearToOutputTexel",t.outputColorSpace),vx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(as).join(`
`)),r=Bl(r),r=du(r,t),r=uu(r,t),o=Bl(o),o=du(o,t),o=uu(o,t),r=hu(r),o=hu(o),t.isRawShaderMaterial!==!0&&(C=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",t.glslVersion===fd?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===fd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const R=C+g+r,b=C+f+o,M=ou(a,a.VERTEX_SHADER,R),A=ou(a,a.FRAGMENT_SHADER,b);a.attachShader(S,M),a.attachShader(S,A),t.index0AttributeName!==void 0?a.bindAttribLocation(S,0,t.index0AttributeName):t.hasPositionAttribute===!0&&a.bindAttribLocation(S,0,"position"),a.linkProgram(S);function w(E){if(n.debug.checkShaderErrors){const D=a.getProgramInfoLog(S)||"",I=a.getShaderInfoLog(M)||"",V=a.getShaderInfoLog(A)||"",U=D.trim(),q=I.trim(),z=V.trim();let J=!0,ne=!0;if(a.getProgramParameter(S,a.LINK_STATUS)===!1)if(J=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(a,S,M,A);else{const he=cu(a,M,"vertex"),de=cu(a,A,"fragment");Qe("WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(S,a.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+U+`
`+he+`
`+de)}else U!==""?Ve("WebGLProgram: Program Info Log:",U):(q===""||z==="")&&(ne=!1);ne&&(E.diagnostics={runnable:J,programLog:U,vertexShader:{log:q,prefix:g},fragmentShader:{log:z,prefix:f}})}a.deleteShader(M),a.deleteShader(A),m=new hr(a,S),x=yx(a,S)}let m;this.getUniforms=function(){return m===void 0&&w(this),m};let x;this.getAttributes=function(){return x===void 0&&w(this),x};let P=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=a.getProgramParameter(S,dx)),P},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(S),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ux++,this.cacheKey=e,this.usedTimes=1,this.program=S,this.vertexShader=M,this.fragmentShader=A,this}let Fx=0;class Ox{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const a=this._getShaderCacheForMaterial(e);return a.has(t)===!1&&(a.add(t),t.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new kx(e),t.set(e,i)),i}}class kx{constructor(e){this.id=Fx++,this.code=e,this.usedTimes=0}}function Bx(n){return n===qi||n===yr||n===xr}function zx(n,e,t,i,a,s){const r=new gc,o=new Ox,l=new Set,c=[],d=new Map,h=i.logarithmicDepthBuffer;let u=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(m){return l.add(m),m===0?"uv":`uv${m}`}function S(m,x,P,E,D,I){const V=E.fog,U=D.geometry,q=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?E.environment:null,z=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,J=e.get(m.envMap||q,z),ne=J&&J.mapping===Fr?J.image.height:null,he=p[m.type];m.precision!==null&&(u=i.getMaxPrecision(m.precision),u!==m.precision&&Ve("WebGLProgram.getParameters:",m.precision,"not supported, using",u,"instead."));const de=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,Se=de!==void 0?de.length:0;let qe=0;U.morphAttributes.position!==void 0&&(qe=1),U.morphAttributes.normal!==void 0&&(qe=2),U.morphAttributes.color!==void 0&&(qe=3);let ot,Je,Q,pe;if(he){const Re=An[he];ot=Re.vertexShader,Je=Re.fragmentShader}else{ot=m.vertexShader,Je=m.fragmentShader;const Re=o.getVertexShaderStage(m),xt=o.getFragmentShaderStage(m);o.update(m,Re,xt),Q=Re.id,pe=xt.id}const re=n.getRenderTarget(),Le=n.state.buffers.depth.getReversed(),ze=D.isInstancedMesh===!0,Fe=D.isBatchedMesh===!0,tt=!!m.map,$e=!!m.matcap,k=!!J,X=!!m.aoMap,K=!!m.lightMap,oe=!!m.bumpMap&&m.wireframe===!1,ie=!!m.normalMap,me=!!m.displacementMap,ce=!!m.emissiveMap,Ce=!!m.metalnessMap,Oe=!!m.roughnessMap,N=m.anisotropy>0,nt=m.clearcoat>0,je=m.dispersion>0,T=m.iridescence>0,_=m.sheen>0,H=m.transmission>0,W=N&&!!m.anisotropyMap,Y=nt&&!!m.clearcoatMap,ue=nt&&!!m.clearcoatNormalMap,fe=nt&&!!m.clearcoatRoughnessMap,Z=T&&!!m.iridescenceMap,te=T&&!!m.iridescenceThicknessMap,ve=_&&!!m.sheenColorMap,Ie=_&&!!m.sheenRoughnessMap,ye=!!m.specularMap,_e=!!m.specularColorMap,Be=!!m.specularIntensityMap,He=H&&!!m.transmissionMap,We=H&&!!m.thicknessMap,O=!!m.gradientMap,ge=!!m.alphaMap,ee=m.alphaTest>0,be=!!m.alphaHash,Ae=!!m.extensions;let ae=Rn;m.toneMapped&&(re===null||re.isXRRenderTarget===!0)&&(ae=n.toneMapping);const De={shaderID:he,shaderType:m.type,shaderName:m.name,vertexShader:ot,fragmentShader:Je,defines:m.defines,customVertexShaderID:Q,customFragmentShaderID:pe,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:u,batching:Fe,batchingColor:Fe&&D._colorsTexture!==null,instancing:ze,instancingColor:ze&&D.instanceColor!==null,instancingMorph:ze&&D.morphTexture!==null,outputColorSpace:re===null?n.outputColorSpace:re.isXRRenderTarget===!0?re.texture.colorSpace:et.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:tt,matcap:$e,envMap:k,envMapMode:k&&J.mapping,envMapCubeUVHeight:ne,aoMap:X,lightMap:K,bumpMap:oe,normalMap:ie,displacementMap:me,emissiveMap:ce,normalMapObjectSpace:ie&&m.normalMapType===Hg,normalMapTangentSpace:ie&&m.normalMapType===Dl,packedNormalMap:ie&&m.normalMapType===Dl&&Bx(m.normalMap.format),metalnessMap:Ce,roughnessMap:Oe,anisotropy:N,anisotropyMap:W,clearcoat:nt,clearcoatMap:Y,clearcoatNormalMap:ue,clearcoatRoughnessMap:fe,dispersion:je,iridescence:T,iridescenceMap:Z,iridescenceThicknessMap:te,sheen:_,sheenColorMap:ve,sheenRoughnessMap:Ie,specularMap:ye,specularColorMap:_e,specularIntensityMap:Be,transmission:H,transmissionMap:He,thicknessMap:We,gradientMap:O,opaque:m.transparent===!1&&m.blending===Ta&&m.alphaToCoverage===!1,alphaMap:ge,alphaTest:ee,alphaHash:be,combine:m.combine,mapUv:tt&&v(m.map.channel),aoMapUv:X&&v(m.aoMap.channel),lightMapUv:K&&v(m.lightMap.channel),bumpMapUv:oe&&v(m.bumpMap.channel),normalMapUv:ie&&v(m.normalMap.channel),displacementMapUv:me&&v(m.displacementMap.channel),emissiveMapUv:ce&&v(m.emissiveMap.channel),metalnessMapUv:Ce&&v(m.metalnessMap.channel),roughnessMapUv:Oe&&v(m.roughnessMap.channel),anisotropyMapUv:W&&v(m.anisotropyMap.channel),clearcoatMapUv:Y&&v(m.clearcoatMap.channel),clearcoatNormalMapUv:ue&&v(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:fe&&v(m.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&v(m.iridescenceMap.channel),iridescenceThicknessMapUv:te&&v(m.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&v(m.sheenColorMap.channel),sheenRoughnessMapUv:Ie&&v(m.sheenRoughnessMap.channel),specularMapUv:ye&&v(m.specularMap.channel),specularColorMapUv:_e&&v(m.specularColorMap.channel),specularIntensityMapUv:Be&&v(m.specularIntensityMap.channel),transmissionMapUv:He&&v(m.transmissionMap.channel),thicknessMapUv:We&&v(m.thicknessMap.channel),alphaMapUv:ge&&v(m.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ie||N),vertexNormals:!!U.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!U.attributes.uv&&(tt||ge),fog:!!V,useFog:m.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||U.attributes.normal===void 0&&ie===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Le,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:Se,morphTextureStride:qe,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numLightProbeGrids:I.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:ae,decodeVideoTexture:tt&&m.map.isVideoTexture===!0&&et.getTransfer(m.map.colorSpace)===lt,decodeVideoTextureEmissive:ce&&m.emissiveMap.isVideoTexture===!0&&et.getTransfer(m.emissiveMap.colorSpace)===lt,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Tn,flipSided:m.side===Wt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Ae&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ae&&m.extensions.multiDraw===!0||Fe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return De.vertexUv1s=l.has(1),De.vertexUv2s=l.has(2),De.vertexUv3s=l.has(3),l.clear(),De}function g(m){const x=[];if(m.shaderID?x.push(m.shaderID):(x.push(m.customVertexShaderID),x.push(m.customFragmentShaderID)),m.defines!==void 0)for(const P in m.defines)x.push(P),x.push(m.defines[P]);return m.isRawShaderMaterial===!1&&(f(x,m),C(x,m),x.push(n.outputColorSpace)),x.push(m.customProgramCacheKey),x.join()}function f(m,x){m.push(x.precision),m.push(x.outputColorSpace),m.push(x.envMapMode),m.push(x.envMapCubeUVHeight),m.push(x.mapUv),m.push(x.alphaMapUv),m.push(x.lightMapUv),m.push(x.aoMapUv),m.push(x.bumpMapUv),m.push(x.normalMapUv),m.push(x.displacementMapUv),m.push(x.emissiveMapUv),m.push(x.metalnessMapUv),m.push(x.roughnessMapUv),m.push(x.anisotropyMapUv),m.push(x.clearcoatMapUv),m.push(x.clearcoatNormalMapUv),m.push(x.clearcoatRoughnessMapUv),m.push(x.iridescenceMapUv),m.push(x.iridescenceThicknessMapUv),m.push(x.sheenColorMapUv),m.push(x.sheenRoughnessMapUv),m.push(x.specularMapUv),m.push(x.specularColorMapUv),m.push(x.specularIntensityMapUv),m.push(x.transmissionMapUv),m.push(x.thicknessMapUv),m.push(x.combine),m.push(x.fogExp2),m.push(x.sizeAttenuation),m.push(x.morphTargetsCount),m.push(x.morphAttributeCount),m.push(x.numDirLights),m.push(x.numPointLights),m.push(x.numSpotLights),m.push(x.numSpotLightMaps),m.push(x.numHemiLights),m.push(x.numRectAreaLights),m.push(x.numDirLightShadows),m.push(x.numPointLightShadows),m.push(x.numSpotLightShadows),m.push(x.numSpotLightShadowsWithMaps),m.push(x.numLightProbes),m.push(x.shadowMapType),m.push(x.toneMapping),m.push(x.numClippingPlanes),m.push(x.numClipIntersection),m.push(x.depthPacking)}function C(m,x){r.disableAll(),x.instancing&&r.enable(0),x.instancingColor&&r.enable(1),x.instancingMorph&&r.enable(2),x.matcap&&r.enable(3),x.envMap&&r.enable(4),x.normalMapObjectSpace&&r.enable(5),x.normalMapTangentSpace&&r.enable(6),x.clearcoat&&r.enable(7),x.iridescence&&r.enable(8),x.alphaTest&&r.enable(9),x.vertexColors&&r.enable(10),x.vertexAlphas&&r.enable(11),x.vertexUv1s&&r.enable(12),x.vertexUv2s&&r.enable(13),x.vertexUv3s&&r.enable(14),x.vertexTangents&&r.enable(15),x.anisotropy&&r.enable(16),x.alphaHash&&r.enable(17),x.batching&&r.enable(18),x.dispersion&&r.enable(19),x.batchingColor&&r.enable(20),x.gradientMap&&r.enable(21),x.packedNormalMap&&r.enable(22),x.vertexNormals&&r.enable(23),m.push(r.mask),r.disableAll(),x.fog&&r.enable(0),x.useFog&&r.enable(1),x.flatShading&&r.enable(2),x.logarithmicDepthBuffer&&r.enable(3),x.reversedDepthBuffer&&r.enable(4),x.skinning&&r.enable(5),x.morphTargets&&r.enable(6),x.morphNormals&&r.enable(7),x.morphColors&&r.enable(8),x.premultipliedAlpha&&r.enable(9),x.shadowMapEnabled&&r.enable(10),x.doubleSided&&r.enable(11),x.flipSided&&r.enable(12),x.useDepthPacking&&r.enable(13),x.dithering&&r.enable(14),x.transmission&&r.enable(15),x.sheen&&r.enable(16),x.opaque&&r.enable(17),x.pointsUvs&&r.enable(18),x.decodeVideoTexture&&r.enable(19),x.decodeVideoTextureEmissive&&r.enable(20),x.alphaToCoverage&&r.enable(21),x.numLightProbeGrids>0&&r.enable(22),x.hasPositionAttribute&&r.enable(23),m.push(r.mask)}function R(m){const x=p[m.type];let P;if(x){const E=An[x];P=a_.clone(E.uniforms)}else P=m.uniforms;return P}function b(m,x){let P=d.get(x);return P!==void 0?++P.usedTimes:(P=new Ux(n,x,m,a),c.push(P),d.set(x,P)),P}function M(m){if(--m.usedTimes===0){const x=c.indexOf(m);c[x]=c[c.length-1],c.pop(),d.delete(m.cacheKey),m.destroy()}}function A(m){o.remove(m)}function w(){o.dispose()}return{getParameters:S,getProgramCacheKey:g,getUniforms:R,acquireProgram:b,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:w}}function Hx(){let n=new WeakMap;function e(r){return n.has(r)}function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function i(r){n.delete(r)}function a(r,o,l){n.get(r)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:a,dispose:s}}function Vx(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function fu(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function mu(){const n=[];let e=0;const t=[],i=[],a=[];function s(){e=0,t.length=0,i.length=0,a.length=0}function r(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,v,S,g,f){let C=n[e];return C===void 0?(C={id:u.id,object:u,geometry:p,material:v,materialVariant:r(u),groupOrder:S,renderOrder:u.renderOrder,z:g,group:f},n[e]=C):(C.id=u.id,C.object=u,C.geometry=p,C.material=v,C.materialVariant=r(u),C.groupOrder=S,C.renderOrder=u.renderOrder,C.z=g,C.group=f),e++,C}function l(u,p,v,S,g,f){const C=o(u,p,v,S,g,f);v.transmission>0?i.push(C):v.transparent===!0?a.push(C):t.push(C)}function c(u,p,v,S,g,f){const C=o(u,p,v,S,g,f);v.transmission>0?i.unshift(C):v.transparent===!0?a.unshift(C):t.unshift(C)}function d(u,p,v){t.length>1&&t.sort(u||Vx),i.length>1&&i.sort(p||fu),a.length>1&&a.sort(p||fu),v&&(t.reverse(),i.reverse(),a.reverse())}function h(){for(let u=e,p=n.length;u<p;u++){const v=n[u];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:i,transparent:a,init:s,push:l,unshift:c,finish:h,sort:d}}function $x(){let n=new WeakMap;function e(i,a){const s=n.get(i);let r;return s===void 0?(r=new mu,n.set(i,[r])):a>=s.length?(r=new mu,s.push(r)):r=s[a],r}function t(){n=new WeakMap}return{get:e,dispose:t}}function Gx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new F,color:new rt};break;case"SpotLight":t={position:new F,direction:new F,color:new rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new rt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new rt,groundColor:new rt};break;case"RectAreaLight":t={color:new rt,position:new F,halfWidth:new F,halfHeight:new F};break}return n[e.id]=t,t}}}function qx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new le,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let Wx=0;function Xx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function jx(n){const e=new Gx,t=qx(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new F);const a=new F,s=new vt,r=new vt;function o(c){let d=0,h=0,u=0;for(let x=0;x<9;x++)i.probe[x].set(0,0,0);let p=0,v=0,S=0,g=0,f=0,C=0,R=0,b=0,M=0,A=0,w=0;c.sort(Xx);for(let x=0,P=c.length;x<P;x++){const E=c[x],D=E.color,I=E.intensity,V=E.distance;let U=null;if(E.shadow&&E.shadow.map&&(E.shadow.map.texture.format===qi?U=E.shadow.map.texture:U=E.shadow.map.depthTexture||E.shadow.map.texture),E.isAmbientLight)d+=D.r*I,h+=D.g*I,u+=D.b*I;else if(E.isLightProbe){for(let q=0;q<9;q++)i.probe[q].addScaledVector(E.sh.coefficients[q],I);w++}else if(E.isDirectionalLight){const q=e.get(E);if(q.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){const z=E.shadow,J=t.get(E);J.shadowIntensity=z.intensity,J.shadowBias=z.bias,J.shadowNormalBias=z.normalBias,J.shadowRadius=z.radius,J.shadowMapSize=z.mapSize,i.directionalShadow[p]=J,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=E.shadow.matrix,C++}i.directional[p]=q,p++}else if(E.isSpotLight){const q=e.get(E);q.position.setFromMatrixPosition(E.matrixWorld),q.color.copy(D).multiplyScalar(I),q.distance=V,q.coneCos=Math.cos(E.angle),q.penumbraCos=Math.cos(E.angle*(1-E.penumbra)),q.decay=E.decay,i.spot[S]=q;const z=E.shadow;if(E.map&&(i.spotLightMap[M]=E.map,M++,z.updateMatrices(E),E.castShadow&&A++),i.spotLightMatrix[S]=z.matrix,E.castShadow){const J=t.get(E);J.shadowIntensity=z.intensity,J.shadowBias=z.bias,J.shadowNormalBias=z.normalBias,J.shadowRadius=z.radius,J.shadowMapSize=z.mapSize,i.spotShadow[S]=J,i.spotShadowMap[S]=U,b++}S++}else if(E.isRectAreaLight){const q=e.get(E);q.color.copy(D).multiplyScalar(I),q.halfWidth.set(E.width*.5,0,0),q.halfHeight.set(0,E.height*.5,0),i.rectArea[g]=q,g++}else if(E.isPointLight){const q=e.get(E);if(q.color.copy(E.color).multiplyScalar(E.intensity),q.distance=E.distance,q.decay=E.decay,E.castShadow){const z=E.shadow,J=t.get(E);J.shadowIntensity=z.intensity,J.shadowBias=z.bias,J.shadowNormalBias=z.normalBias,J.shadowRadius=z.radius,J.shadowMapSize=z.mapSize,J.shadowCameraNear=z.camera.near,J.shadowCameraFar=z.camera.far,i.pointShadow[v]=J,i.pointShadowMap[v]=U,i.pointShadowMatrix[v]=E.shadow.matrix,R++}i.point[v]=q,v++}else if(E.isHemisphereLight){const q=e.get(E);q.skyColor.copy(E.color).multiplyScalar(I),q.groundColor.copy(E.groundColor).multiplyScalar(I),i.hemi[f]=q,f++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=xe.LTC_FLOAT_1,i.rectAreaLTC2=xe.LTC_FLOAT_2):(i.rectAreaLTC1=xe.LTC_HALF_1,i.rectAreaLTC2=xe.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=u;const m=i.hash;(m.directionalLength!==p||m.pointLength!==v||m.spotLength!==S||m.rectAreaLength!==g||m.hemiLength!==f||m.numDirectionalShadows!==C||m.numPointShadows!==R||m.numSpotShadows!==b||m.numSpotMaps!==M||m.numLightProbes!==w)&&(i.directional.length=p,i.spot.length=S,i.rectArea.length=g,i.point.length=v,i.hemi.length=f,i.directionalShadow.length=C,i.directionalShadowMap.length=C,i.pointShadow.length=R,i.pointShadowMap.length=R,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=C,i.pointShadowMatrix.length=R,i.spotLightMatrix.length=b+M-A,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=w,m.directionalLength=p,m.pointLength=v,m.spotLength=S,m.rectAreaLength=g,m.hemiLength=f,m.numDirectionalShadows=C,m.numPointShadows=R,m.numSpotShadows=b,m.numSpotMaps=M,m.numLightProbes=w,i.version=Wx++)}function l(c,d){let h=0,u=0,p=0,v=0,S=0;const g=d.matrixWorldInverse;for(let f=0,C=c.length;f<C;f++){const R=c[f];if(R.isDirectionalLight){const b=i.directional[h];b.direction.setFromMatrixPosition(R.matrixWorld),a.setFromMatrixPosition(R.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(g),h++}else if(R.isSpotLight){const b=i.spot[p];b.position.setFromMatrixPosition(R.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(R.matrixWorld),a.setFromMatrixPosition(R.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(g),p++}else if(R.isRectAreaLight){const b=i.rectArea[v];b.position.setFromMatrixPosition(R.matrixWorld),b.position.applyMatrix4(g),r.identity(),s.copy(R.matrixWorld),s.premultiply(g),r.extractRotation(s),b.halfWidth.set(R.width*.5,0,0),b.halfHeight.set(0,R.height*.5,0),b.halfWidth.applyMatrix4(r),b.halfHeight.applyMatrix4(r),v++}else if(R.isPointLight){const b=i.point[u];b.position.setFromMatrixPosition(R.matrixWorld),b.position.applyMatrix4(g),u++}else if(R.isHemisphereLight){const b=i.hemi[S];b.direction.setFromMatrixPosition(R.matrixWorld),b.direction.transformDirection(g),S++}}}return{setup:o,setupView:l,state:i}}function gu(n){const e=new jx(n),t=[],i=[],a=[];function s(u){h.camera=u,t.length=0,i.length=0,a.length=0}function r(u){t.push(u)}function o(u){i.push(u)}function l(u){a.push(u)}function c(){e.setup(t)}function d(u){e.setupView(t,u)}const h={lightsArray:t,shadowsArray:i,lightProbeGridArray:a,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:c,setupLightsView:d,pushLight:r,pushShadow:o,pushLightProbeGrid:l}}function Yx(n){let e=new WeakMap;function t(a,s=0){const r=e.get(a);let o;return r===void 0?(o=new gu(n),e.set(a,[o])):s>=r.length?(o=new gu(n),r.push(o)):o=r[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const Zx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Kx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Jx=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],Qx=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],vu=new vt,es=new F,Do=new F;function eS(n,e,t){let i=new bc;const a=new le,s=new le,r=new _t,o=new l_,l=new c_,c={},d=t.maxTextureSize,h={[Si]:Wt,[Wt]:Si,[Tn]:Tn},u=new Fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new le},radius:{value:4}},vertexShader:Zx,fragmentShader:Kx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const v=new Yt;v.setAttribute("position",new Ln(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const S=new gt(v,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=rr;let f=this.type;this.render=function(A,w,m){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||A.length===0)return;this.type===_g&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=rr);const x=n.getRenderTarget(),P=n.getActiveCubeFace(),E=n.getActiveMipmapLevel(),D=n.state;D.setBlending(jn),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const I=f!==this.type;I&&w.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(U=>U.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,U=A.length;V<U;V++){const q=A[V],z=q.shadow;if(z===void 0){Ve("WebGLShadowMap:",q,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;a.copy(z.mapSize);const J=z.getFrameExtents();a.multiply(J),s.copy(z.mapSize),(a.x>d||a.y>d)&&(a.x>d&&(s.x=Math.floor(d/J.x),a.x=s.x*J.x,z.mapSize.x=s.x),a.y>d&&(s.y=Math.floor(d/J.y),a.y=s.y*J.y,z.mapSize.y=s.y));const ne=n.state.buffers.depth.getReversed();if(z.camera._reversedDepth=ne,z.map===null||I===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===ns){if(q.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new Pn(a.x,a.y,{format:qi,type:Jn,minFilter:Bt,magFilter:Bt,generateMipmaps:!1}),z.map.texture.name=q.name+".shadowMap",z.map.depthTexture=new Ua(a.x,a.y,wn),z.map.depthTexture.name=q.name+".shadowMapDepth",z.map.depthTexture.format=Qn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Nt,z.map.depthTexture.magFilter=Nt}else q.isPointLight?(z.map=new op(a.x),z.map.depthTexture=new Mv(a.x,Un)):(z.map=new Pn(a.x,a.y),z.map.depthTexture=new Ua(a.x,a.y,Un)),z.map.depthTexture.name=q.name+".shadowMap",z.map.depthTexture.format=Qn,this.type===rr?(z.map.depthTexture.compareFunction=ne?fc:pc,z.map.depthTexture.minFilter=Bt,z.map.depthTexture.magFilter=Bt):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Nt,z.map.depthTexture.magFilter=Nt);z.camera.updateProjectionMatrix()}const he=z.map.isWebGLCubeRenderTarget?6:1;for(let de=0;de<he;de++){if(z.map.isWebGLCubeRenderTarget)n.setRenderTarget(z.map,de),n.clear();else{de===0&&(n.setRenderTarget(z.map),n.clear());const Se=z.getViewport(de);r.set(s.x*Se.x,s.y*Se.y,s.x*Se.z,s.y*Se.w),D.viewport(r)}if(q.isPointLight){const Se=z.camera,qe=z.matrix,ot=q.distance||Se.far;ot!==Se.far&&(Se.far=ot,Se.updateProjectionMatrix()),es.setFromMatrixPosition(q.matrixWorld),Se.position.copy(es),Do.copy(Se.position),Do.add(Jx[de]),Se.up.copy(Qx[de]),Se.lookAt(Do),Se.updateMatrixWorld(),qe.makeTranslation(-es.x,-es.y,-es.z),vu.multiplyMatrices(Se.projectionMatrix,Se.matrixWorldInverse),z._frustum.setFromProjectionMatrix(vu,Se.coordinateSystem,Se.reversedDepth)}else z.updateMatrices(q);i=z.getFrustum(),b(w,m,z.camera,q,this.type)}z.isPointLightShadow!==!0&&this.type===ns&&C(z,m),z.needsUpdate=!1}f=this.type,g.needsUpdate=!1,n.setRenderTarget(x,P,E)};function C(A,w){const m=e.update(S);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,p.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Pn(a.x,a.y,{format:qi,type:Jn})),u.uniforms.shadow_pass.value=A.map.depthTexture,u.uniforms.resolution.value=A.mapSize,u.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(w,null,m,u,S,null),p.uniforms.shadow_pass.value=A.mapPass.texture,p.uniforms.resolution.value=A.mapSize,p.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(w,null,m,p,S,null)}function R(A,w,m,x){let P=null;const E=m.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(E!==void 0)P=E;else if(P=m.isPointLight===!0?l:o,n.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){const D=P.uuid,I=w.uuid;let V=c[D];V===void 0&&(V={},c[D]=V);let U=V[I];U===void 0&&(U=P.clone(),V[I]=U,w.addEventListener("dispose",M)),P=U}if(P.visible=w.visible,P.wireframe=w.wireframe,x===ns?P.side=w.shadowSide!==null?w.shadowSide:w.side:P.side=w.shadowSide!==null?w.shadowSide:h[w.side],P.alphaMap=w.alphaMap,P.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,P.map=w.map,P.clipShadows=w.clipShadows,P.clippingPlanes=w.clippingPlanes,P.clipIntersection=w.clipIntersection,P.displacementMap=w.displacementMap,P.displacementScale=w.displacementScale,P.displacementBias=w.displacementBias,P.wireframeLinewidth=w.wireframeLinewidth,P.linewidth=w.linewidth,m.isPointLight===!0&&P.isMeshDistanceMaterial===!0){const D=n.properties.get(P);D.light=m}return P}function b(A,w,m,x,P){if(A.visible===!1)return;if(A.layers.test(w.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&P===ns)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(m.matrixWorldInverse,A.matrixWorld);const I=e.update(A),V=A.material;if(Array.isArray(V)){const U=I.groups;for(let q=0,z=U.length;q<z;q++){const J=U[q],ne=V[J.materialIndex];if(ne&&ne.visible){const he=R(A,ne,x,P);A.onBeforeShadow(n,A,w,m,I,he,J),n.renderBufferDirect(m,null,I,he,A,J),A.onAfterShadow(n,A,w,m,I,he,J)}}}else if(V.visible){const U=R(A,V,x,P);A.onBeforeShadow(n,A,w,m,I,U,null),n.renderBufferDirect(m,null,I,U,A,null),A.onAfterShadow(n,A,w,m,I,U,null)}}const D=A.children;for(let I=0,V=D.length;I<V;I++)b(D[I],w,m,x,P)}function M(A){A.target.removeEventListener("dispose",M);for(const m in c){const x=c[m],P=A.target.uuid;P in x&&(x[P].dispose(),delete x[P])}}}function tS(n,e){function t(){let O=!1;const ge=new _t;let ee=null;const be=new _t(0,0,0,0);return{setMask:function(Ae){ee!==Ae&&!O&&(n.colorMask(Ae,Ae,Ae,Ae),ee=Ae)},setLocked:function(Ae){O=Ae},setClear:function(Ae,ae,De,Re,xt){xt===!0&&(Ae*=Re,ae*=Re,De*=Re),ge.set(Ae,ae,De,Re),be.equals(ge)===!1&&(n.clearColor(Ae,ae,De,Re),be.copy(ge))},reset:function(){O=!1,ee=null,be.set(-1,0,0,0)}}}function i(){let O=!1,ge=!1,ee=null,be=null,Ae=null;return{setReversed:function(ae){if(ge!==ae){const De=e.get("EXT_clip_control");ae?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT),ge=ae;const Re=Ae;Ae=null,this.setClear(Re)}},getReversed:function(){return ge},setTest:function(ae){ae?re(n.DEPTH_TEST):Le(n.DEPTH_TEST)},setMask:function(ae){ee!==ae&&!O&&(n.depthMask(ae),ee=ae)},setFunc:function(ae){if(ge&&(ae=Kg[ae]),be!==ae){switch(ae){case Xo:n.depthFunc(n.NEVER);break;case jo:n.depthFunc(n.ALWAYS);break;case Yo:n.depthFunc(n.LESS);break;case Ia:n.depthFunc(n.LEQUAL);break;case Zo:n.depthFunc(n.EQUAL);break;case Ko:n.depthFunc(n.GEQUAL);break;case Jo:n.depthFunc(n.GREATER);break;case Qo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}be=ae}},setLocked:function(ae){O=ae},setClear:function(ae){Ae!==ae&&(Ae=ae,ge&&(ae=1-ae),n.clearDepth(ae))},reset:function(){O=!1,ee=null,be=null,Ae=null,ge=!1}}}function a(){let O=!1,ge=null,ee=null,be=null,Ae=null,ae=null,De=null,Re=null,xt=null;return{setTest:function(ft){O||(ft?re(n.STENCIL_TEST):Le(n.STENCIL_TEST))},setMask:function(ft){ge!==ft&&!O&&(n.stencilMask(ft),ge=ft)},setFunc:function(ft,_n,bn){(ee!==ft||be!==_n||Ae!==bn)&&(n.stencilFunc(ft,_n,bn),ee=ft,be=_n,Ae=bn)},setOp:function(ft,_n,bn){(ae!==ft||De!==_n||Re!==bn)&&(n.stencilOp(ft,_n,bn),ae=ft,De=_n,Re=bn)},setLocked:function(ft){O=ft},setClear:function(ft){xt!==ft&&(n.clearStencil(ft),xt=ft)},reset:function(){O=!1,ge=null,ee=null,be=null,Ae=null,ae=null,De=null,Re=null,xt=null}}}const s=new t,r=new i,o=new a,l=new WeakMap,c=new WeakMap;let d={},h={},u={},p=new WeakMap,v=[],S=null,g=!1,f=null,C=null,R=null,b=null,M=null,A=null,w=null,m=new rt(0,0,0),x=0,P=!1,E=null,D=null,I=null,V=null,U=null;const q=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,J=0;const ne=n.getParameter(n.VERSION);ne.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(ne)[1]),z=J>=1):ne.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),z=J>=2);let he=null,de={};const Se=n.getParameter(n.SCISSOR_BOX),qe=n.getParameter(n.VIEWPORT),ot=new _t().fromArray(Se),Je=new _t().fromArray(qe);function Q(O,ge,ee,be){const Ae=new Uint8Array(4),ae=n.createTexture();n.bindTexture(O,ae),n.texParameteri(O,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(O,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let De=0;De<ee;De++)O===n.TEXTURE_3D||O===n.TEXTURE_2D_ARRAY?n.texImage3D(ge,0,n.RGBA,1,1,be,0,n.RGBA,n.UNSIGNED_BYTE,Ae):n.texImage2D(ge+De,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Ae);return ae}const pe={};pe[n.TEXTURE_2D]=Q(n.TEXTURE_2D,n.TEXTURE_2D,1),pe[n.TEXTURE_CUBE_MAP]=Q(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),pe[n.TEXTURE_2D_ARRAY]=Q(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),pe[n.TEXTURE_3D]=Q(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),re(n.DEPTH_TEST),r.setFunc(Ia),oe(!1),ie(ld),re(n.CULL_FACE),X(jn);function re(O){d[O]!==!0&&(n.enable(O),d[O]=!0)}function Le(O){d[O]!==!1&&(n.disable(O),d[O]=!1)}function ze(O,ge){return u[O]!==ge?(n.bindFramebuffer(O,ge),u[O]=ge,O===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ge),O===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ge),!0):!1}function Fe(O,ge){let ee=v,be=!1;if(O){ee=p.get(ge),ee===void 0&&(ee=[],p.set(ge,ee));const Ae=O.textures;if(ee.length!==Ae.length||ee[0]!==n.COLOR_ATTACHMENT0){for(let ae=0,De=Ae.length;ae<De;ae++)ee[ae]=n.COLOR_ATTACHMENT0+ae;ee.length=Ae.length,be=!0}}else ee[0]!==n.BACK&&(ee[0]=n.BACK,be=!0);be&&n.drawBuffers(ee)}function tt(O){return S!==O?(n.useProgram(O),S=O,!0):!1}const $e={[Ii]:n.FUNC_ADD,[yg]:n.FUNC_SUBTRACT,[xg]:n.FUNC_REVERSE_SUBTRACT};$e[Sg]=n.MIN,$e[Mg]=n.MAX;const k={[Eg]:n.ZERO,[Ag]:n.ONE,[Tg]:n.SRC_COLOR,[qo]:n.SRC_ALPHA,[Dg]:n.SRC_ALPHA_SATURATE,[Pg]:n.DST_COLOR,[Cg]:n.DST_ALPHA,[wg]:n.ONE_MINUS_SRC_COLOR,[Wo]:n.ONE_MINUS_SRC_ALPHA,[Lg]:n.ONE_MINUS_DST_COLOR,[Rg]:n.ONE_MINUS_DST_ALPHA,[Ig]:n.CONSTANT_COLOR,[Ng]:n.ONE_MINUS_CONSTANT_COLOR,[Ug]:n.CONSTANT_ALPHA,[Fg]:n.ONE_MINUS_CONSTANT_ALPHA};function X(O,ge,ee,be,Ae,ae,De,Re,xt,ft){if(O===jn){g===!0&&(Le(n.BLEND),g=!1);return}if(g===!1&&(re(n.BLEND),g=!0),O!==bg){if(O!==f||ft!==P){if((C!==Ii||M!==Ii)&&(n.blendEquation(n.FUNC_ADD),C=Ii,M=Ii),ft)switch(O){case Ta:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case cd:n.blendFunc(n.ONE,n.ONE);break;case dd:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case ud:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Qe("WebGLState: Invalid blending: ",O);break}else switch(O){case Ta:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case cd:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case dd:Qe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ud:Qe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Qe("WebGLState: Invalid blending: ",O);break}R=null,b=null,A=null,w=null,m.set(0,0,0),x=0,f=O,P=ft}return}Ae=Ae||ge,ae=ae||ee,De=De||be,(ge!==C||Ae!==M)&&(n.blendEquationSeparate($e[ge],$e[Ae]),C=ge,M=Ae),(ee!==R||be!==b||ae!==A||De!==w)&&(n.blendFuncSeparate(k[ee],k[be],k[ae],k[De]),R=ee,b=be,A=ae,w=De),(Re.equals(m)===!1||xt!==x)&&(n.blendColor(Re.r,Re.g,Re.b,xt),m.copy(Re),x=xt),f=O,P=!1}function K(O,ge){O.side===Tn?Le(n.CULL_FACE):re(n.CULL_FACE);let ee=O.side===Wt;ge&&(ee=!ee),oe(ee),O.blending===Ta&&O.transparent===!1?X(jn):X(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),r.setFunc(O.depthFunc),r.setTest(O.depthTest),r.setMask(O.depthWrite),s.setMask(O.colorWrite);const be=O.stencilWrite;o.setTest(be),be&&(o.setMask(O.stencilWriteMask),o.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),o.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),ce(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?re(n.SAMPLE_ALPHA_TO_COVERAGE):Le(n.SAMPLE_ALPHA_TO_COVERAGE)}function oe(O){E!==O&&(O?n.frontFace(n.CW):n.frontFace(n.CCW),E=O)}function ie(O){O!==gg?(re(n.CULL_FACE),O!==D&&(O===ld?n.cullFace(n.BACK):O===vg?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Le(n.CULL_FACE),D=O}function me(O){O!==I&&(z&&n.lineWidth(O),I=O)}function ce(O,ge,ee){O?(re(n.POLYGON_OFFSET_FILL),(V!==ge||U!==ee)&&(V=ge,U=ee,r.getReversed()&&(ge=-ge),n.polygonOffset(ge,ee))):Le(n.POLYGON_OFFSET_FILL)}function Ce(O){O?re(n.SCISSOR_TEST):Le(n.SCISSOR_TEST)}function Oe(O){O===void 0&&(O=n.TEXTURE0+q-1),he!==O&&(n.activeTexture(O),he=O)}function N(O,ge,ee){ee===void 0&&(he===null?ee=n.TEXTURE0+q-1:ee=he);let be=de[ee];be===void 0&&(be={type:void 0,texture:void 0},de[ee]=be),(be.type!==O||be.texture!==ge)&&(he!==ee&&(n.activeTexture(ee),he=ee),n.bindTexture(O,ge||pe[O]),be.type=O,be.texture=ge)}function nt(){const O=de[he];O!==void 0&&O.type!==void 0&&(n.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function je(){try{n.compressedTexImage2D(...arguments)}catch(O){Qe("WebGLState:",O)}}function T(){try{n.compressedTexImage3D(...arguments)}catch(O){Qe("WebGLState:",O)}}function _(){try{n.texSubImage2D(...arguments)}catch(O){Qe("WebGLState:",O)}}function H(){try{n.texSubImage3D(...arguments)}catch(O){Qe("WebGLState:",O)}}function W(){try{n.compressedTexSubImage2D(...arguments)}catch(O){Qe("WebGLState:",O)}}function Y(){try{n.compressedTexSubImage3D(...arguments)}catch(O){Qe("WebGLState:",O)}}function ue(){try{n.texStorage2D(...arguments)}catch(O){Qe("WebGLState:",O)}}function fe(){try{n.texStorage3D(...arguments)}catch(O){Qe("WebGLState:",O)}}function Z(){try{n.texImage2D(...arguments)}catch(O){Qe("WebGLState:",O)}}function te(){try{n.texImage3D(...arguments)}catch(O){Qe("WebGLState:",O)}}function ve(O){return h[O]!==void 0?h[O]:n.getParameter(O)}function Ie(O,ge){h[O]!==ge&&(n.pixelStorei(O,ge),h[O]=ge)}function ye(O){ot.equals(O)===!1&&(n.scissor(O.x,O.y,O.z,O.w),ot.copy(O))}function _e(O){Je.equals(O)===!1&&(n.viewport(O.x,O.y,O.z,O.w),Je.copy(O))}function Be(O,ge){let ee=c.get(ge);ee===void 0&&(ee=new WeakMap,c.set(ge,ee));let be=ee.get(O);be===void 0&&(be=n.getUniformBlockIndex(ge,O.name),ee.set(O,be))}function He(O,ge){const be=c.get(ge).get(O);l.get(ge)!==be&&(n.uniformBlockBinding(ge,be,O.__bindingPointIndex),l.set(ge,be))}function We(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),r.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),d={},h={},he=null,de={},u={},p=new WeakMap,v=[],S=null,g=!1,f=null,C=null,R=null,b=null,M=null,A=null,w=null,m=new rt(0,0,0),x=0,P=!1,E=null,D=null,I=null,V=null,U=null,ot.set(0,0,n.canvas.width,n.canvas.height),Je.set(0,0,n.canvas.width,n.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:re,disable:Le,bindFramebuffer:ze,drawBuffers:Fe,useProgram:tt,setBlending:X,setMaterial:K,setFlipSided:oe,setCullFace:ie,setLineWidth:me,setPolygonOffset:ce,setScissorTest:Ce,activeTexture:Oe,bindTexture:N,unbindTexture:nt,compressedTexImage2D:je,compressedTexImage3D:T,texImage2D:Z,texImage3D:te,pixelStorei:Ie,getParameter:ve,updateUBOMapping:Be,uniformBlockBinding:He,texStorage2D:ue,texStorage3D:fe,texSubImage2D:_,texSubImage3D:H,compressedTexSubImage2D:W,compressedTexSubImage3D:Y,scissor:ye,viewport:_e,reset:We}}function nS(n,e,t,i,a,s,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new le,d=new WeakMap,h=new Set;let u;const p=new WeakMap;let v=!1;try{v=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function S(T,_){return v?new OffscreenCanvas(T,_):Er("canvas")}function g(T,_,H){let W=1;const Y=je(T);if((Y.width>H||Y.height>H)&&(W=H/Math.max(Y.width,Y.height)),W<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const ue=Math.floor(W*Y.width),fe=Math.floor(W*Y.height);u===void 0&&(u=S(ue,fe));const Z=_?S(ue,fe):u;return Z.width=ue,Z.height=fe,Z.getContext("2d").drawImage(T,0,0,ue,fe),Ve("WebGLRenderer: Texture has been resized from ("+Y.width+"x"+Y.height+") to ("+ue+"x"+fe+")."),Z}else return"data"in T&&Ve("WebGLRenderer: Image in DataTexture is too big ("+Y.width+"x"+Y.height+")."),T;return T}function f(T){return T.generateMipmaps}function C(T){n.generateMipmap(T)}function R(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(T,_,H,W,Y,ue=!1){if(T!==null){if(n[T]!==void 0)return n[T];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let fe;W&&(fe=e.get("EXT_texture_norm16"),fe||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=_;if(_===n.RED&&(H===n.FLOAT&&(Z=n.R32F),H===n.HALF_FLOAT&&(Z=n.R16F),H===n.UNSIGNED_BYTE&&(Z=n.R8),H===n.UNSIGNED_SHORT&&fe&&(Z=fe.R16_EXT),H===n.SHORT&&fe&&(Z=fe.R16_SNORM_EXT)),_===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.R8UI),H===n.UNSIGNED_SHORT&&(Z=n.R16UI),H===n.UNSIGNED_INT&&(Z=n.R32UI),H===n.BYTE&&(Z=n.R8I),H===n.SHORT&&(Z=n.R16I),H===n.INT&&(Z=n.R32I)),_===n.RG&&(H===n.FLOAT&&(Z=n.RG32F),H===n.HALF_FLOAT&&(Z=n.RG16F),H===n.UNSIGNED_BYTE&&(Z=n.RG8),H===n.UNSIGNED_SHORT&&fe&&(Z=fe.RG16_EXT),H===n.SHORT&&fe&&(Z=fe.RG16_SNORM_EXT)),_===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RG8UI),H===n.UNSIGNED_SHORT&&(Z=n.RG16UI),H===n.UNSIGNED_INT&&(Z=n.RG32UI),H===n.BYTE&&(Z=n.RG8I),H===n.SHORT&&(Z=n.RG16I),H===n.INT&&(Z=n.RG32I)),_===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),H===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),H===n.UNSIGNED_INT&&(Z=n.RGB32UI),H===n.BYTE&&(Z=n.RGB8I),H===n.SHORT&&(Z=n.RGB16I),H===n.INT&&(Z=n.RGB32I)),_===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),H===n.UNSIGNED_INT&&(Z=n.RGBA32UI),H===n.BYTE&&(Z=n.RGBA8I),H===n.SHORT&&(Z=n.RGBA16I),H===n.INT&&(Z=n.RGBA32I)),_===n.RGB&&(H===n.UNSIGNED_SHORT&&fe&&(Z=fe.RGB16_EXT),H===n.SHORT&&fe&&(Z=fe.RGB16_SNORM_EXT),H===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(Z=n.R11F_G11F_B10F)),_===n.RGBA){const te=ue?Mr:et.getTransfer(Y);H===n.FLOAT&&(Z=n.RGBA32F),H===n.HALF_FLOAT&&(Z=n.RGBA16F),H===n.UNSIGNED_BYTE&&(Z=te===lt?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT&&fe&&(Z=fe.RGBA16_EXT),H===n.SHORT&&fe&&(Z=fe.RGBA16_SNORM_EXT),H===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function M(T,_){let H;return T?_===null||_===Un||_===ps?H=n.DEPTH24_STENCIL8:_===wn?H=n.DEPTH32F_STENCIL8:_===hs&&(H=n.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===Un||_===ps?H=n.DEPTH_COMPONENT24:_===wn?H=n.DEPTH_COMPONENT32F:_===hs&&(H=n.DEPTH_COMPONENT16),H}function A(T,_){return f(T)===!0||T.isFramebufferTexture&&T.minFilter!==Nt&&T.minFilter!==Bt?Math.log2(Math.max(_.width,_.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?_.mipmaps.length:1}function w(T){const _=T.target;_.removeEventListener("dispose",w),x(_),_.isVideoTexture&&d.delete(_),_.isHTMLTexture&&h.delete(_)}function m(T){const _=T.target;_.removeEventListener("dispose",m),E(_)}function x(T){const _=i.get(T);if(_.__webglInit===void 0)return;const H=T.source,W=p.get(H);if(W){const Y=W[_.__cacheKey];Y.usedTimes--,Y.usedTimes===0&&P(T),Object.keys(W).length===0&&p.delete(H)}i.remove(T)}function P(T){const _=i.get(T);n.deleteTexture(_.__webglTexture);const H=T.source,W=p.get(H);delete W[_.__cacheKey],r.memory.textures--}function E(T){const _=i.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),i.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let W=0;W<6;W++){if(Array.isArray(_.__webglFramebuffer[W]))for(let Y=0;Y<_.__webglFramebuffer[W].length;Y++)n.deleteFramebuffer(_.__webglFramebuffer[W][Y]);else n.deleteFramebuffer(_.__webglFramebuffer[W]);_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer[W])}else{if(Array.isArray(_.__webglFramebuffer))for(let W=0;W<_.__webglFramebuffer.length;W++)n.deleteFramebuffer(_.__webglFramebuffer[W]);else n.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&n.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&n.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let W=0;W<_.__webglColorRenderbuffer.length;W++)_.__webglColorRenderbuffer[W]&&n.deleteRenderbuffer(_.__webglColorRenderbuffer[W]);_.__webglDepthRenderbuffer&&n.deleteRenderbuffer(_.__webglDepthRenderbuffer)}const H=T.textures;for(let W=0,Y=H.length;W<Y;W++){const ue=i.get(H[W]);ue.__webglTexture&&(n.deleteTexture(ue.__webglTexture),r.memory.textures--),i.remove(H[W])}i.remove(T)}let D=0;function I(){D=0}function V(){return D}function U(T){D=T}function q(){const T=D;return T>=a.maxTextures&&Ve("WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+a.maxTextures),D+=1,T}function z(T){const _=[];return _.push(T.wrapS),_.push(T.wrapT),_.push(T.wrapR||0),_.push(T.magFilter),_.push(T.minFilter),_.push(T.anisotropy),_.push(T.internalFormat),_.push(T.format),_.push(T.type),_.push(T.generateMipmaps),_.push(T.premultiplyAlpha),_.push(T.flipY),_.push(T.unpackAlignment),_.push(T.colorSpace),_.join()}function J(T,_){const H=i.get(T);if(T.isVideoTexture&&N(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&H.__version!==T.version){const W=T.image;if(W===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(W.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{Le(H,T,_);return}}else T.isExternalTexture&&(H.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+_)}function ne(T,_){const H=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&H.__version!==T.version){Le(H,T,_);return}else T.isExternalTexture&&(H.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+_)}function he(T,_){const H=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&H.__version!==T.version){Le(H,T,_);return}t.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+_)}function de(T,_){const H=i.get(T);if(T.isCubeDepthTexture!==!0&&T.version>0&&H.__version!==T.version){ze(H,T,_);return}t.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+_)}const Se={[el]:n.REPEAT,[Xn]:n.CLAMP_TO_EDGE,[tl]:n.MIRRORED_REPEAT},qe={[Nt]:n.NEAREST,[Bg]:n.NEAREST_MIPMAP_NEAREST,[Is]:n.NEAREST_MIPMAP_LINEAR,[Bt]:n.LINEAR,[Jr]:n.LINEAR_MIPMAP_NEAREST,[Oi]:n.LINEAR_MIPMAP_LINEAR},ot={[Vg]:n.NEVER,[Xg]:n.ALWAYS,[$g]:n.LESS,[pc]:n.LEQUAL,[Gg]:n.EQUAL,[fc]:n.GEQUAL,[qg]:n.GREATER,[Wg]:n.NOTEQUAL};function Je(T,_){if(_.type===wn&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===Bt||_.magFilter===Jr||_.magFilter===Is||_.magFilter===Oi||_.minFilter===Bt||_.minFilter===Jr||_.minFilter===Is||_.minFilter===Oi)&&Ve("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(T,n.TEXTURE_WRAP_S,Se[_.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,Se[_.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,Se[_.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,qe[_.magFilter]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,qe[_.minFilter]),_.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,ot[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Nt||_.minFilter!==Is&&_.minFilter!==Oi||_.type===wn&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){const H=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,a.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function Q(T,_){let H=!1;T.__webglInit===void 0&&(T.__webglInit=!0,_.addEventListener("dispose",w));const W=_.source;let Y=p.get(W);Y===void 0&&(Y={},p.set(W,Y));const ue=z(_);if(ue!==T.__cacheKey){Y[ue]===void 0&&(Y[ue]={texture:n.createTexture(),usedTimes:0},r.memory.textures++,H=!0),Y[ue].usedTimes++;const fe=Y[T.__cacheKey];fe!==void 0&&(Y[T.__cacheKey].usedTimes--,fe.usedTimes===0&&P(_)),T.__cacheKey=ue,T.__webglTexture=Y[ue].texture}return H}function pe(T,_,H){return Math.floor(Math.floor(T/H)/_)}function re(T,_,H,W){const ue=T.updateRanges;if(ue.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,_.width,_.height,H,W,_.data);else{ue.sort((Ie,ye)=>Ie.start-ye.start);let fe=0;for(let Ie=1;Ie<ue.length;Ie++){const ye=ue[fe],_e=ue[Ie],Be=ye.start+ye.count,He=pe(_e.start,_.width,4),We=pe(ye.start,_.width,4);_e.start<=Be+1&&He===We&&pe(_e.start+_e.count-1,_.width,4)===He?ye.count=Math.max(ye.count,_e.start+_e.count-ye.start):(++fe,ue[fe]=_e)}ue.length=fe+1;const Z=t.getParameter(n.UNPACK_ROW_LENGTH),te=t.getParameter(n.UNPACK_SKIP_PIXELS),ve=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,_.width);for(let Ie=0,ye=ue.length;Ie<ye;Ie++){const _e=ue[Ie],Be=Math.floor(_e.start/4),He=Math.ceil(_e.count/4),We=Be%_.width,O=Math.floor(Be/_.width),ge=He,ee=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,We),t.pixelStorei(n.UNPACK_SKIP_ROWS,O),t.texSubImage2D(n.TEXTURE_2D,0,We,O,ge,ee,H,W,_.data)}T.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,Z),t.pixelStorei(n.UNPACK_SKIP_PIXELS,te),t.pixelStorei(n.UNPACK_SKIP_ROWS,ve)}}function Le(T,_,H){let W=n.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(W=n.TEXTURE_2D_ARRAY),_.isData3DTexture&&(W=n.TEXTURE_3D);const Y=Q(T,_),ue=_.source;t.bindTexture(W,T.__webglTexture,n.TEXTURE0+H);const fe=i.get(ue);if(ue.version!==fe.__version||Y===!0){if(t.activeTexture(n.TEXTURE0+H),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){const ee=et.getPrimaries(et.workingColorSpace),be=_.colorSpace===_i?null:et.getPrimaries(_.colorSpace),Ae=_.colorSpace===_i||ee===be?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae)}t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment);let te=g(_.image,!1,a.maxTextureSize);te=nt(_,te);const ve=s.convert(_.format,_.colorSpace),Ie=s.convert(_.type);let ye=b(_.internalFormat,ve,Ie,_.normalized,_.colorSpace,_.isVideoTexture);Je(W,_);let _e;const Be=_.mipmaps,He=_.isVideoTexture!==!0,We=fe.__version===void 0||Y===!0,O=ue.dataReady,ge=A(_,te);if(_.isDepthTexture)ye=M(_.format===ki,_.type),We&&(He?t.texStorage2D(n.TEXTURE_2D,1,ye,te.width,te.height):t.texImage2D(n.TEXTURE_2D,0,ye,te.width,te.height,0,ve,Ie,null));else if(_.isDataTexture)if(Be.length>0){He&&We&&t.texStorage2D(n.TEXTURE_2D,ge,ye,Be[0].width,Be[0].height);for(let ee=0,be=Be.length;ee<be;ee++)_e=Be[ee],He?O&&t.texSubImage2D(n.TEXTURE_2D,ee,0,0,_e.width,_e.height,ve,Ie,_e.data):t.texImage2D(n.TEXTURE_2D,ee,ye,_e.width,_e.height,0,ve,Ie,_e.data);_.generateMipmaps=!1}else He?(We&&t.texStorage2D(n.TEXTURE_2D,ge,ye,te.width,te.height),O&&re(_,te,ve,Ie)):t.texImage2D(n.TEXTURE_2D,0,ye,te.width,te.height,0,ve,Ie,te.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){He&&We&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ge,ye,Be[0].width,Be[0].height,te.depth);for(let ee=0,be=Be.length;ee<be;ee++)if(_e=Be[ee],_.format!==vn)if(ve!==null)if(He){if(O)if(_.layerUpdates.size>0){const Ae=jd(_e.width,_e.height,_.format,_.type);for(const ae of _.layerUpdates){const De=_e.data.subarray(ae*Ae/_e.data.BYTES_PER_ELEMENT,(ae+1)*Ae/_e.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ee,0,0,ae,_e.width,_e.height,1,ve,De)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ee,0,0,0,_e.width,_e.height,te.depth,ve,_e.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ee,ye,_e.width,_e.height,te.depth,0,_e.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else He?O&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ee,0,0,0,_e.width,_e.height,te.depth,ve,Ie,_e.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ee,ye,_e.width,_e.height,te.depth,0,ve,Ie,_e.data)}else{He&&We&&t.texStorage2D(n.TEXTURE_2D,ge,ye,Be[0].width,Be[0].height);for(let ee=0,be=Be.length;ee<be;ee++)_e=Be[ee],_.format!==vn?ve!==null?He?O&&t.compressedTexSubImage2D(n.TEXTURE_2D,ee,0,0,_e.width,_e.height,ve,_e.data):t.compressedTexImage2D(n.TEXTURE_2D,ee,ye,_e.width,_e.height,0,_e.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):He?O&&t.texSubImage2D(n.TEXTURE_2D,ee,0,0,_e.width,_e.height,ve,Ie,_e.data):t.texImage2D(n.TEXTURE_2D,ee,ye,_e.width,_e.height,0,ve,Ie,_e.data)}else if(_.isDataArrayTexture)if(He){if(We&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ge,ye,te.width,te.height,te.depth),O)if(_.layerUpdates.size>0){const ee=jd(te.width,te.height,_.format,_.type);for(const be of _.layerUpdates){const Ae=te.data.subarray(be*ee/te.data.BYTES_PER_ELEMENT,(be+1)*ee/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,be,te.width,te.height,1,ve,Ie,Ae)}_.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,ve,Ie,te.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ye,te.width,te.height,te.depth,0,ve,Ie,te.data);else if(_.isData3DTexture)He?(We&&t.texStorage3D(n.TEXTURE_3D,ge,ye,te.width,te.height,te.depth),O&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,ve,Ie,te.data)):t.texImage3D(n.TEXTURE_3D,0,ye,te.width,te.height,te.depth,0,ve,Ie,te.data);else if(_.isFramebufferTexture){if(We)if(He)t.texStorage2D(n.TEXTURE_2D,ge,ye,te.width,te.height);else{let ee=te.width,be=te.height;for(let Ae=0;Ae<ge;Ae++)t.texImage2D(n.TEXTURE_2D,Ae,ye,ee,be,0,ve,Ie,null),ee>>=1,be>>=1}}else if(_.isHTMLTexture){if("texElementImage2D"in n){const ee=n.canvas;if(ee.hasAttribute("layoutsubtree")||ee.setAttribute("layoutsubtree","true"),te.parentNode!==ee){ee.appendChild(te),h.add(_),ee.onpaint=be=>{const Ae=be.changedElements;for(const ae of h)Ae.includes(ae.image)&&(ae.needsUpdate=!0)},ee.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,te);else{const Ae=n.RGBA,ae=n.RGBA,De=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Ae,ae,De,te)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Be.length>0){if(He&&We){const ee=je(Be[0]);t.texStorage2D(n.TEXTURE_2D,ge,ye,ee.width,ee.height)}for(let ee=0,be=Be.length;ee<be;ee++)_e=Be[ee],He?O&&t.texSubImage2D(n.TEXTURE_2D,ee,0,0,ve,Ie,_e):t.texImage2D(n.TEXTURE_2D,ee,ye,ve,Ie,_e);_.generateMipmaps=!1}else if(He){if(We){const ee=je(te);t.texStorage2D(n.TEXTURE_2D,ge,ye,ee.width,ee.height)}O&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ve,Ie,te)}else t.texImage2D(n.TEXTURE_2D,0,ye,ve,Ie,te);f(_)&&C(W),fe.__version=ue.version,_.onUpdate&&_.onUpdate(_)}T.__version=_.version}function ze(T,_,H){if(_.image.length!==6)return;const W=Q(T,_),Y=_.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+H);const ue=i.get(Y);if(Y.version!==ue.__version||W===!0){t.activeTexture(n.TEXTURE0+H);const fe=et.getPrimaries(et.workingColorSpace),Z=_.colorSpace===_i?null:et.getPrimaries(_.colorSpace),te=_.colorSpace===_i||fe===Z?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);const ve=_.isCompressedTexture||_.image[0].isCompressedTexture,Ie=_.image[0]&&_.image[0].isDataTexture,ye=[];for(let ae=0;ae<6;ae++)!ve&&!Ie?ye[ae]=g(_.image[ae],!0,a.maxCubemapSize):ye[ae]=Ie?_.image[ae].image:_.image[ae],ye[ae]=nt(_,ye[ae]);const _e=ye[0],Be=s.convert(_.format,_.colorSpace),He=s.convert(_.type),We=b(_.internalFormat,Be,He,_.normalized,_.colorSpace),O=_.isVideoTexture!==!0,ge=ue.__version===void 0||W===!0,ee=Y.dataReady;let be=A(_,_e);Je(n.TEXTURE_CUBE_MAP,_);let Ae;if(ve){O&&ge&&t.texStorage2D(n.TEXTURE_CUBE_MAP,be,We,_e.width,_e.height);for(let ae=0;ae<6;ae++){Ae=ye[ae].mipmaps;for(let De=0;De<Ae.length;De++){const Re=Ae[De];_.format!==vn?Be!==null?O?ee&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De,0,0,Re.width,Re.height,Be,Re.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De,We,Re.width,Re.height,0,Re.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De,0,0,Re.width,Re.height,Be,He,Re.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De,We,Re.width,Re.height,0,Be,He,Re.data)}}}else{if(Ae=_.mipmaps,O&&ge){Ae.length>0&&be++;const ae=je(ye[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,be,We,ae.width,ae.height)}for(let ae=0;ae<6;ae++)if(Ie){O?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,ye[ae].width,ye[ae].height,Be,He,ye[ae].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,We,ye[ae].width,ye[ae].height,0,Be,He,ye[ae].data);for(let De=0;De<Ae.length;De++){const xt=Ae[De].image[ae].image;O?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De+1,0,0,xt.width,xt.height,Be,He,xt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De+1,We,xt.width,xt.height,0,Be,He,xt.data)}}else{O?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,Be,He,ye[ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,We,Be,He,ye[ae]);for(let De=0;De<Ae.length;De++){const Re=Ae[De];O?ee&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De+1,0,0,Be,He,Re.image[ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,De+1,We,Be,He,Re.image[ae])}}}f(_)&&C(n.TEXTURE_CUBE_MAP),ue.__version=Y.version,_.onUpdate&&_.onUpdate(_)}T.__version=_.version}function Fe(T,_,H,W,Y,ue){const fe=s.convert(H.format,H.colorSpace),Z=s.convert(H.type),te=b(H.internalFormat,fe,Z,H.normalized,H.colorSpace),ve=i.get(_),Ie=i.get(H);if(Ie.__renderTarget=_,!ve.__hasExternalTextures){const ye=Math.max(1,_.width>>ue),_e=Math.max(1,_.height>>ue);Y===n.TEXTURE_3D||Y===n.TEXTURE_2D_ARRAY?t.texImage3D(Y,ue,te,ye,_e,_.depth,0,fe,Z,null):t.texImage2D(Y,ue,te,ye,_e,0,fe,Z,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),Oe(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,W,Y,Ie.__webglTexture,0,Ce(_)):(Y===n.TEXTURE_2D||Y>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Y<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,W,Y,Ie.__webglTexture,ue),t.bindFramebuffer(n.FRAMEBUFFER,null)}function tt(T,_,H){if(n.bindRenderbuffer(n.RENDERBUFFER,T),_.depthBuffer){const W=_.depthTexture,Y=W&&W.isDepthTexture?W.type:null,ue=M(_.stencilBuffer,Y),fe=_.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Oe(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ce(_),ue,_.width,_.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ce(_),ue,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,ue,_.width,_.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,fe,n.RENDERBUFFER,T)}else{const W=_.textures;for(let Y=0;Y<W.length;Y++){const ue=W[Y],fe=s.convert(ue.format,ue.colorSpace),Z=s.convert(ue.type),te=b(ue.internalFormat,fe,Z,ue.normalized,ue.colorSpace);Oe(_)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ce(_),te,_.width,_.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ce(_),te,_.width,_.height):n.renderbufferStorage(n.RENDERBUFFER,te,_.width,_.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function $e(T,_,H){const W=_.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const Y=i.get(_.depthTexture);if(Y.__renderTarget=_,(!Y.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),W){if(Y.__webglInit===void 0&&(Y.__webglInit=!0,_.depthTexture.addEventListener("dispose",w)),Y.__webglTexture===void 0){Y.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,Y.__webglTexture),Je(n.TEXTURE_CUBE_MAP,_.depthTexture);const ve=s.convert(_.depthTexture.format),Ie=s.convert(_.depthTexture.type);let ye;_.depthTexture.format===Qn?ye=n.DEPTH_COMPONENT24:_.depthTexture.format===ki&&(ye=n.DEPTH24_STENCIL8);for(let _e=0;_e<6;_e++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,ye,_.width,_.height,0,ve,Ie,null)}}else J(_.depthTexture,0);const ue=Y.__webglTexture,fe=Ce(_),Z=W?n.TEXTURE_CUBE_MAP_POSITIVE_X+H:n.TEXTURE_2D,te=_.depthTexture.format===ki?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(_.depthTexture.format===Qn)Oe(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,te,Z,ue,0,fe):n.framebufferTexture2D(n.FRAMEBUFFER,te,Z,ue,0);else if(_.depthTexture.format===ki)Oe(_)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,te,Z,ue,0,fe):n.framebufferTexture2D(n.FRAMEBUFFER,te,Z,ue,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function k(T){const _=i.get(T),H=T.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==T.depthTexture){const W=T.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),W){const Y=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,W.removeEventListener("dispose",Y)};W.addEventListener("dispose",Y),_.__depthDisposeCallback=Y}_.__boundDepthTexture=W}if(T.depthTexture&&!_.__autoAllocateDepthBuffer)if(H)for(let W=0;W<6;W++)$e(_.__webglFramebuffer[W],T,W);else{const W=T.texture.mipmaps;W&&W.length>0?$e(_.__webglFramebuffer[0],T,0):$e(_.__webglFramebuffer,T,0)}else if(H){_.__webglDepthbuffer=[];for(let W=0;W<6;W++)if(t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[W]),_.__webglDepthbuffer[W]===void 0)_.__webglDepthbuffer[W]=n.createRenderbuffer(),tt(_.__webglDepthbuffer[W],T,!1);else{const Y=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=_.__webglDepthbuffer[W];n.bindRenderbuffer(n.RENDERBUFFER,ue),n.framebufferRenderbuffer(n.FRAMEBUFFER,Y,n.RENDERBUFFER,ue)}}else{const W=T.texture.mipmaps;if(W&&W.length>0?t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=n.createRenderbuffer(),tt(_.__webglDepthbuffer,T,!1);else{const Y=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ue=_.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ue),n.framebufferRenderbuffer(n.FRAMEBUFFER,Y,n.RENDERBUFFER,ue)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function X(T,_,H){const W=i.get(T);_!==void 0&&Fe(W.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&k(T)}function K(T){const _=T.texture,H=i.get(T),W=i.get(_);T.addEventListener("dispose",m);const Y=T.textures,ue=T.isWebGLCubeRenderTarget===!0,fe=Y.length>1;if(fe||(W.__webglTexture===void 0&&(W.__webglTexture=n.createTexture()),W.__version=_.version,r.memory.textures++),ue){H.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(_.mipmaps&&_.mipmaps.length>0){H.__webglFramebuffer[Z]=[];for(let te=0;te<_.mipmaps.length;te++)H.__webglFramebuffer[Z][te]=n.createFramebuffer()}else H.__webglFramebuffer[Z]=n.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){H.__webglFramebuffer=[];for(let Z=0;Z<_.mipmaps.length;Z++)H.__webglFramebuffer[Z]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(fe)for(let Z=0,te=Y.length;Z<te;Z++){const ve=i.get(Y[Z]);ve.__webglTexture===void 0&&(ve.__webglTexture=n.createTexture(),r.memory.textures++)}if(T.samples>0&&Oe(T)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let Z=0;Z<Y.length;Z++){const te=Y[Z];H.__webglColorRenderbuffer[Z]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[Z]);const ve=s.convert(te.format,te.colorSpace),Ie=s.convert(te.type),ye=b(te.internalFormat,ve,Ie,te.normalized,te.colorSpace,T.isXRRenderTarget===!0),_e=Ce(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,_e,ye,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Z,n.RENDERBUFFER,H.__webglColorRenderbuffer[Z])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),tt(H.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ue){t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture),Je(n.TEXTURE_CUBE_MAP,_);for(let Z=0;Z<6;Z++)if(_.mipmaps&&_.mipmaps.length>0)for(let te=0;te<_.mipmaps.length;te++)Fe(H.__webglFramebuffer[Z][te],T,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,te);else Fe(H.__webglFramebuffer[Z],T,_,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);f(_)&&C(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(fe){for(let Z=0,te=Y.length;Z<te;Z++){const ve=Y[Z],Ie=i.get(ve);let ye=n.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ye=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ye,Ie.__webglTexture),Je(ye,ve),Fe(H.__webglFramebuffer,T,ve,n.COLOR_ATTACHMENT0+Z,ye,0),f(ve)&&C(ye)}t.unbindTexture()}else{let Z=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(Z=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Z,W.__webglTexture),Je(Z,_),_.mipmaps&&_.mipmaps.length>0)for(let te=0;te<_.mipmaps.length;te++)Fe(H.__webglFramebuffer[te],T,_,n.COLOR_ATTACHMENT0,Z,te);else Fe(H.__webglFramebuffer,T,_,n.COLOR_ATTACHMENT0,Z,0);f(_)&&C(Z),t.unbindTexture()}T.depthBuffer&&k(T)}function oe(T){const _=T.textures;for(let H=0,W=_.length;H<W;H++){const Y=_[H];if(f(Y)){const ue=R(T),fe=i.get(Y).__webglTexture;t.bindTexture(ue,fe),C(ue),t.unbindTexture()}}}const ie=[],me=[];function ce(T){if(T.samples>0){if(Oe(T)===!1){const _=T.textures,H=T.width,W=T.height;let Y=n.COLOR_BUFFER_BIT;const ue=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=i.get(T),Z=_.length>1;if(Z)for(let ve=0;ve<_.length;ve++)t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,fe.__webglMultisampledFramebuffer);const te=T.texture.mipmaps;te&&te.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,fe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,fe.__webglFramebuffer);for(let ve=0;ve<_.length;ve++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(Y|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(Y|=n.STENCIL_BUFFER_BIT)),Z){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,fe.__webglColorRenderbuffer[ve]);const Ie=i.get(_[ve]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ie,0)}n.blitFramebuffer(0,0,H,W,0,0,H,W,Y,n.NEAREST),l===!0&&(ie.length=0,me.length=0,ie.push(n.COLOR_ATTACHMENT0+ve),T.depthBuffer&&T.resolveDepthBuffer===!1&&(ie.push(ue),me.push(ue),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,me)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ie))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Z)for(let ve=0;ve<_.length;ve++){t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.RENDERBUFFER,fe.__webglColorRenderbuffer[ve]);const Ie=i.get(_[ve]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ve,n.TEXTURE_2D,Ie,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,fe.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const _=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[_])}}}function Ce(T){return Math.min(a.maxSamples,T.samples)}function Oe(T){const _=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function N(T){const _=r.render.frame;d.get(T)!==_&&(d.set(T,_),T.update())}function nt(T,_){const H=T.colorSpace,W=T.format,Y=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||H!==Sr&&H!==_i&&(et.getTransfer(H)===lt?(W!==vn||Y!==nn)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Qe("WebGLTextures: Unsupported texture color space:",H)),_}function je(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=q,this.resetTextureUnits=I,this.getTextureUnits=V,this.setTextureUnits=U,this.setTexture2D=J,this.setTexture2DArray=ne,this.setTexture3D=he,this.setTextureCube=de,this.rebindTextures=X,this.setupRenderTarget=K,this.updateRenderTargetMipmap=oe,this.updateMultisampleRenderTarget=ce,this.setupDepthRenderbuffer=k,this.setupFrameBufferTexture=Fe,this.useMultisampledRTT=Oe,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function iS(n,e){function t(i,a=_i){let s;const r=et.getTransfer(a);if(i===nn)return n.UNSIGNED_BYTE;if(i===lc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===cc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ih)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Nh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Lh)return n.BYTE;if(i===Dh)return n.SHORT;if(i===hs)return n.UNSIGNED_SHORT;if(i===oc)return n.INT;if(i===Un)return n.UNSIGNED_INT;if(i===wn)return n.FLOAT;if(i===Jn)return n.HALF_FLOAT;if(i===Uh)return n.ALPHA;if(i===Fh)return n.RGB;if(i===vn)return n.RGBA;if(i===Qn)return n.DEPTH_COMPONENT;if(i===ki)return n.DEPTH_STENCIL;if(i===Oh)return n.RED;if(i===dc)return n.RED_INTEGER;if(i===qi)return n.RG;if(i===uc)return n.RG_INTEGER;if(i===hc)return n.RGBA_INTEGER;if(i===or||i===lr||i===cr||i===dr)if(r===lt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===or)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===lr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===cr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===dr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===or)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===lr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===cr)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===dr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===nl||i===il||i===al||i===sl)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===nl)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===il)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===al)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===sl)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===rl||i===ol||i===ll||i===cl||i===dl||i===yr||i===ul)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===rl||i===ol)return r===lt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===ll)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===cl)return s.COMPRESSED_R11_EAC;if(i===dl)return s.COMPRESSED_SIGNED_R11_EAC;if(i===yr)return s.COMPRESSED_RG11_EAC;if(i===ul)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===hl||i===pl||i===fl||i===ml||i===gl||i===vl||i===_l||i===bl||i===yl||i===xl||i===Sl||i===Ml||i===El||i===Al)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===hl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===pl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===fl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ml)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===gl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===vl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===_l)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===bl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===yl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===xl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Sl)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ml)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===El)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Al)return r===lt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Tl||i===wl||i===Cl)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===Tl)return r===lt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===wl)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Cl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Rl||i===Pl||i===xr||i===Ll)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Rl)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Pl)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===xr)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ll)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ps?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const aS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class rS{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new qh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Fn({vertexShader:aS,fragmentShader:sS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gt(new Or(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class oS extends Ti{constructor(e,t){super();const i=this;let a=null,s=1,r=null,o="local-floor",l=1,c=null,d=null,h=null,u=null,p=null,v=null;const S=typeof XRWebGLBinding<"u",g=new rS,f={},C=t.getContextAttributes();let R=null,b=null;const M=[],A=[],w=new le;let m=null;const x=new cn;x.viewport=new _t;const P=new cn;P.viewport=new _t;const E=[x,P],D=new f_;let I=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let pe=M[Q];return pe===void 0&&(pe=new so,M[Q]=pe),pe.getTargetRaySpace()},this.getControllerGrip=function(Q){let pe=M[Q];return pe===void 0&&(pe=new so,M[Q]=pe),pe.getGripSpace()},this.getHand=function(Q){let pe=M[Q];return pe===void 0&&(pe=new so,M[Q]=pe),pe.getHandSpace()};function U(Q){const pe=A.indexOf(Q.inputSource);if(pe===-1)return;const re=M[pe];re!==void 0&&(re.update(Q.inputSource,Q.frame,c||r),re.dispatchEvent({type:Q.type,data:Q.inputSource}))}function q(){a.removeEventListener("select",U),a.removeEventListener("selectstart",U),a.removeEventListener("selectend",U),a.removeEventListener("squeeze",U),a.removeEventListener("squeezestart",U),a.removeEventListener("squeezeend",U),a.removeEventListener("end",q),a.removeEventListener("inputsourceschange",z);for(let Q=0;Q<M.length;Q++){const pe=A[Q];pe!==null&&(A[Q]=null,M[Q].disconnect(pe))}I=null,V=null,g.reset();for(const Q in f)delete f[Q];e.setRenderTarget(R),p=null,u=null,h=null,a=null,b=null,Je.stop(),i.isPresenting=!1,e.setPixelRatio(m),e.setSize(w.width,w.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){s=Q,i.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,i.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h===null&&S&&(h=new XRWebGLBinding(a,t)),h},this.getFrame=function(){return v},this.getSession=function(){return a},this.setSession=async function(Q){if(a=Q,a!==null){if(R=e.getRenderTarget(),a.addEventListener("select",U),a.addEventListener("selectstart",U),a.addEventListener("selectend",U),a.addEventListener("squeeze",U),a.addEventListener("squeezestart",U),a.addEventListener("squeezeend",U),a.addEventListener("end",q),a.addEventListener("inputsourceschange",z),C.xrCompatible!==!0&&await t.makeXRCompatible(),m=e.getPixelRatio(),e.getSize(w),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let re=null,Le=null,ze=null;C.depth&&(ze=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,re=C.stencil?ki:Qn,Le=C.stencil?ps:Un);const Fe={colorFormat:t.RGBA8,depthFormat:ze,scaleFactor:s};h=this.getBinding(),u=h.createProjectionLayer(Fe),a.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),b=new Pn(u.textureWidth,u.textureHeight,{format:vn,type:nn,depthTexture:new Ua(u.textureWidth,u.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,re),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const re={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(a,t,re),a.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new Pn(p.framebufferWidth,p.framebufferHeight,{format:vn,type:nn,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await a.requestReferenceSpace(o),Je.setContext(a),Je.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(a!==null)return a.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function z(Q){for(let pe=0;pe<Q.removed.length;pe++){const re=Q.removed[pe],Le=A.indexOf(re);Le>=0&&(A[Le]=null,M[Le].disconnect(re))}for(let pe=0;pe<Q.added.length;pe++){const re=Q.added[pe];let Le=A.indexOf(re);if(Le===-1){for(let Fe=0;Fe<M.length;Fe++)if(Fe>=A.length){A.push(re),Le=Fe;break}else if(A[Fe]===null){A[Fe]=re,Le=Fe;break}if(Le===-1)break}const ze=M[Le];ze&&ze.connect(re)}}const J=new F,ne=new F;function he(Q,pe,re){J.setFromMatrixPosition(pe.matrixWorld),ne.setFromMatrixPosition(re.matrixWorld);const Le=J.distanceTo(ne),ze=pe.projectionMatrix.elements,Fe=re.projectionMatrix.elements,tt=ze[14]/(ze[10]-1),$e=ze[14]/(ze[10]+1),k=(ze[9]+1)/ze[5],X=(ze[9]-1)/ze[5],K=(ze[8]-1)/ze[0],oe=(Fe[8]+1)/Fe[0],ie=tt*K,me=tt*oe,ce=Le/(-K+oe),Ce=ce*-K;if(pe.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(Ce),Q.translateZ(ce),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert(),ze[10]===-1)Q.projectionMatrix.copy(pe.projectionMatrix),Q.projectionMatrixInverse.copy(pe.projectionMatrixInverse);else{const Oe=tt+ce,N=$e+ce,nt=ie-Ce,je=me+(Le-Ce),T=k*$e/N*Oe,_=X*$e/N*Oe;Q.projectionMatrix.makePerspective(nt,je,T,_,Oe,N),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}}function de(Q,pe){pe===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(pe.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(a===null)return;let pe=Q.near,re=Q.far;g.texture!==null&&(g.depthNear>0&&(pe=g.depthNear),g.depthFar>0&&(re=g.depthFar)),D.near=P.near=x.near=pe,D.far=P.far=x.far=re,(I!==D.near||V!==D.far)&&(a.updateRenderState({depthNear:D.near,depthFar:D.far}),I=D.near,V=D.far),D.layers.mask=Q.layers.mask|6,x.layers.mask=D.layers.mask&-5,P.layers.mask=D.layers.mask&-3;const Le=Q.parent,ze=D.cameras;de(D,Le);for(let Fe=0;Fe<ze.length;Fe++)de(ze[Fe],Le);ze.length===2?he(D,x,P):D.projectionMatrix.copy(x.projectionMatrix),Se(Q,D,Le)};function Se(Q,pe,re){re===null?Q.matrix.copy(pe.matrixWorld):(Q.matrix.copy(re.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(pe.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(pe.projectionMatrix),Q.projectionMatrixInverse.copy(pe.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Il*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(Q){l=Q,u!==null&&(u.fixedFoveation=Q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(Q){return f[Q]};let qe=null;function ot(Q,pe){if(d=pe.getViewerPose(c||r),v=pe,d!==null){const re=d.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let Le=!1;re.length!==D.cameras.length&&(D.cameras.length=0,Le=!0);for(let $e=0;$e<re.length;$e++){const k=re[$e];let X=null;if(p!==null)X=p.getViewport(k);else{const oe=h.getViewSubImage(u,k);X=oe.viewport,$e===0&&(e.setRenderTargetTextures(b,oe.colorTexture,oe.depthStencilTexture),e.setRenderTarget(b))}let K=E[$e];K===void 0&&(K=new cn,K.layers.enable($e),K.viewport=new _t,E[$e]=K),K.matrix.fromArray(k.transform.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale),K.projectionMatrix.fromArray(k.projectionMatrix),K.projectionMatrixInverse.copy(K.projectionMatrix).invert(),K.viewport.set(X.x,X.y,X.width,X.height),$e===0&&(D.matrix.copy(K.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Le===!0&&D.cameras.push(K)}const ze=a.enabledFeatures;if(ze&&ze.includes("depth-sensing")&&a.depthUsage=="gpu-optimized"&&S){h=i.getBinding();const $e=h.getDepthInformation(re[0]);$e&&$e.isValid&&$e.texture&&g.init($e,a.renderState)}if(ze&&ze.includes("camera-access")&&S){e.state.unbindTexture(),h=i.getBinding();for(let $e=0;$e<re.length;$e++){const k=re[$e].camera;if(k){let X=f[k];X||(X=new qh,f[k]=X);const K=h.getCameraImage(k);X.sourceTexture=K}}}}for(let re=0;re<M.length;re++){const Le=A[re],ze=M[re];Le!==null&&ze!==void 0&&ze.update(Le,pe,c||r)}qe&&qe(Q,pe),pe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:pe}),v=null}const Je=new sp;Je.setAnimationLoop(ot),this.setAnimationLoop=function(Q){qe=Q},this.dispose=function(){}}}const lS=new vt,hp=new Ge;hp.set(-1,0,0,0,1,0,0,0,1);function cS(n,e){function t(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function i(g,f){f.color.getRGB(g.fogColor.value,tp(n)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function a(g,f,C,R,b){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?s(g,f):f.isMeshLambertMaterial?(s(g,f),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(s(g,f),h(g,f)):f.isMeshPhongMaterial?(s(g,f),d(g,f),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(s(g,f),u(g,f),f.isMeshPhysicalMaterial&&p(g,f,b)):f.isMeshMatcapMaterial?(s(g,f),v(g,f)):f.isMeshDepthMaterial?s(g,f):f.isMeshDistanceMaterial?(s(g,f),S(g,f)):f.isMeshNormalMaterial?s(g,f):f.isLineBasicMaterial?(r(g,f),f.isLineDashedMaterial&&o(g,f)):f.isPointsMaterial?l(g,f,C,R):f.isSpriteMaterial?c(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,t(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===Wt&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,t(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===Wt&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,t(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,t(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const C=e.get(f),R=C.envMap,b=C.envMapRotation;R&&(g.envMap.value=R,g.envMapRotation.value.setFromMatrix4(lS.makeRotationFromEuler(b)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(hp),g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,g.aoMapTransform))}function r(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform))}function o(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function l(g,f,C,R){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*C,g.scale.value=R*.5,f.map&&(g.map.value=f.map,t(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function c(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function d(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function h(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function u(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function p(g,f,C){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Wt&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=C.texture,g.transmissionSamplerSize.value.set(C.width,C.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,f){f.matcap&&(g.matcap.value=f.matcap)}function S(g,f){const C=e.get(f).light;g.referencePosition.value.setFromMatrixPosition(C.matrixWorld),g.nearDistance.value=C.shadow.camera.near,g.farDistance.value=C.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function dS(n,e,t,i){let a={},s={},r=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,M){const A=M.program;i.uniformBlockBinding(b,A)}function c(b,M){let A=a[b.id];A===void 0&&(g(b),A=d(b),a[b.id]=A,b.addEventListener("dispose",C));const w=M.program;i.updateUBOMapping(b,w);const m=e.render.frame;s[b.id]!==m&&(u(b),s[b.id]=m)}function d(b){const M=h();b.__bindingPointIndex=M;const A=n.createBuffer(),w=b.__size,m=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,A),n.bufferData(n.UNIFORM_BUFFER,w,m),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,M,A),A}function h(){for(let b=0;b<o;b++)if(r.indexOf(b)===-1)return r.push(b),b;return Qe("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){const M=a[b.id],A=b.uniforms,w=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let m=0,x=A.length;m<x;m++){const P=A[m];if(Array.isArray(P))for(let E=0,D=P.length;E<D;E++)p(P[E],m,E,w);else p(P,m,0,w)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(b,M,A,w){if(S(b,M,A,w)===!0){const m=b.__offset,x=b.value;if(Array.isArray(x)){let P=0;for(let E=0;E<x.length;E++){const D=x[E],I=f(D);v(D,b.__data,P),typeof D!="number"&&typeof D!="boolean"&&!D.isMatrix3&&!ArrayBuffer.isView(D)&&(P+=I.storage/Float32Array.BYTES_PER_ELEMENT)}}else v(x,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,m,b.__data)}}function v(b,M,A){typeof b=="number"||typeof b=="boolean"?M[0]=b:b.isMatrix3?(M[0]=b.elements[0],M[1]=b.elements[1],M[2]=b.elements[2],M[3]=0,M[4]=b.elements[3],M[5]=b.elements[4],M[6]=b.elements[5],M[7]=0,M[8]=b.elements[6],M[9]=b.elements[7],M[10]=b.elements[8],M[11]=0):ArrayBuffer.isView(b)?M.set(new b.constructor(b.buffer,b.byteOffset,M.length)):b.toArray(M,A)}function S(b,M,A,w){const m=b.value,x=M+"_"+A;if(w[x]===void 0)return typeof m=="number"||typeof m=="boolean"?w[x]=m:ArrayBuffer.isView(m)?w[x]=m.slice():w[x]=m.clone(),!0;{const P=w[x];if(typeof m=="number"||typeof m=="boolean"){if(P!==m)return w[x]=m,!0}else{if(ArrayBuffer.isView(m))return!0;if(P.equals(m)===!1)return P.copy(m),!0}}return!1}function g(b){const M=b.uniforms;let A=0;const w=16;for(let x=0,P=M.length;x<P;x++){const E=Array.isArray(M[x])?M[x]:[M[x]];for(let D=0,I=E.length;D<I;D++){const V=E[D],U=Array.isArray(V.value)?V.value:[V.value];for(let q=0,z=U.length;q<z;q++){const J=U[q],ne=f(J),he=A%w,de=he%ne.boundary,Se=he+de;A+=de,Se!==0&&w-Se<ne.storage&&(A+=w-Se),V.__data=new Float32Array(ne.storage/Float32Array.BYTES_PER_ELEMENT),V.__offset=A,A+=ne.storage}}}const m=A%w;return m>0&&(A+=w-m),b.__size=A,b.__cache={},this}function f(b){const M={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(M.boundary=4,M.storage=4):b.isVector2?(M.boundary=8,M.storage=8):b.isVector3||b.isColor?(M.boundary=16,M.storage=12):b.isVector4?(M.boundary=16,M.storage=16):b.isMatrix3?(M.boundary=48,M.storage=48):b.isMatrix4?(M.boundary=64,M.storage=64):b.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(M.boundary=16,M.storage=b.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",b),M}function C(b){const M=b.target;M.removeEventListener("dispose",C);const A=r.indexOf(M.__bindingPointIndex);r.splice(A,1),n.deleteBuffer(a[M.id]),delete a[M.id],delete s[M.id]}function R(){for(const b in a)n.deleteBuffer(a[b]);r=[],a={},s={}}return{bind:l,update:c,dispose:R}}const uS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Sn=null;function hS(){return Sn===null&&(Sn=new bv(uS,16,16,qi,Jn),Sn.name="DFG_LUT",Sn.minFilter=Bt,Sn.magFilter=Bt,Sn.wrapS=Xn,Sn.wrapT=Xn,Sn.generateMipmaps=!1,Sn.needsUpdate=!0),Sn}class pS{constructor(e={}){const{canvas:t=Yg(),context:i=null,depth:a=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:p=nn}=e;this.isWebGLRenderer=!0;let v;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=i.getContextAttributes().alpha}else v=r;const S=p,g=new Set([hc,uc,dc]),f=new Set([nn,Un,hs,ps,lc,cc]),C=new Uint32Array(4),R=new Int32Array(4),b=new F;let M=null,A=null;const w=[],m=[];let x=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Rn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const P=this;let E=!1,D=null,I=null,V=null,U=null;this._outputColorSpace=ln;let q=0,z=0,J=null,ne=-1,he=null;const de=new _t,Se=new _t;let qe=null;const ot=new rt(0);let Je=0,Q=t.width,pe=t.height,re=1,Le=null,ze=null;const Fe=new _t(0,0,Q,pe),tt=new _t(0,0,Q,pe);let $e=!1;const k=new bc;let X=!1,K=!1;const oe=new vt,ie=new F,me=new _t,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ce=!1;function Oe(){return J===null?re:1}let N=i;function nt(y,B){return t.getContext(y,B)}try{const y={alpha:!0,depth:a,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${rc}`),t.addEventListener("webglcontextlost",xt,!1),t.addEventListener("webglcontextrestored",ft,!1),t.addEventListener("webglcontextcreationerror",_n,!1),N===null){const B="webgl2";if(N=nt(B,y),N===null)throw nt(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}}catch(y){throw Qe("WebGLRenderer: "+y.message),y}let je,T,_,H,W,Y,ue,fe,Z,te,ve,Ie,ye,_e,Be,He,We,O,ge,ee,be,Ae,ae;function De(){je=new hy(N),je.init(),be=new iS(N,je),T=new ay(N,je,e,be),_=new tS(N,je),T.reversedDepthBuffer&&u&&_.buffers.depth.setReversed(!0),I=N.createFramebuffer(),V=N.createFramebuffer(),U=N.createFramebuffer(),H=new my(N),W=new Hx,Y=new nS(N,je,_,W,T,be,H),ue=new uy(P),fe=new b_(N),Ae=new ny(N,fe),Z=new py(N,fe,H,Ae),te=new vy(N,Z,fe,Ae,H),O=new gy(N,T,Y),Be=new sy(W),ve=new zx(P,ue,je,T,Ae,Be),Ie=new cS(P,W),ye=new $x,_e=new Yx(je),We=new ty(P,ue,_,te,v,l),He=new eS(P,te,T),ae=new dS(N,H,T,_),ge=new iy(N,je,H),ee=new fy(N,je,H),H.programs=ve.programs,P.capabilities=T,P.extensions=je,P.properties=W,P.renderLists=ye,P.shadowMap=He,P.state=_,P.info=H}De(),S!==nn&&(x=new by(S,t.width,t.height,o,a,s));const Re=new oS(P,N);this.xr=Re,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){const y=je.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=je.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(y){y!==void 0&&(re=y,this.setSize(Q,pe,!1))},this.getSize=function(y){return y.set(Q,pe)},this.setSize=function(y,B,j=!0){if(Re.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}Q=y,pe=B,t.width=Math.floor(y*re),t.height=Math.floor(B*re),j===!0&&(t.style.width=y+"px",t.style.height=B+"px"),x!==null&&x.setSize(t.width,t.height),this.setViewport(0,0,y,B)},this.getDrawingBufferSize=function(y){return y.set(Q*re,pe*re).floor()},this.setDrawingBufferSize=function(y,B,j){Q=y,pe=B,re=j,t.width=Math.floor(y*j),t.height=Math.floor(B*j),this.setViewport(0,0,y,B)},this.setEffects=function(y){if(S===nn){Qe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let B=0;B<y.length;B++)if(y[B].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}x.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(de)},this.getViewport=function(y){return y.copy(Fe)},this.setViewport=function(y,B,j,$){y.isVector4?Fe.set(y.x,y.y,y.z,y.w):Fe.set(y,B,j,$),_.viewport(de.copy(Fe).multiplyScalar(re).round())},this.getScissor=function(y){return y.copy(tt)},this.setScissor=function(y,B,j,$){y.isVector4?tt.set(y.x,y.y,y.z,y.w):tt.set(y,B,j,$),_.scissor(Se.copy(tt).multiplyScalar(re).round())},this.getScissorTest=function(){return $e},this.setScissorTest=function(y){_.setScissorTest($e=y)},this.setOpaqueSort=function(y){Le=y},this.setTransparentSort=function(y){ze=y},this.getClearColor=function(y){return y.copy(We.getClearColor())},this.setClearColor=function(){We.setClearColor(...arguments)},this.getClearAlpha=function(){return We.getClearAlpha()},this.setClearAlpha=function(){We.setClearAlpha(...arguments)},this.clear=function(y=!0,B=!0,j=!0){let $=0;if(y){let G=!1;if(J!==null){const Ee=J.texture.format;G=g.has(Ee)}if(G){const Ee=J.texture.type,we=f.has(Ee),Me=We.getClearColor(),Pe=We.getClearAlpha(),Ne=Me.r,Xe=Me.g,Ke=Me.b;we?(C[0]=Ne,C[1]=Xe,C[2]=Ke,C[3]=Pe,N.clearBufferuiv(N.COLOR,0,C)):(R[0]=Ne,R[1]=Xe,R[2]=Ke,R[3]=Pe,N.clearBufferiv(N.COLOR,0,R))}else $|=N.COLOR_BUFFER_BIT}B&&($|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),j&&($|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&N.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),D=y},this.dispose=function(){t.removeEventListener("webglcontextlost",xt,!1),t.removeEventListener("webglcontextrestored",ft,!1),t.removeEventListener("webglcontextcreationerror",_n,!1),We.dispose(),ye.dispose(),_e.dispose(),W.dispose(),ue.dispose(),te.dispose(),Ae.dispose(),ae.dispose(),ve.dispose(),Re.dispose(),Re.removeEventListener("sessionstart",Uc),Re.removeEventListener("sessionend",Fc),wi.stop()};function xt(y){y.preventDefault(),gd("WebGLRenderer: Context Lost."),E=!0}function ft(){gd("WebGLRenderer: Context Restored."),E=!1;const y=H.autoReset,B=He.enabled,j=He.autoUpdate,$=He.needsUpdate,G=He.type;De(),H.autoReset=y,He.enabled=B,He.autoUpdate=j,He.needsUpdate=$,He.type=G}function _n(y){Qe("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function bn(y){const B=y.target;B.removeEventListener("dispose",bn),Sp(B)}function Sp(y){Mp(y),W.remove(y)}function Mp(y){const B=W.get(y).programs;B!==void 0&&(B.forEach(function(j){ve.releaseProgram(j)}),y.isShaderMaterial&&ve.releaseShaderCache(y))}this.renderBufferDirect=function(y,B,j,$,G,Ee){B===null&&(B=ce);const we=G.isMesh&&G.matrixWorld.determinantAffine()<0,Me=Tp(y,B,j,$,G);_.setMaterial($,we);let Pe=j.index,Ne=1;if($.wireframe===!0){if(Pe=Z.getWireframeAttribute(j),Pe===void 0)return;Ne=2}const Xe=j.drawRange,Ke=j.attributes.position;let Ue=Xe.start*Ne,ct=(Xe.start+Xe.count)*Ne;Ee!==null&&(Ue=Math.max(Ue,Ee.start*Ne),ct=Math.min(ct,(Ee.start+Ee.count)*Ne)),Pe!==null?(Ue=Math.max(Ue,0),ct=Math.min(ct,Pe.count)):Ke!=null&&(Ue=Math.max(Ue,0),ct=Math.min(ct,Ke.count));const Mt=ct-Ue;if(Mt<0||Mt===1/0)return;Ae.setup(G,$,Me,j,Pe);let St,ht=ge;if(Pe!==null&&(St=fe.get(Pe),ht=ee,ht.setIndex(St)),G.isMesh)$.wireframe===!0?(_.setLineWidth($.wireframeLinewidth*Oe()),ht.setMode(N.LINES)):ht.setMode(N.TRIANGLES);else if(G.isLine){let Ut=$.linewidth;Ut===void 0&&(Ut=1),_.setLineWidth(Ut*Oe()),G.isLineSegments?ht.setMode(N.LINES):G.isLineLoop?ht.setMode(N.LINE_LOOP):ht.setMode(N.LINE_STRIP)}else G.isPoints?ht.setMode(N.POINTS):G.isSprite&&ht.setMode(N.TRIANGLES);if(G.isBatchedMesh)if(je.get("WEBGL_multi_draw"))ht.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const Ut=G._multiDrawStarts,Te=G._multiDrawCounts,Jt=G._multiDrawCount,at=Pe?fe.get(Pe).bytesPerElement:1,sn=W.get($).currentProgram.getUniforms();for(let yn=0;yn<Jt;yn++)sn.setValue(N,"_gl_DrawID",yn),ht.render(Ut[yn]/at,Te[yn])}else if(G.isInstancedMesh)ht.renderInstances(Ue,Mt,G.count);else if(j.isInstancedBufferGeometry){const Ut=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Te=Math.min(j.instanceCount,Ut);ht.renderInstances(Ue,Mt,Te)}else ht.render(Ue,Mt)};function Nc(y,B,j){y.transparent===!0&&y.side===Tn&&y.forceSinglePass===!1?(y.side=Wt,y.needsUpdate=!0,Ps(y,B,j),y.side=Si,y.needsUpdate=!0,Ps(y,B,j),y.side=Tn):Ps(y,B,j)}this.compile=function(y,B,j=null){j===null&&(j=y),A=_e.get(j),A.init(B),m.push(A),j.traverseVisible(function(G){G.isLight&&G.layers.test(B.layers)&&(A.pushLight(G),G.castShadow&&A.pushShadow(G))}),y!==j&&y.traverseVisible(function(G){G.isLight&&G.layers.test(B.layers)&&(A.pushLight(G),G.castShadow&&A.pushShadow(G))}),A.setupLights();const $=new Set;return y.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const Ee=G.material;if(Ee)if(Array.isArray(Ee))for(let we=0;we<Ee.length;we++){const Me=Ee[we];Nc(Me,j,G),$.add(Me)}else Nc(Ee,j,G),$.add(Ee)}),A=m.pop(),$},this.compileAsync=function(y,B,j=null){const $=this.compile(y,B,j);return new Promise(G=>{function Ee(){if($.forEach(function(we){W.get(we).currentProgram.isReady()&&$.delete(we)}),$.size===0){G(y);return}setTimeout(Ee,10)}je.get("KHR_parallel_shader_compile")!==null?Ee():setTimeout(Ee,10)})};let Gr=null;function Ep(y){Gr&&Gr(y)}function Uc(){wi.stop()}function Fc(){wi.start()}const wi=new sp;wi.setAnimationLoop(Ep),typeof self<"u"&&wi.setContext(self),this.setAnimationLoop=function(y){Gr=y,Re.setAnimationLoop(y),y===null?wi.stop():wi.start()},Re.addEventListener("sessionstart",Uc),Re.addEventListener("sessionend",Fc),this.render=function(y,B){if(B!==void 0&&B.isCamera!==!0){Qe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;D!==null&&D.renderStart(y,B);const j=Re.enabled===!0&&Re.isPresenting===!0,$=x!==null&&(J===null||j)&&x.begin(P,J);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Re.enabled===!0&&Re.isPresenting===!0&&(x===null||x.isCompositing()===!1)&&(Re.cameraAutoUpdate===!0&&Re.updateCamera(B),B=Re.getCamera()),y.isScene===!0&&y.onBeforeRender(P,y,B,J),A=_e.get(y,m.length),A.init(B),A.state.textureUnits=Y.getTextureUnits(),m.push(A),oe.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),k.setFromProjectionMatrix(oe,Cn,B.reversedDepth),K=this.localClippingEnabled,X=Be.init(this.clippingPlanes,K),M=ye.get(y,w.length),M.init(),w.push(M),Re.enabled===!0&&Re.isPresenting===!0){const we=P.xr.getDepthSensingMesh();we!==null&&qr(we,B,-1/0,P.sortObjects)}qr(y,B,0,P.sortObjects),M.finish(),P.sortObjects===!0&&M.sort(Le,ze,B.reversedDepth),Ce=Re.enabled===!1||Re.isPresenting===!1||Re.hasDepthSensing()===!1,Ce&&We.addToRenderList(M,y),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),X===!0&&Be.beginShadows();const G=A.state.shadowsArray;if(He.render(G,y,B),X===!0&&Be.endShadows(),($&&x.hasRenderPass())===!1){const we=M.opaque,Me=M.transmissive;if(A.setupLights(),B.isArrayCamera){const Pe=B.cameras;if(Me.length>0)for(let Ne=0,Xe=Pe.length;Ne<Xe;Ne++){const Ke=Pe[Ne];kc(we,Me,y,Ke)}Ce&&We.render(y);for(let Ne=0,Xe=Pe.length;Ne<Xe;Ne++){const Ke=Pe[Ne];Oc(M,y,Ke,Ke.viewport)}}else Me.length>0&&kc(we,Me,y,B),Ce&&We.render(y),Oc(M,y,B)}J!==null&&z===0&&(Y.updateMultisampleRenderTarget(J),Y.updateRenderTargetMipmap(J)),$&&x.end(P),y.isScene===!0&&y.onAfterRender(P,y,B),Ae.resetDefaultState(),ne=-1,he=null,m.pop(),m.length>0?(A=m[m.length-1],Y.setTextureUnits(A.state.textureUnits),X===!0&&Be.setGlobalState(P.clippingPlanes,A.state.camera)):A=null,w.pop(),w.length>0?M=w[w.length-1]:M=null,D!==null&&D.renderEnd()};function qr(y,B,j,$){if(y.visible===!1)return;if(y.layers.test(B.layers)){if(y.isGroup)j=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(B);else if(y.isLightProbeGrid)A.pushLightProbeGrid(y);else if(y.isLight)A.pushLight(y),y.castShadow&&A.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||k.intersectsSprite(y)){$&&me.setFromMatrixPosition(y.matrixWorld).applyMatrix4(oe);const we=te.update(y),Me=y.material;Me.visible&&M.push(y,we,Me,j,me.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||k.intersectsObject(y))){const we=te.update(y),Me=y.material;if($&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),me.copy(y.boundingSphere.center)):(we.boundingSphere===null&&we.computeBoundingSphere(),me.copy(we.boundingSphere.center)),me.applyMatrix4(y.matrixWorld).applyMatrix4(oe)),Array.isArray(Me)){const Pe=we.groups;for(let Ne=0,Xe=Pe.length;Ne<Xe;Ne++){const Ke=Pe[Ne],Ue=Me[Ke.materialIndex];Ue&&Ue.visible&&M.push(y,we,Ue,j,me.z,Ke)}}else Me.visible&&M.push(y,we,Me,j,me.z,null)}}const Ee=y.children;for(let we=0,Me=Ee.length;we<Me;we++)qr(Ee[we],B,j,$)}function Oc(y,B,j,$){const{opaque:G,transmissive:Ee,transparent:we}=y;A.setupLightsView(j),X===!0&&Be.setGlobalState(P.clippingPlanes,j),$&&_.viewport(de.copy($)),G.length>0&&Rs(G,B,j),Ee.length>0&&Rs(Ee,B,j),we.length>0&&Rs(we,B,j),_.buffers.depth.setTest(!0),_.buffers.depth.setMask(!0),_.buffers.color.setMask(!0),_.setPolygonOffset(!1)}function kc(y,B,j,$){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[$.id]===void 0){const Ue=je.has("EXT_color_buffer_half_float")||je.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[$.id]=new Pn(1,1,{generateMipmaps:!0,type:Ue?Jn:nn,minFilter:Oi,samples:Math.max(4,T.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:et.workingColorSpace})}const Ee=A.state.transmissionRenderTarget[$.id],we=$.viewport||de;Ee.setSize(we.z*P.transmissionResolutionScale,we.w*P.transmissionResolutionScale);const Me=P.getRenderTarget(),Pe=P.getActiveCubeFace(),Ne=P.getActiveMipmapLevel();P.setRenderTarget(Ee),P.getClearColor(ot),Je=P.getClearAlpha(),Je<1&&P.setClearColor(16777215,.5),P.clear(),Ce&&We.render(j);const Xe=P.toneMapping;P.toneMapping=Rn;const Ke=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),A.setupLightsView($),X===!0&&Be.setGlobalState(P.clippingPlanes,$),Rs(y,j,$),Y.updateMultisampleRenderTarget(Ee),Y.updateRenderTargetMipmap(Ee),je.has("WEBGL_multisampled_render_to_texture")===!1){let Ue=!1;for(let ct=0,Mt=B.length;ct<Mt;ct++){const St=B[ct],{object:ht,geometry:Ut,material:Te,group:Jt}=St;if(Te.side===Tn&&ht.layers.test($.layers)){const at=Te.side;Te.side=Wt,Te.needsUpdate=!0,Bc(ht,j,$,Ut,Te,Jt),Te.side=at,Te.needsUpdate=!0,Ue=!0}}Ue===!0&&(Y.updateMultisampleRenderTarget(Ee),Y.updateRenderTargetMipmap(Ee))}P.setRenderTarget(Me,Pe,Ne),P.setClearColor(ot,Je),Ke!==void 0&&($.viewport=Ke),P.toneMapping=Xe}function Rs(y,B,j){const $=B.isScene===!0?B.overrideMaterial:null;for(let G=0,Ee=y.length;G<Ee;G++){const we=y[G],{object:Me,geometry:Pe,group:Ne}=we;let Xe=we.material;Xe.allowOverride===!0&&$!==null&&(Xe=$),Me.layers.test(j.layers)&&Bc(Me,B,j,Pe,Xe,Ne)}}function Bc(y,B,j,$,G,Ee){y.onBeforeRender(P,B,j,$,G,Ee),y.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),G.onBeforeRender(P,B,j,$,y,Ee),G.transparent===!0&&G.side===Tn&&G.forceSinglePass===!1?(G.side=Wt,G.needsUpdate=!0,P.renderBufferDirect(j,B,$,G,y,Ee),G.side=Si,G.needsUpdate=!0,P.renderBufferDirect(j,B,$,G,y,Ee),G.side=Tn):P.renderBufferDirect(j,B,$,G,y,Ee),y.onAfterRender(P,B,j,$,G,Ee)}function Ps(y,B,j){B.isScene!==!0&&(B=ce);const $=W.get(y),G=A.state.lights,Ee=A.state.shadowsArray,we=G.state.version,Me=ve.getParameters(y,G.state,Ee,B,j,A.state.lightProbeGridArray),Pe=ve.getProgramCacheKey(Me);let Ne=$.programs;$.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?B.environment:null,$.fog=B.fog;const Xe=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;$.envMap=ue.get(y.envMap||$.environment,Xe),$.envMapRotation=$.environment!==null&&y.envMap===null?B.environmentRotation:y.envMapRotation,Ne===void 0&&(y.addEventListener("dispose",bn),Ne=new Map,$.programs=Ne);let Ke=Ne.get(Pe);if(Ke!==void 0){if($.currentProgram===Ke&&$.lightsStateVersion===we)return Hc(y,Me),Ke}else Me.uniforms=ve.getUniforms(y),D!==null&&y.isNodeMaterial&&D.build(y,j,Me),y.onBeforeCompile(Me,P),Ke=ve.acquireProgram(Me,Pe),Ne.set(Pe,Ke),$.uniforms=Me.uniforms;const Ue=$.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Ue.clippingPlanes=Be.uniform),Hc(y,Me),$.needsLights=Cp(y),$.lightsStateVersion=we,$.needsLights&&(Ue.ambientLightColor.value=G.state.ambient,Ue.lightProbe.value=G.state.probe,Ue.directionalLights.value=G.state.directional,Ue.directionalLightShadows.value=G.state.directionalShadow,Ue.spotLights.value=G.state.spot,Ue.spotLightShadows.value=G.state.spotShadow,Ue.rectAreaLights.value=G.state.rectArea,Ue.ltc_1.value=G.state.rectAreaLTC1,Ue.ltc_2.value=G.state.rectAreaLTC2,Ue.pointLights.value=G.state.point,Ue.pointLightShadows.value=G.state.pointShadow,Ue.hemisphereLights.value=G.state.hemi,Ue.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ue.spotLightMatrix.value=G.state.spotLightMatrix,Ue.spotLightMap.value=G.state.spotLightMap,Ue.pointShadowMatrix.value=G.state.pointShadowMatrix),$.lightProbeGrid=A.state.lightProbeGridArray.length>0,$.currentProgram=Ke,$.uniformsList=null,Ke}function zc(y){if(y.uniformsList===null){const B=y.currentProgram.getUniforms();y.uniformsList=hr.seqWithValue(B.seq,y.uniforms)}return y.uniformsList}function Hc(y,B){const j=W.get(y);j.outputColorSpace=B.outputColorSpace,j.batching=B.batching,j.batchingColor=B.batchingColor,j.instancing=B.instancing,j.instancingColor=B.instancingColor,j.instancingMorph=B.instancingMorph,j.skinning=B.skinning,j.morphTargets=B.morphTargets,j.morphNormals=B.morphNormals,j.morphColors=B.morphColors,j.morphTargetsCount=B.morphTargetsCount,j.numClippingPlanes=B.numClippingPlanes,j.numIntersection=B.numClipIntersection,j.vertexAlphas=B.vertexAlphas,j.vertexTangents=B.vertexTangents,j.toneMapping=B.toneMapping}function Ap(y,B){if(y.length===0)return null;if(y.length===1)return y[0].texture!==null?y[0]:null;b.setFromMatrixPosition(B.matrixWorld);for(let j=0,$=y.length;j<$;j++){const G=y[j];if(G.texture!==null&&G.boundingBox.containsPoint(b))return G}return null}function Tp(y,B,j,$,G){B.isScene!==!0&&(B=ce),Y.resetTextureUnits();const Ee=B.fog,we=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?B.environment:null,Me=J===null?P.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:et.workingColorSpace,Pe=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,Ne=ue.get($.envMap||we,Pe),Xe=$.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,Ke=!!j.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Ue=!!j.morphAttributes.position,ct=!!j.morphAttributes.normal,Mt=!!j.morphAttributes.color;let St=Rn;$.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(St=P.toneMapping);const ht=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,Ut=ht!==void 0?ht.length:0,Te=W.get($),Jt=A.state.lights;if(X===!0&&(K===!0||y!==he)){const mt=y===he&&$.id===ne;Be.setState($,y,mt)}let at=!1;$.version===Te.__version?(Te.needsLights&&Te.lightsStateVersion!==Jt.state.version||Te.outputColorSpace!==Me||G.isBatchedMesh&&Te.batching===!1||!G.isBatchedMesh&&Te.batching===!0||G.isBatchedMesh&&Te.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&Te.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&Te.instancing===!1||!G.isInstancedMesh&&Te.instancing===!0||G.isSkinnedMesh&&Te.skinning===!1||!G.isSkinnedMesh&&Te.skinning===!0||G.isInstancedMesh&&Te.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Te.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Te.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Te.instancingMorph===!1&&G.morphTexture!==null||Te.envMap!==Ne||$.fog===!0&&Te.fog!==Ee||Te.numClippingPlanes!==void 0&&(Te.numClippingPlanes!==Be.numPlanes||Te.numIntersection!==Be.numIntersection)||Te.vertexAlphas!==Xe||Te.vertexTangents!==Ke||Te.morphTargets!==Ue||Te.morphNormals!==ct||Te.morphColors!==Mt||Te.toneMapping!==St||Te.morphTargetsCount!==Ut||!!Te.lightProbeGrid!=A.state.lightProbeGridArray.length>0)&&(at=!0):(at=!0,Te.__version=$.version);let sn=Te.currentProgram;at===!0&&(sn=Ps($,B,G),D&&$.isNodeMaterial&&D.onUpdateProgram($,sn,Te));let yn=!1,ai=!1,ji=!1;const pt=sn.getUniforms(),Et=Te.uniforms;if(_.useProgram(sn.program)&&(yn=!0,ai=!0,ji=!0),$.id!==ne&&(ne=$.id,ai=!0),Te.needsLights){const mt=Ap(A.state.lightProbeGridArray,G);Te.lightProbeGrid!==mt&&(Te.lightProbeGrid=mt,ai=!0)}if(yn||he!==y){_.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),pt.setValue(N,"projectionMatrix",y.projectionMatrix),pt.setValue(N,"viewMatrix",y.matrixWorldInverse);const ri=pt.map.cameraPosition;ri!==void 0&&ri.setValue(N,ie.setFromMatrixPosition(y.matrixWorld)),T.logarithmicDepthBuffer&&pt.setValue(N,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&pt.setValue(N,"isOrthographic",y.isOrthographicCamera===!0),he!==y&&(he=y,ai=!0,ji=!0)}if(Te.needsLights&&(Jt.state.directionalShadowMap.length>0&&pt.setValue(N,"directionalShadowMap",Jt.state.directionalShadowMap,Y),Jt.state.spotShadowMap.length>0&&pt.setValue(N,"spotShadowMap",Jt.state.spotShadowMap,Y),Jt.state.pointShadowMap.length>0&&pt.setValue(N,"pointShadowMap",Jt.state.pointShadowMap,Y)),G.isSkinnedMesh){pt.setOptional(N,G,"bindMatrix"),pt.setOptional(N,G,"bindMatrixInverse");const mt=G.skeleton;mt&&(mt.boneTexture===null&&mt.computeBoneTexture(),pt.setValue(N,"boneTexture",mt.boneTexture,Y))}G.isBatchedMesh&&(pt.setOptional(N,G,"batchingTexture"),pt.setValue(N,"batchingTexture",G._matricesTexture,Y),pt.setOptional(N,G,"batchingIdTexture"),pt.setValue(N,"batchingIdTexture",G._indirectTexture,Y),pt.setOptional(N,G,"batchingColorTexture"),G._colorsTexture!==null&&pt.setValue(N,"batchingColorTexture",G._colorsTexture,Y));const si=j.morphAttributes;if((si.position!==void 0||si.normal!==void 0||si.color!==void 0)&&O.update(G,j,sn),(ai||Te.receiveShadow!==G.receiveShadow)&&(Te.receiveShadow=G.receiveShadow,pt.setValue(N,"receiveShadow",G.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&B.environment!==null&&(Et.envMapIntensity.value=B.environmentIntensity),Et.dfgLUT!==void 0&&(Et.dfgLUT.value=hS()),ai){if(pt.setValue(N,"toneMappingExposure",P.toneMappingExposure),Te.needsLights&&wp(Et,ji),Ee&&$.fog===!0&&Ie.refreshFogUniforms(Et,Ee),Ie.refreshMaterialUniforms(Et,$,re,pe,A.state.transmissionRenderTarget[y.id]),Te.needsLights&&Te.lightProbeGrid){const mt=Te.lightProbeGrid;Et.probesSH.value=mt.texture,Et.probesMin.value.copy(mt.boundingBox.min),Et.probesMax.value.copy(mt.boundingBox.max),Et.probesResolution.value.copy(mt.resolution)}hr.upload(N,zc(Te),Et,Y)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(hr.upload(N,zc(Te),Et,Y),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&pt.setValue(N,"center",G.center),pt.setValue(N,"modelViewMatrix",G.modelViewMatrix),pt.setValue(N,"normalMatrix",G.normalMatrix),pt.setValue(N,"modelMatrix",G.matrixWorld),$.uniformsGroups!==void 0){const mt=$.uniformsGroups;for(let ri=0,Yi=mt.length;ri<Yi;ri++){const Vc=mt[ri];ae.update(Vc,sn),ae.bind(Vc,sn)}}return sn}function wp(y,B){y.ambientLightColor.needsUpdate=B,y.lightProbe.needsUpdate=B,y.directionalLights.needsUpdate=B,y.directionalLightShadows.needsUpdate=B,y.pointLights.needsUpdate=B,y.pointLightShadows.needsUpdate=B,y.spotLights.needsUpdate=B,y.spotLightShadows.needsUpdate=B,y.rectAreaLights.needsUpdate=B,y.hemisphereLights.needsUpdate=B}function Cp(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(y,B,j){const $=W.get(y);$.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),W.get(y.texture).__webglTexture=B,W.get(y.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:j,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,B){const j=W.get(y);j.__webglFramebuffer=B,j.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(y,B=0,j=0){J=y,q=B,z=j;let $=null,G=!1,Ee=!1;if(y){const Me=W.get(y);if(Me.__useDefaultFramebuffer!==void 0){_.bindFramebuffer(N.FRAMEBUFFER,Me.__webglFramebuffer),de.copy(y.viewport),Se.copy(y.scissor),qe=y.scissorTest,_.viewport(de),_.scissor(Se),_.setScissorTest(qe),ne=-1;return}else if(Me.__webglFramebuffer===void 0)Y.setupRenderTarget(y);else if(Me.__hasExternalTextures)Y.rebindTextures(y,W.get(y.texture).__webglTexture,W.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){const Xe=y.depthTexture;if(Me.__boundDepthTexture!==Xe){if(Xe!==null&&W.has(Xe)&&(y.width!==Xe.image.width||y.height!==Xe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Y.setupDepthRenderbuffer(y)}}const Pe=y.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(Ee=!0);const Ne=W.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Ne[B])?$=Ne[B][j]:$=Ne[B],G=!0):y.samples>0&&Y.useMultisampledRTT(y)===!1?$=W.get(y).__webglMultisampledFramebuffer:Array.isArray(Ne)?$=Ne[j]:$=Ne,de.copy(y.viewport),Se.copy(y.scissor),qe=y.scissorTest}else de.copy(Fe).multiplyScalar(re).floor(),Se.copy(tt).multiplyScalar(re).floor(),qe=$e;if(j!==0&&($=I),_.bindFramebuffer(N.FRAMEBUFFER,$)&&_.drawBuffers(y,$),_.viewport(de),_.scissor(Se),_.setScissorTest(qe),G){const Me=W.get(y.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+B,Me.__webglTexture,j)}else if(Ee){const Me=B;for(let Pe=0;Pe<y.textures.length;Pe++){const Ne=W.get(y.textures[Pe]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Pe,Ne.__webglTexture,j,Me)}}else if(y!==null&&j!==0){const Me=W.get(y.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Me.__webglTexture,j)}ne=-1},this.readRenderTargetPixels=function(y,B,j,$,G,Ee,we,Me=0){if(!(y&&y.isWebGLRenderTarget)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pe=W.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&we!==void 0&&(Pe=Pe[we]),Pe){_.bindFramebuffer(N.FRAMEBUFFER,Pe);try{const Ne=y.textures[Me],Xe=Ne.format,Ke=Ne.type;if(y.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Me),!T.textureFormatReadable(Xe)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!T.textureTypeReadable(Ke)){Qe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=y.width-$&&j>=0&&j<=y.height-G&&N.readPixels(B,j,$,G,be.convert(Xe),be.convert(Ke),Ee)}finally{const Ne=J!==null?W.get(J).__webglFramebuffer:null;_.bindFramebuffer(N.FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(y,B,j,$,G,Ee,we,Me=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pe=W.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&we!==void 0&&(Pe=Pe[we]),Pe)if(B>=0&&B<=y.width-$&&j>=0&&j<=y.height-G){_.bindFramebuffer(N.FRAMEBUFFER,Pe);const Ne=y.textures[Me],Xe=Ne.format,Ke=Ne.type;if(y.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Me),!T.textureFormatReadable(Xe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!T.textureTypeReadable(Ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ue=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Ue),N.bufferData(N.PIXEL_PACK_BUFFER,Ee.byteLength,N.STREAM_READ),N.readPixels(B,j,$,G,be.convert(Xe),be.convert(Ke),0);const ct=J!==null?W.get(J).__webglFramebuffer:null;_.bindFramebuffer(N.FRAMEBUFFER,ct);const Mt=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Zg(N,Mt,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Ue),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,Ee),N.deleteBuffer(Ue),N.deleteSync(Mt),Ee}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,B=null,j=0){const $=Math.pow(2,-j),G=Math.floor(y.image.width*$),Ee=Math.floor(y.image.height*$),we=B!==null?B.x:0,Me=B!==null?B.y:0;Y.setTexture2D(y,0),N.copyTexSubImage2D(N.TEXTURE_2D,j,0,0,we,Me,G,Ee),_.unbindTexture()},this.copyTextureToTexture=function(y,B,j=null,$=null,G=0,Ee=0){let we,Me,Pe,Ne,Xe,Ke,Ue,ct,Mt;const St=y.isCompressedTexture?y.mipmaps[Ee]:y.image;if(j!==null)we=j.max.x-j.min.x,Me=j.max.y-j.min.y,Pe=j.isBox3?j.max.z-j.min.z:1,Ne=j.min.x,Xe=j.min.y,Ke=j.isBox3?j.min.z:0;else{const Et=Math.pow(2,-G);we=Math.floor(St.width*Et),Me=Math.floor(St.height*Et),y.isDataArrayTexture?Pe=St.depth:y.isData3DTexture?Pe=Math.floor(St.depth*Et):Pe=1,Ne=0,Xe=0,Ke=0}$!==null?(Ue=$.x,ct=$.y,Mt=$.z):(Ue=0,ct=0,Mt=0);const ht=be.convert(B.format),Ut=be.convert(B.type);let Te;B.isData3DTexture?(Y.setTexture3D(B,0),Te=N.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Y.setTexture2DArray(B,0),Te=N.TEXTURE_2D_ARRAY):(Y.setTexture2D(B,0),Te=N.TEXTURE_2D),_.activeTexture(N.TEXTURE0),_.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,B.flipY),_.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),_.pixelStorei(N.UNPACK_ALIGNMENT,B.unpackAlignment);const Jt=_.getParameter(N.UNPACK_ROW_LENGTH),at=_.getParameter(N.UNPACK_IMAGE_HEIGHT),sn=_.getParameter(N.UNPACK_SKIP_PIXELS),yn=_.getParameter(N.UNPACK_SKIP_ROWS),ai=_.getParameter(N.UNPACK_SKIP_IMAGES);_.pixelStorei(N.UNPACK_ROW_LENGTH,St.width),_.pixelStorei(N.UNPACK_IMAGE_HEIGHT,St.height),_.pixelStorei(N.UNPACK_SKIP_PIXELS,Ne),_.pixelStorei(N.UNPACK_SKIP_ROWS,Xe),_.pixelStorei(N.UNPACK_SKIP_IMAGES,Ke);const ji=y.isDataArrayTexture||y.isData3DTexture,pt=B.isDataArrayTexture||B.isData3DTexture;if(y.isDepthTexture){const Et=W.get(y),si=W.get(B),mt=W.get(Et.__renderTarget),ri=W.get(si.__renderTarget);_.bindFramebuffer(N.READ_FRAMEBUFFER,mt.__webglFramebuffer),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,ri.__webglFramebuffer);for(let Yi=0;Yi<Pe;Yi++)ji&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,W.get(y).__webglTexture,G,Ke+Yi),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,W.get(B).__webglTexture,Ee,Mt+Yi)),N.blitFramebuffer(Ne,Xe,we,Me,Ue,ct,we,Me,N.DEPTH_BUFFER_BIT,N.NEAREST);_.bindFramebuffer(N.READ_FRAMEBUFFER,null),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(G!==0||y.isRenderTargetTexture||W.has(y)){const Et=W.get(y),si=W.get(B);_.bindFramebuffer(N.READ_FRAMEBUFFER,V),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,U);for(let mt=0;mt<Pe;mt++)ji?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Et.__webglTexture,G,Ke+mt):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Et.__webglTexture,G),pt?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,si.__webglTexture,Ee,Mt+mt):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,si.__webglTexture,Ee),G!==0?N.blitFramebuffer(Ne,Xe,we,Me,Ue,ct,we,Me,N.COLOR_BUFFER_BIT,N.NEAREST):pt?N.copyTexSubImage3D(Te,Ee,Ue,ct,Mt+mt,Ne,Xe,we,Me):N.copyTexSubImage2D(Te,Ee,Ue,ct,Ne,Xe,we,Me);_.bindFramebuffer(N.READ_FRAMEBUFFER,null),_.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else pt?y.isDataTexture||y.isData3DTexture?N.texSubImage3D(Te,Ee,Ue,ct,Mt,we,Me,Pe,ht,Ut,St.data):B.isCompressedArrayTexture?N.compressedTexSubImage3D(Te,Ee,Ue,ct,Mt,we,Me,Pe,ht,St.data):N.texSubImage3D(Te,Ee,Ue,ct,Mt,we,Me,Pe,ht,Ut,St):y.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,Ee,Ue,ct,we,Me,ht,Ut,St.data):y.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,Ee,Ue,ct,St.width,St.height,ht,St.data):N.texSubImage2D(N.TEXTURE_2D,Ee,Ue,ct,we,Me,ht,Ut,St);_.pixelStorei(N.UNPACK_ROW_LENGTH,Jt),_.pixelStorei(N.UNPACK_IMAGE_HEIGHT,at),_.pixelStorei(N.UNPACK_SKIP_PIXELS,sn),_.pixelStorei(N.UNPACK_SKIP_ROWS,yn),_.pixelStorei(N.UNPACK_SKIP_IMAGES,ai),Ee===0&&B.generateMipmaps&&N.generateMipmap(Te),_.unbindTexture()},this.initRenderTarget=function(y){W.get(y).__webglFramebuffer===void 0&&Y.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Y.setTextureCube(y,0):y.isData3DTexture?Y.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Y.setTexture2DArray(y,0):Y.setTexture2D(y,0),_.unbindTexture()},this.resetState=function(){q=0,z=0,J=null,_.reset(),Ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}}const _u={type:"change"},Ac={type:"start"},pp={type:"end"},ir=new _c,bu=new gi,fS=Math.cos(70*Qg.DEG2RAD),Rt=new F,qt=2*Math.PI,ut={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Io=1e-6;class mS extends v_{constructor(e,t=null){super(e,t),this.state=ut.NONE,this.target=new F,this.cursor=new F,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Aa.ROTATE,MIDDLE:Aa.DOLLY,RIGHT:Aa.PAN},this.touches={ONE:va.ROTATE,TWO:va.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new F,this._lastQuaternion=new Mi,this._lastTargetPosition=new F,this._quat=new Mi().setFromUnitVectors(e.up,new F(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Wd,this._sphericalDelta=new Wd,this._scale=1,this._panOffset=new F,this._rotateStart=new le,this._rotateEnd=new le,this._rotateDelta=new le,this._panStart=new le,this._panEnd=new le,this._panDelta=new le,this._dollyStart=new le,this._dollyEnd=new le,this._dollyDelta=new le,this._dollyDirection=new F,this._mouse=new le,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=vS.bind(this),this._onPointerDown=gS.bind(this),this._onPointerUp=_S.bind(this),this._onContextMenu=AS.bind(this),this._onMouseWheel=xS.bind(this),this._onKeyDown=SS.bind(this),this._onTouchStart=MS.bind(this),this._onTouchMove=ES.bind(this),this._onMouseDown=bS.bind(this),this._onMouseMove=yS.bind(this),this._interceptControlDown=TS.bind(this),this._interceptControlUp=wS.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(_u),this.update(),this.state=ut.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){const t=this.object.position;Rt.copy(t).sub(this.target),Rt.applyQuaternion(this._quat),this._spherical.setFromVector3(Rt),this.autoRotate&&this.state===ut.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,a=this.maxAzimuthAngle;isFinite(i)&&isFinite(a)&&(i<-Math.PI?i+=qt:i>Math.PI&&(i-=qt),a<-Math.PI?a+=qt:a>Math.PI&&(a-=qt),i<=a?this._spherical.theta=Math.max(i,Math.min(a,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+a)/2?Math.max(i,this._spherical.theta):Math.min(a,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=r!=this._spherical.radius}if(Rt.setFromSpherical(this._spherical),Rt.applyQuaternion(this._quatInverse),t.copy(this.target).add(Rt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){const o=Rt.length();r=this._clampDistance(o*this._scale);const l=o-r;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),s=!!l}else if(this.object.isOrthographicCamera){const o=new F(this._mouse.x,this._mouse.y,0);o.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=l!==this.object.zoom;const c=new F(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),r=Rt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(ir.origin.copy(this.object.position),ir.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ir.direction))<fS?this.object.lookAt(this.target):(bu.setFromNormalAndCoplanarPoint(this.object.up,this.target),ir.intersectPlane(bu,this.target))))}else if(this.object.isOrthographicCamera){const r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),s=!0)}return this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>Io||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Io||this._lastTargetPosition.distanceToSquared(this.target)>Io?(this.dispatchEvent(_u),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?qt/60*this.autoRotateSpeed*e:qt/60/60*this.autoRotateSpeed}_getZoomScale(e){const t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Rt.setFromMatrixColumn(t,0),Rt.multiplyScalar(-e),this._panOffset.add(Rt)}_panUp(e,t){this.screenSpacePanning===!0?Rt.setFromMatrixColumn(t,1):(Rt.setFromMatrixColumn(t,0),Rt.crossVectors(this.object.up,Rt)),Rt.multiplyScalar(e),this._panOffset.add(Rt)}_pan(e,t){const i=this.domElement;if(this.object.isPerspectiveCamera){const a=this.object.position;Rt.copy(a).sub(this.target);let s=Rt.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/i.clientHeight,this.object.matrix),this._panUp(2*t*s/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const i=this.domElement.getBoundingClientRect(),a=e-i.left,s=t-i.top,r=i.width,o=i.height;this._mouse.x=a/r*2-1,this._mouse.y=-(s/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(qt*this._rotateDelta.x/t.clientHeight),this._rotateUp(qt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(qt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-qt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(qt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-qt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),a=.5*(e.pageY+t.y);this._rotateStart.set(i,a)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),a=.5*(e.pageY+t.y);this._panStart.set(i,a)}}_handleTouchStartDolly(e){const t=this._getSecondPointerPosition(e),i=e.pageX-t.x,a=e.pageY-t.y,s=Math.sqrt(i*i+a*a);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const i=this._getSecondPointerPosition(e),a=.5*(e.pageX+i.x),s=.5*(e.pageY+i.y);this._rotateEnd.set(a,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(qt*this._rotateDelta.x/t.clientHeight),this._rotateUp(qt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),a=.5*(e.pageY+t.y);this._panEnd.set(i,a)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const t=this._getSecondPointerPosition(e),i=e.pageX-t.x,a=e.pageY-t.y,s=Math.sqrt(i*i+a*a);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const r=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(r,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new le,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){const t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}}function gS(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function vS(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function _S(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(pp),this.state=ut.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:const e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function bS(n){let e;switch(n.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Aa.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=ut.DOLLY;break;case Aa.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=ut.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=ut.ROTATE}break;case Aa.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=ut.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=ut.PAN}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(Ac)}function yS(n){switch(this.state){case ut.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case ut.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case ut.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function xS(n){this.enabled===!1||this.enableZoom===!1||this.state!==ut.NONE||(n.preventDefault(),this.dispatchEvent(Ac),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(pp))}function SS(n){this.enabled!==!1&&this._handleKeyDown(n)}function MS(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case va.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=ut.TOUCH_ROTATE;break;case va.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=ut.TOUCH_PAN;break;default:this.state=ut.NONE}break;case 2:switch(this.touches.TWO){case va.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=ut.TOUCH_DOLLY_PAN;break;case va.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=ut.TOUCH_DOLLY_ROTATE;break;default:this.state=ut.NONE}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(Ac)}function ES(n){switch(this._trackPointer(n),this.state){case ut.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case ut.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case ut.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case ut.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=ut.NONE}}function AS(n){this.enabled!==!1&&n.preventDefault()}function TS(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function wS(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const CS=16751900,RS=16761421;function PS(){try{const n=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(n.getContext("webgl2")||n.getContext("webgl")))}catch{return!1}}function Gn(){return new np({color:8368297,transparent:!0,opacity:.34,depthWrite:!1,side:Tn,roughness:.55,metalness:.04,emissive:950137,emissiveIntensity:.06})}function pi(n){return new np({color:n,roughness:.45,metalness:.08,emissive:0,emissiveIntensity:0})}function LS(){const n=[[.02,0],[.2,.02],[.27,.1],[.28,.22],[.265,.38],[.245,.55],[.26,.72],[.29,.88],[.325,1.02],[.345,1.12],[.33,1.2],[.28,1.26],[.185,1.32],[.12,1.4],[.105,1.5]].map(([t,i])=>new le(t,i)),e=new gt(new Mc(n,40),Gn());return e.scale.set(1,1,.7),e}function DS(){const n=[],e=new Ar(.082,.62,8,18);for(const s of[-1,1]){const r=new gt(new dn(.115,20,16),Gn());r.position.set(s*.3,1.13,0),n.push(r);const o=new gt(e,Gn());o.position.set(s*.36,.86,0),o.rotation.z=s*-.1,n.push(o);const l=new gt(new dn(.075,18,14),Gn());l.scale.set(1,1.25,1),l.position.set(s*.39,.45,0),n.push(l)}const t=new Ar(.115,1,8,18);for(const s of[-1,1]){const r=new gt(new dn(.14,20,16),Gn());r.position.set(s*.11,.04,0),n.push(r);const o=new gt(t,Gn());o.position.set(s*.135,-.62,0),n.push(o);const l=new gt(new dn(.1,16,12),Gn());l.scale.set(1.25,.48,1.9),l.position.set(s*.14,-1.2,.1),n.push(l)}const i=new gt(new ms(.1,.12,.24,20),Gn());i.position.y=1.52,n.push(i);const a=new gt(new dn(.25,32,24),Gn());return a.scale.set(1,.95,.96),a.position.y=1.82,n.push(a),n}function IS(){const n=new _a,e=(d,h)=>(d.userData.key=h,n.add(d),d),t=new dn(.15,24,18),i=new gt(t,pi(14257035));i.position.set(0,1.9,-.03);const a=i.clone();a.position.set(0,1.9,.08),a.scale.set(1,.96,.84),e(i,"cerebro"),e(a,"cerebro");const s=new gt(new ms(.035,.042,.2,14),pi(13213802));s.position.y=1.36,e(s,"pulmones");for(const d of[-1,1]){const h=new gt(new ms(.026,.03,.16,10),pi(13213802));h.position.set(d*.08,1.24,0),h.rotation.z=d*.7,e(h,"pulmones")}for(const d of[-1,1]){const h=new gt(new dn(.17,24,18),pi(14252683));h.scale.set(1,1.3,.72),h.position.set(d*.12,1.05,-.02),e(h,"pulmones")}const r=new Sc(NS(),{depth:.06,bevelEnabled:!0,bevelThickness:.02,bevelSize:.02,bevelSegments:3});r.center();const o=new gt(r,pi(14042448));o.rotation.z=-.35,o.scale.setScalar(.14),o.position.set(.01,1,.16),e(o,"corazon");const l=new gt(new dn(.16,24,18),pi(11561530));l.scale.set(1.15,.5,.75),l.position.set(.13,.72,.03),e(l,"higado");const c=new gt(new dn(.13,24,18),pi(14262363));c.scale.set(.95,1.15,.7),c.position.set(-.12,.66,.02),e(c,"estomago");for(const d of[-1,1]){const h=new gt(new dn(.075,20,16),pi(11557458));h.scale.set(.85,1.3,.75),h.position.set(d*.2,.62,-.07),e(h,"rinones")}return n}function NS(){const n=new Zh;return n.moveTo(0,.32),n.bezierCurveTo(-.72,.32,-.72,.95,0,.95),n.bezierCurveTo(.72,.95,.72,.32,0,.32),n.lineTo(0,-.95),n}function US(n,{onSelect:e,onRotateChange:t,autoRotate:i=!0}={}){if(!n)throw new Error("Host vacío para la escena 3D");let a;try{a=new pS({antialias:!0,alpha:!0})}catch{return null}a.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),a.setSize(n.clientWidth||1,n.clientHeight||1),a.domElement.className="anat-canvas",n.appendChild(a.domElement);const s=new pv,r=new cn(45,1,.1,30),o=new F(1.4,1.1,4.6),l=new F(0,.45,0);r.position.copy(o),s.add(new h_(16777215,.9));const c=new $d(16777215,1.6);c.position.set(3,5,4),s.add(c);const d=new $d(12577279,.8);d.position.set(-4,2,-4),s.add(d);const h=new mS(r,a.domElement);h.target.copy(l),h.enableDamping=!0,h.dampingFactor=.08,h.minDistance=2.6,h.maxDistance=12,h.minPolarAngle=.3,h.maxPolarAngle=1.5,h.autoRotateSpeed=.7;let u=!1;function p(I){u=!!I,h.autoRotate=u,typeof t=="function"&&t(u)}p(i);const v=new _a;v.add(LS()),DS().forEach(I=>v.add(I)),s.add(v);const S=IS();s.add(S);const g=new m_,f=new le;let C=null,R=null;const b=S.children;function M(I,V){const U=a.domElement.getBoundingClientRect();return f.x=(I-U.left)/U.width*2-1,f.y=-((V-U.top)/U.height)*2+1,g.setFromCamera(f,r),g.intersectObjects(b,!1)}function A(I,V,U){if(!I.material)return;const q=Array.isArray(I.material)?I.material[0]:I.material;q.emissive.setHex(V),q.emissiveIntensity=U}function w(){R&&(A(R,0,0),R=null)}function m(I){R=I,A(I,RS,.32)}a.domElement.addEventListener("pointermove",I=>{const V=M(I.clientX,I.clientY),U=V.length?V[0].object:null,q=U&&U.userData.key;a.domElement.style.cursor=q?"pointer":"grab",U!==R&&(w(),q&&q!==C&&m(U))}),a.domElement.addEventListener("pointerleave",()=>{w(),a.domElement.style.cursor="grab"}),a.domElement.addEventListener("click",I=>{const V=M(I.clientX,I.clientY),U=V.length?V[0].object:null;!U||!U.userData.key||(x(U.userData.key),typeof e=="function"&&e(U.userData.key))}),h.addEventListener("start",()=>{u&&p(!1),a.domElement.style.cursor="grabbing"}),h.addEventListener("end",()=>{a.domElement.style.cursor="grab"});function x(I){w(),C=I;for(const V of S.children){const U=V.userData.key===I;A(V,U?CS:0,U?.4:0)}}const P=new g_;a.setAnimationLoop(()=>{const I=P.getElapsedTime();v.rotation.y=Math.sin(I*.5)*.05,h.update(),a.render(s,r)});const E=()=>{const I=n.clientWidth||1,V=n.clientHeight||1;a.setSize(I,V),r.aspect=I/V,r.updateProjectionMatrix()},D=new ResizeObserver(E);return D.observe(n),{dispose(){D.disconnect(),a.setAnimationLoop(null),h.dispose(),s.traverse(I=>{I.geometry&&I.geometry.dispose(),I.material&&(Array.isArray(I.material)?I.material:[I.material]).forEach(V=>V.dispose())}),a.domElement.remove(),a.dispose()},setAutoRotate(I){p(I)},resetView(){p(!1),h.target.copy(l),r.position.copy(o),h.update()},select:x}}const un={cerebro:{nombre:"Cerebro",sistema:"Sistema nervioso",icono:"🧠",resumen:"Dirige la función motora, sensitiva y cognitiva. Su valoración se centra en el nivel de conciencia, la respuesta pupilar y los signos de focalización.",cuidados:["Valorar el nivel de conciencia, las pupilas y cualquier signo de focalización.","Aplicar medidas de seguridad: barandas altas, cama baja y control del riesgo de caída.","Orientar en tiempo, espacio y persona; evitar la contención innecesaria."],estructuras:[{nombre:"Médula espinal",sistema:"Sistema nervioso",info:"Conduce los impulsos entre el encéfalo y el resto del cuerpo. Una lesión medular produce pérdida de fuerza y de sensibilidad por debajo del nivel afectado."},{nombre:"Cerebelo",sistema:"Sistema nervioso",info:"Coordina el equilibrio, la postura y la precisión del movimiento. Su alteración se manifiesta como ataxia y marcha inestable."}]},pulmones:{nombre:"Pulmones",sistema:"Sistema respiratorio",icono:"🫁",resumen:"Realizan el intercambio gaseoso (O₂/CO₂). La valoración se apoya en la frecuencia respiratoria, la saturación, la auscultación y el trabajo respiratorio.",cuidados:["Vigilar FR, SpO₂, uso de músculos accesorios y coloración de la piel.","Auscultar ambos campos pulmonares antes y después de la fisioterapia.","Favorecer la expansión torácica: posición semi-Fowler y ejercicios respiratorios."],estructuras:[{nombre:"Tráquea",sistema:"Sistema respiratorio",info:"Vía aérea principal. Su obstrucción es una emergencia: valorar estridor, tiraje y capacidad de hablar."},{nombre:"Alvéolos",sistema:"Sistema respiratorio",info:"Lugar donde ocurre el intercambio de gases. En la neumonía se llenan de exudado y la difusión cae."}]},corazon:{nombre:"Corazón",sistema:"Sistema cardiovascular",icono:"❤️",resumen:"Bomba central del circuito: impulsa la sangre a la circulación pulmonar y sistémica. Se valora con pulso, presión arterial, ruidos cardíacos y perfusión periférica.",cuidados:["Controlar PA, FC y pulso; anotar los cambios con el cambio de posición.","Vigilar signos de bajo gasto: piel fría, oliguria y confusión.","Educar en adherencia, dieta baja en sodio y control de peso diario."],estructuras:[{nombre:"Aorta",sistema:"Sistema cardiovascular",info:"Distribuye la sangre oxigenada al organismo. Su presión es la que se mide como presión arterial sistólica."},{nombre:"Arterias coronarias",sistema:"Sistema cardiovascular",info:"Riegan el propio músculo cardíaco. Su oclusión produce el infarto agudo de miocardio."}]},higado:{nombre:"Hígado",sistema:"Sistema digestivo / hepatobiliar",icono:"🟤",resumen:"Metaboliza nutrientes y fármacos, detoxifica y sintetiza proteínas y factores de coagulación. Su fallo altera la coagulación y el nivel de conciencia.",cuidados:["Vigilar ictericia, color de orina y heces, y el estado de la piel (prurito).","Controlar pruebas de coagulación y signos de sangrado en encías o heces.","Evitar hepatotóxicos (alcohol, paracetamol en exceso) y ajustar dosis."],estructuras:[{nombre:"Vesícula biliar",sistema:"Sistema digestivo",info:"Almacena y concentra la bilis para digerir las grasas. Su inflamación produce dolor en hipocondrio derecho tras las comidas."},{nombre:"Vena porta",sistema:"Sistema cardiovascular",info:"Lleva sangre del intestino al hígado. En la cirrosis la presión aumenta y aparece ascitis y varices esofágicas."}]},estomago:{nombre:"Estómago",sistema:"Sistema digestivo",icono:"🟠",resumen:"Realiza la digestión química y mecánica y actúa como primera barrera frente a fármacos irritantes. Se valora la tolerancia oral, el dolor y las características del vómito.",cuidados:["Valorar tolerancia oral, náuseas, vómitos y su aspecto.","Fraccionar las comidas y evitar AINE, alcohol y tabaco.","Vigilar signos de sangrado digestivo: melena y hematemesis."],estructuras:[{nombre:"Páncreas",sistema:"Digestivo + endocrino",info:"Produce enzimas digestivas e insulina. Su afectación explica la diabetes tipo 2 y la pancreatitis aguda."},{nombre:"Intestino delgado",sistema:"Sistema digestivo",info:"Absorbe la mayor parte de los nutrientes. Su alteración produce diarrea, distensión y déficit nutricional."}]},rinones:{nombre:"Riñones",sistema:"Sistema urinario",icono:"🫘",resumen:"Filtran la sangre y regulan líquidos, electrolitos y el equilibrio ácido-base. Cuando fallan hay que ajustar las dosis de los fármacos.",cuidados:["Balance hídrico estricto y peso diario en la misma báscula.","Vigilar diuresis, creatinina, electrolitos y potasio.","Ajustar los fármacos al eGFR y evitar nefrotóxicos."],estructuras:[{nombre:"Uréteres",sistema:"Sistema urinario",info:"Transportan la orina del riñón a la vejiga. Un cálculo impactado produce cólico renal intenso."},{nombre:"Vejiga",sistema:"Sistema urinario",info:"Almacena la orina hasta la micción. Su retención se detecta con globo vesical y dolor suprapúbico."}]}},Tr=["cerebro","pulmones","corazon","higado","estomago","rinones"],ga=[{id:"iam",organo:"corazon",nombre:"Infarto agudo de miocardio",resumen:"Oclusión de una arteria coronaria con necrosis del músculo cardíaco. El tiempo de reperfusión define el pronóstico.",cuidados:["ECG en los primeros 10 minutos y vía venosa permeable.","Monitorizar ritmo, dolor y tiempos puerta-balón."],prioridad:!0},{id:"hta",organo:"corazon",nombre:"Hipertensión arterial",resumen:"Presión arterial mantenida en 140/90 mmHg o más. Suele ser asintomática y el daño aparece en los órganos diana.",cuidados:["Educar en dieta baja en sodio, peso y actividad física.","Verificar la técnica de medición y la adherencia."]},{id:"ic",organo:"corazon",nombre:"Insuficiencia cardíaca",resumen:"El corazón no bombea lo suficiente para la demanda del organismo, con congestión pulmonar o sistémica.",cuidados:["Balance hídrico estricto y peso diario.","Posición semi-Fowler y vigilancia de disnea y edemas."]},{id:"epoc",organo:"pulmones",nombre:"EPOC",resumen:"Obstrucción crónica y poco reversible del flujo aéreo, casi siempre ligada al consumo de tabaco.",cuidados:["Enseñar la técnica inhalatoria y el uso del espaciador.","Oxigenoterapia controlada (1-2 L/min) y vacunación."]},{id:"asma",organo:"pulmones",nombre:"Asma bronquial",resumen:"Inflamación reversible de la vía aérea con broncoconstricción episódica y sibilancias.",cuidados:["Reforzar el plan de acción escrito y el inhalador de rescate.","Identificar y evitar desencadenantes: polvo, humo, frío."]},{id:"neumonia",organo:"pulmones",nombre:"Neumonía",resumen:"Infección del parénquima pulmonar con fiebre, tos y consolidación en la radiografía.",cuidados:["Vigilar FR, SpO₂ y temperatura; fomentar la hidratación.","Fisioterapia respiratoria y antibiótico a la hora indicada."]},{id:"acv",organo:"cerebro",nombre:"Accidente cerebrovascular",resumen:"Interrupción del flujo sanguíneo cerebral. Cada minuto sin tratamiento destruye tejido nervioso.",cuidados:["Registrar la hora exacta de inicio de los síntomas.","No dar nada por boca hasta valorar la deglución."],prioridad:!0},{id:"epilepsia",organo:"cerebro",nombre:"Crisis epiléptica",resumen:"Descarga neuronal anormal y sincrónica que produce convulsión, pérdida de conciencia o ausencias.",cuidados:["Proteger la cabeza y no introducir nada en la boca.","Registrar duración, tipo de movimiento y estado posterior."]},{id:"cirrosis",organo:"higado",nombre:"Cirrosis hepática",resumen:"Fibrosis progresiva del hígado con pérdida de función, hipertensión portal y riesgo de sangrado.",cuidados:["Vigilar ictericia, ascitis y signos de sangrado digestivo.","Controlar coagulación y nivel de conciencia (encefalopatía)."]},{id:"colelitiasis",organo:"higado",nombre:"Colelitiasis y colecistitis",resumen:"Cálculos en la vesícula que pueden inflamarla y obstruir la vía biliar.",cuidados:["Valorar dolor en hipocondrio derecho y signo de Murphy.","Dieta baja en grasas y vigilancia de ictericia o fiebre."]},{id:"gastritis",organo:"estomago",nombre:"Gastritis y úlcera péptica",resumen:"Inflamación o lesión de la mucosa gástrica, a menudo por Helicobacter pylori o por AINE.",cuidados:["Comidas fraccionadas y evitar AINE, alcohol y tabaco.","Vigilar melena, hematemesis y dolor epigástrico."]},{id:"dm2",organo:"estomago",nombre:"Diabetes mellitus tipo 2",resumen:"Resistencia a la insulina con hiperglucemia sostenida; el páncreas pierde la capacidad de compensar.",cuidados:["Glucemia capilar y educación sobre la hipoglucemia.","Revisión diaria de los pies y cuidado de la piel."]},{id:"erc",organo:"rinones",nombre:"Insuficiencia renal crónica",resumen:"Pérdida progresiva del filtrado glomerular con retención de toxinas y alteración de electrolitos.",cuidados:["Balance hídrico, peso diario y control de la diuresis.","Ajustar fármacos al eGFR y vigilar potasio y creatinina."]},{id:"itu",organo:"rinones",nombre:"Infección urinaria",resumen:"Infección de la vía urinaria, desde la cistitis hasta la pielonefritis con fiebre y dolor lumbar.",cuidados:["Fomentar la ingesta de líquidos y la micción frecuente.","Vigilar fiebre, dolor lumbar y aspecto de la orina."]}];function FS(){return Tr.map(n=>`
      <button type="button" class="anat-chip" data-org-chip="${n}" aria-pressed="false">
        <span aria-hidden="true">${un[n].icono}</span>
        ${L(un[n].nombre)}
      </button>`).join("")}function OS(){return`
    <div class="anat-fallback">
      <p class="anat-fallback__title">Este dispositivo no puede mostrar el modelo 3D</p>
      <div class="anat-fallback__grid">
        ${Tr.map(n=>`
          <button type="button" class="anat-fallback__btn" data-org-chip="${n}" aria-pressed="false">
            <span class="anat-fallback__icon" aria-hidden="true">${un[n].icono}</span>
            <strong>${L(un[n].nombre)}</strong>
            <small>${L(un[n].sistema)}</small>
          </button>`).join("")}
      </div>
    </div>`}function kS(n){const e=un[n],t=ga.filter(i=>i.organo===n);return`
    <span class="anat-badge">${L(e.sistema)}</span>
    <h2 class="anat-panel__title">${L(e.nombre)}</h2>
    <p class="anat-panel__lead">${L(e.resumen)}</p>

    <h3 class="anat-panel__h3">Cuidados de enfermería</h3>
    <ul class="anat-cuidados">
      ${e.cuidados.map(i=>`<li>${L(i)}</li>`).join("")}
    </ul>

    <h3 class="anat-panel__h3">Estructuras relacionadas</h3>
    <div class="anat-structs">
      ${e.estructuras.map(i=>`
        <details class="anat-struct">
          <summary>
            <span class="anat-struct__name">${L(i.nombre)}</span>
            <span class="anat-struct__sys">${L(i.sistema)}</span>
          </summary>
          <p>${L(i.info)}</p>
        </details>`).join("")}
    </div>

    <h3 class="anat-panel__h3">Patologías frecuentes</h3>
    <div class="anat-links">
      ${t.map(i=>`
        <button type="button" class="anat-link" data-goto-pat="${i.id}">
          <span>${L(i.nombre)}</span>
          <span aria-hidden="true">→</span>
        </button>`).join("")}
    </div>
  `}function BS(n){const e=un[n.organo];return`
    <article class="anat-patho" data-pat="${n.id}">
      <div class="anat-patho__top">
        <span class="anat-patho__org"><span aria-hidden="true">${e.icono}</span>${L(e.nombre)}</span>
        ${n.prioridad?'<span class="anat-patho__flag">Alta vigilancia</span>':""}
      </div>
      <h3>${L(n.nombre)}</h3>
      <p>${L(n.resumen)}</p>
      <ul class="anat-patho__list">
        ${n.cuidados.map(t=>`<li>${L(t)}</li>`).join("")}
      </ul>
      <button type="button" class="anat-patho__cta" data-ver-organo="${n.organo}">
        Ver ${L(e.nombre)} en 3D <span aria-hidden="true">→</span>
      </button>
    </article>`}function zS(n){const e=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Anatomía</span>
      <h1>El cuerpo humano, órgano por órgano</h1>
      <p>Gira el modelo, elige un órgano y revisa su función, los cuidados de enfermería y las patologías más frecuentes.</p>
    </div>

    <div class="anat-hero" data-anat-hero>
      <section class="anat-stage" aria-labelledby="anat-stage-title">
        <div class="anat-stage__head">
          <div>
            <h2 class="anat-stage__title" id="anat-stage-title">Modelo 3D</h2>
            <p class="anat-stage__sub" id="anat-stage-hint">Arrastra para rotar · rueda o pinza para acercar</p>
          </div>
          <div class="anat-stage__tools">
            <button type="button" class="anat-tool" data-3d-rotate aria-pressed="false">Girar</button>
            <button type="button" class="anat-tool" data-3d-reset>Centrar</button>
          </div>
        </div>

        <div
          class="anat-stage__canvas"
          id="anatomia-3d-host"
          aria-label="Modelo anatómico 3D del cuerpo humano"
          aria-describedby="anat-stage-hint"
        ></div>

        <div class="anat-chips" role="group" aria-label="Seleccionar órgano">
          ${FS()}
        </div>
      </section>

      <aside class="anat-panel" aria-labelledby="anat-panel-title">
        <h2 class="sr-only" id="anat-panel-title">Ficha del órgano seleccionado</h2>
        <div data-anat-ficha></div>
      </aside>
    </div>

    <p class="sr-only" role="status" data-anat-status></p>

    <section class="anat-pathos" aria-labelledby="anat-pathos-title">
      <div class="anat-pathos__head">
        <div>
          <h2 class="h2-inline" id="anat-pathos-title">Patologías frecuentes</h2>
          <p class="anat-pathos__sub" data-pathos-resumen></p>
        </div>
        <div class="anat-filters" role="group" aria-label="Filtrar patologías por órgano" data-pathos-filtros></div>
      </div>
      <div class="anat-pathos__grid" data-pathos-grid></div>
    </section>
  `;const t=n.querySelector("#anatomia-3d-host"),i=n.querySelector("[data-anat-hero]"),a=n.querySelector(".anat-panel"),s=n.querySelector("[data-anat-ficha]"),r=n.querySelector("[data-anat-status]"),o=n.querySelector("[data-pathos-filtros]"),l=n.querySelector("[data-pathos-grid]"),c=n.querySelector("[data-pathos-resumen]"),d=n.querySelector(".anat-pathos"),h=n.querySelector("[data-3d-rotate]"),u=n.querySelector("[data-3d-reset]");let p=null,v=null,S=null,g=null;const f=()=>e?"auto":"smooth";function C(E,D="start"){E&&typeof E.scrollIntoView=="function"&&E.scrollIntoView({behavior:f(),block:D})}function R(E){n.querySelectorAll("[data-org-chip]").forEach(D=>{D.setAttribute("aria-pressed",String(D.dataset.orgChip===E))})}function b(E,{desdeUsuario:D=!1}={}){const I=un[E];I&&(v=E,s.innerHTML=kS(E),R(E),r&&(r.textContent=`Órgano seleccionado: ${I.nombre}. ${I.sistema}.`),p&&p.select(E),D&&(m(E),M()))}function M(){!window.matchMedia||!window.matchMedia("(max-width: 980px)").matches||C(a,"nearest")}function A(){const E=[{key:null,label:"Todas",icono:"✦"}].concat(Tr.map(D=>({key:D,label:un[D].nombre,icono:un[D].icono})));o.innerHTML=E.map(D=>`
      <button type="button" class="anat-filter" data-filtro="${D.key||""}" aria-pressed="${(S||"")===(D.key||"")}">
        <span aria-hidden="true">${D.icono}</span>${L(D.label)}
      </button>`).join("")}function w(){const E=S?ga.filter(D=>D.organo===S):ga;c.textContent=S?`${E.length} de ${ga.length} patologías · ${un[S].nombre}`:`${ga.length} patologías sobre ${Tr.length} órganos`,l.innerHTML=E.map(BS).join("")}function m(E){S=E&&un[E]?E:null,A(),w()}function x(E){const D=l.querySelector(`[data-pat="${E}"]`);if(!D)return;C(D,"center"),D.classList.remove("is-flash"),D.offsetWidth,D.classList.add("is-flash"),g&&window.clearTimeout(g),g=window.setTimeout(()=>D.classList.remove("is-flash"),1800);const I=D.querySelector("[data-ver-organo]");I&&I.focus({preventScroll:!0})}n.addEventListener("click",E=>{const D=E.target,I=D.closest("[data-filtro]");if(I){m(I.dataset.filtro||null);return}const V=D.closest("[data-org-chip]");if(V){b(V.dataset.orgChip,{desdeUsuario:!0});return}const U=D.closest("[data-ver-organo]");if(U){const z=U.dataset.verOrgano;b(z,{desdeUsuario:!0}),C(i,"start");return}const q=D.closest("[data-goto-pat]");if(q){const z=ga.find(J=>J.id===q.dataset.gotoPat);if(!z)return;v!==z.organo&&b(z.organo),m(z.organo),C(d,"start"),x(z.id)}});function P(E){h&&h.setAttribute("aria-pressed",String(!!E))}if(PS()&&(p=US(t,{onSelect:E=>b(E,{desdeUsuario:!0}),onRotateChange:P,autoRotate:!e})),p)P(!e),h.addEventListener("click",()=>{const E=h.getAttribute("aria-pressed")==="true";p.setAutoRotate(!E)}),u.addEventListener("click",()=>p.resetView());else{t&&(t.classList.add("anat-stage__canvas--fallback"),t.innerHTML=OS());const E=n.querySelector("#anat-stage-hint");E&&(E.textContent="Elige un órgano de la lista para leer su ficha y sus patologías."),h.hidden=!0,u.hidden=!0}return A(),w(),b("pulmones"),function(){g&&window.clearTimeout(g),g=null,p&&p.dispose(),p=null}}const HS=Object.freeze(Object.defineProperty({__proto__:null,render:zS},Symbol.toStringTag,{value:"Module"}));function VS(n){return n<18.5?{label:"Bajo peso",color:"is-warn",desc:"IMC inferior a 18.5 kg/m²."}:n<25?{label:"Rango habitual",color:"is-ok",desc:"IMC entre 18.5 y 24.9 kg/m²."}:n<30?{label:"Sobrepeso",color:"is-warn",desc:"IMC entre 25.0 y 29.9 kg/m²."}:n<35?{label:"Obesidad clase I",color:"is-crit",desc:"IMC entre 30.0 y 34.9 kg/m²."}:n<40?{label:"Obesidad clase II",color:"is-crit",desc:"IMC entre 35.0 y 39.9 kg/m²."}:{label:"Obesidad clase III",color:"is-crit",desc:"IMC igual o superior a 40 kg/m²."}}function pa(n){const e=Number(n);return n===""||!Number.isFinite(e)?null:e}function $S(n){n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Calculadora Médica</span>
      <h1>Calculadoras</h1>
      <p>Herramientas de apoyo académico. Verifica los cálculos y las indicaciones con la fuente clínica correspondiente.</p>
    </div>

    <div class="calc-layout">
      <section class="stu-panel">
        <h2 class="h2-inline">Cálculo de dosis</h2>
        <p class="muted">Calcula el volumen a administrar a partir de una dosis prescrita y la concentración disponible.</p>
        <p class="calc-formula">Volumen (mL) = dosis prescrita × volumen de presentación ÷ concentración</p>

        <div class="field-row">
          <div class="field"><label for="calc-dosis">Dosis prescrita (mg)</label><input id="calc-dosis" type="number" min="0" step="any" inputmode="decimal" placeholder="Ej. 500" /></div>
          <div class="field"><label for="calc-conc">Concentración (mg)</label><input id="calc-conc" type="number" min="0" step="any" inputmode="decimal" placeholder="Ej. 250" /></div>
          <div class="field"><label for="calc-vol">Vol. presentación (mL)</label><input id="calc-vol" type="number" min="0" step="any" inputmode="decimal" placeholder="Ej. 5" /></div>
        </div>
        <div class="lib-form__actions">
          <button type="button" class="btn btn--primary" id="calc-dosis-btn">Calcular volumen</button>
          <button type="button" class="btn btn--ghost" data-clear-dosis>Limpiar</button>
        </div>
        <div data-result-dosis aria-live="polite"></div>
        <p class="clinical-disclaimer">Comprueba siempre unidades, vía, dilución, compatibilidad, dosis máxima y prescripción. Este cálculo no valida que la dosis sea apropiada.</p>
      </section>

      <section class="stu-panel">
        <h2 class="h2-inline">Índice de masa corporal (IMC)</h2>
        <p class="muted">IMC = peso (kg) ÷ talla² (m). La interpretación depende de la edad y, en menores, del sexo y la curva de referencia.</p>
        <div class="field-row">
          <div class="field"><label for="calc-peso">Peso (kg)</label><input id="calc-peso" type="number" min="0.1" step="0.1" inputmode="decimal" placeholder="Ej. 68" /></div>
          <div class="field"><label for="calc-talla">Talla (cm)</label><input id="calc-talla" type="number" min="1" step="0.1" inputmode="decimal" placeholder="Ej. 165" /></div>
        </div>
        <div class="field-row">
          <div class="field"><label for="calc-edad">Edad (años)</label><input id="calc-edad" type="number" min="0" max="120" step="0.1" inputmode="decimal" placeholder="Ej. 24" /></div>
          <div class="field"><label for="calc-sexo">Sexo para la curva pediátrica</label><select id="calc-sexo"><option value="">No especificado</option><option value="female">Femenino</option><option value="male">Masculino</option></select></div>
        </div>
        <div class="lib-form__actions">
          <button type="button" class="btn btn--primary" id="calc-imc-btn">Calcular IMC</button>
          <button type="button" class="btn btn--ghost" data-clear-imc>Limpiar</button>
        </div>
        <div data-result-imc aria-live="polite"></div>
        <div class="imc-rangos" data-imc-reference>
          <span><strong>Adultos</strong> 18.5–24.9 kg/m²: rango de referencia habitual.</span>
          <span><strong>Menores</strong> IMC para la edad y sexo; no usar los cortes de adulto.</span>
        </div>
        <div class="clinical-links">
          <a href="https://www.who.int/tools/child-growth-standards/standards/body-mass-index-for-age-bmi-for-age" target="_blank" rel="noopener">OMS · IMC para la edad, 0–5 años ↗</a>
          <a href="https://www.who.int/tools/growth-reference-data-for-5to19-years/indicators/bmi-for-age" target="_blank" rel="noopener">OMS · IMC para la edad, 5–19 años ↗</a>
        </div>
        <p class="clinical-disclaimer">En menores de 2 años se prioriza la evaluación antropométrica apropiada para la edad (por ejemplo, peso para longitud). Esta calculadora no calcula puntajes Z ni percentiles; consulta la curva OMS para el sexo y la edad exactos.</p>
      </section>
    </div>
  `,n.querySelector("#calc-dosis-btn").addEventListener("click",()=>{const e=pa(n.querySelector("#calc-dosis").value),t=pa(n.querySelector("#calc-conc").value),i=pa(n.querySelector("#calc-vol").value),a=n.querySelector("[data-result-dosis]");if(e===null||t===null||i===null||e<=0||t<=0||i<=0){a.innerHTML='<div class="calc-result calc-result--error">Ingresa valores mayores que cero en los tres campos.</div>';return}const s=e*i/t;a.innerHTML=`<div class="calc-result"><span class="calc-result__label">Volumen calculado</span><strong>${s.toFixed(2)} mL</strong><small>Resultado matemático: (${e} × ${i}) ÷ ${t}.</small></div>`}),n.querySelector("[data-clear-dosis]").addEventListener("click",()=>{["#calc-dosis","#calc-conc","#calc-vol"].forEach(e=>{n.querySelector(e).value=""}),n.querySelector("[data-result-dosis]").innerHTML=""}),n.querySelector("#calc-imc-btn").addEventListener("click",()=>{const e=pa(n.querySelector("#calc-peso").value),t=pa(n.querySelector("#calc-talla").value),i=pa(n.querySelector("#calc-edad").value),a=n.querySelector("#calc-sexo").value,s=n.querySelector("[data-result-imc]");if(e===null||t===null||e<=0||t<=0||i===null||i<0){s.innerHTML='<div class="calc-result calc-result--error">Ingresa peso, talla y edad válidos.</div>';return}const r=e/(t/100)**2;let o;if(i<2)o="Para menores de 2 años no interpretes el IMC con los rangos adultos. Utiliza los indicadores antropométricos recomendados para esta edad y la curva correspondiente.";else if(i<20)a?i<5?o="Etapa: 2 a 4 años. Contrasta este resultado con la curva OMS de IMC para la edad (0–5 años), según sexo. No se aplican los rangos adultos.":o="Etapa: niño/adolescente. OMS 5–19 años: delgadez < −2 DE; delgadez severa < −3 DE; sobrepeso > +1 DE; obesidad > +2 DE. El puntaje Z debe obtenerse con edad y sexo exactos.":o="Selecciona el sexo utilizado por la curva de referencia y consulta el gráfico OMS de IMC para la edad.";else{const l=VS(r);o=`${l.label}: ${l.desc}`}s.innerHTML=`<div class="calc-result"><span class="calc-result__label">IMC calculado · ${L(i<20?"Evaluación por edad":"Adulto")}</span><strong>${r.toFixed(1)} kg/m²</strong><small>${L(o)}</small></div>`}),n.querySelector("[data-clear-imc]").addEventListener("click",()=>{["#calc-peso","#calc-talla","#calc-edad"].forEach(e=>{n.querySelector(e).value=""}),n.querySelector("#calc-sexo").value="",n.querySelector("[data-result-imc]").innerHTML=""})}function ei(n=new Date){const e=n.getFullYear(),t=String(n.getMonth()+1).padStart(2,"0"),i=String(n.getDate()).padStart(2,"0");return`${e}-${t}-${i}`}function yu(n=new Date){const e=t=>String(t).padStart(2,"0");return`${ei(n)}T${e(n.getHours())}:${e(n.getMinutes())}`}function Zt(n,e,t=""){return`<div class="view-head"><span class="eyebrow">${L(n)}</span><h1>${L(e)}</h1>${t?`<p>${L(t)}</p>`:""}</div>`}function Kt(n="Herramienta de apoyo. Verifica la información con la normativa vigente, el protocolo institucional y el criterio del profesional responsable."){return`<div class="clinical-disclaimer" role="note"><strong>Importante</strong><span>${L(n)}</span></div>`}function zr(n){return jt().filter(e=>!n||e.tipo===n)}function Hr(n){return Ba({fecha:ei(),...n})}function GS(n,e){Xi(n),se("Registro eliminado de este dispositivo.","info"),typeof e=="function"&&e()}function qS(n,e="Todavía no hay registros."){return n.length?`<div class="clinical-record-list">${n.map(t=>{var i;return`
    <article class="clinical-record"><div><strong>${L(t.titulo||t.tipo||"Registro")}</strong><small>${L(t.fecha||new Date(t.creado||Date.now()).toLocaleDateString("es-PE"))}</small></div>
    <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-delete-record="${L(t.id)}">Eliminar</button>
    ${(i=t.datos)!=null&&i.resumen?`<p>${L(t.datos.resumen)}</p>`:""}
  </article>`}).join("")}</div>`:`<div class="lib-empty"><p>${L(e)}</p></div>`}function Tc(n,e){n.querySelectorAll("[data-delete-record]").forEach(t=>t.addEventListener("click",()=>{GS(t.dataset.deleteRecord,e)}))}function ya(n){return La().filter(e=>e.type===n)}function No(n,e=t=>`${t.code||""} ${t.title}`.trim()){return n.map(t=>`<option value="${L(t.id)}">${L(e(t))}</option>`).join("")}const xu=[{id:"agua",name:"Agua diaria",desc:"Estimación configurable por peso y factor indicado por el protocolo.",html:'<div class="field-row"><div class="field"><label for="agua-peso">Peso (kg)</label><input id="agua-peso" type="number" min="0.1" step="0.1"></div><div class="field"><label for="agua-factor">Factor validado (mL/kg/día)</label><input id="agua-factor" type="number" min="0.1" step="0.1" placeholder="Ingresa el factor indicado"></div></div>',calc:()=>{const n=Number(Ct("agua-peso")),e=Number(Ct("agua-factor"));return n>0&&e>0?`${on(n*e)} mL/día`:"Ingresa peso y factor mayores que cero."}},{id:"glucosa",name:"Conversión de glucosa",desc:"Conversión de mg/dL a mmol/L y viceversa.",html:'<div class="field-row"><div class="field"><label for="glu-valor">Valor</label><input id="glu-valor" type="number" min="0" step="0.1"></div><div class="field"><label for="glu-tipo">Unidad de origen</label><select id="glu-tipo"><option value="mg">mg/dL</option><option value="mmol">mmol/L</option></select></div></div>',calc:()=>{const n=Number(Ct("glu-valor"));return n>=0?Ct("glu-tipo")==="mg"?`${on(n/18,2)} mmol/L`:`${on(n*18,1)} mg/dL`:"Ingresa un valor válido."}},{id:"presion",name:"Presión arterial media",desc:"Cálculo orientativo a partir de PA sistólica y diastólica.",html:'<div class="field-row"><div class="field"><label for="pa-s">Sistólica (mmHg)</label><input id="pa-s" type="number" min="1"></div><div class="field"><label for="pa-d">Diastólica (mmHg)</label><input id="pa-d" type="number" min="1"></div></div>',calc:()=>{const n=Number(Ct("pa-s")),e=Number(Ct("pa-d"));return n>e&&e>0?`PAM ≈ ${on((n+2*e)/3,1)} mmHg · presión de pulso ${on(n-e,1)} mmHg`:"Revisa que la sistólica sea mayor que la diastólica."}},{id:"colesterol",name:"Estimación LDL (Friedewald)",desc:"Solo mg/dL y triglicéridos menores de 400 mg/dL.",html:'<div class="field-row"><div class="field"><label for="col-tc">Colesterol total (mg/dL)</label><input id="col-tc" type="number" min="0"></div><div class="field"><label for="col-hdl">HDL (mg/dL)</label><input id="col-hdl" type="number" min="0"></div><div class="field"><label for="col-tg">Triglicéridos (mg/dL)</label><input id="col-tg" type="number" min="0"></div></div>',calc:()=>{const n=Number(Ct("col-tc")),e=Number(Ct("col-hdl")),t=Number(Ct("col-tg"));return n>0&&e>=0&&t>=0&&n>e&&t<400?`LDL estimado ≈ ${on(n-e-t/5,1)} mg/dL`:"Revisa los valores; la fórmula no se aplica con triglicéridos ≥400 mg/dL."}},{id:"imc",name:"Índice de masa corporal",desc:"El valor se calcula en todas las edades, pero la interpretación requiere curvas por edad y sexo.",html:'<div class="field-row"><div class="field"><label for="imc-p">Peso (kg)</label><input id="imc-p" type="number" min="0.1" step="0.1"></div><div class="field"><label for="imc-t">Talla (cm)</label><input id="imc-t" type="number" min="1" step="0.1"></div><div class="field"><label for="imc-edad">Edad (años)</label><input id="imc-edad" type="number" min="0" max="120" step="0.1"></div><div class="field"><label for="imc-sexo">Sexo para curva pediátrica</label><select id="imc-sexo"><option value="">No especificado</option><option value="f">Femenino</option><option value="m">Masculino</option></select></div></div>',calc:()=>{const n=Number(Ct("imc-p")),e=Number(Ct("imc-t"))/100,t=Number(Ct("imc-edad"));if(!(n>0&&e>0&&t>=0))return"Completa peso, talla y edad.";const i=n/(e*e);return t>=20?`IMC ${on(i,1)} kg/m². Adulto: interpreta con criterios aplicables y contexto clínico.`:`IMC ${on(i,1)} kg/m². Menor de 20 años: no aplicar categorías de adulto; requiere percentil o puntuación Z de IMC/edad por sexo.`}},{id:"goteo",name:"Goteo intravenoso",desc:"Gotas por minuto, tiempo de infusión o volumen administrado. Indica el factor de goteo del equipo.",html:'<div class="field"><label for="got-modo">Modalidad</label><select id="got-modo"><option value="gpm">Gotas por minuto</option><option value="tiempo">Tiempo de infusión</option><option value="volumen">Volumen administrado</option></select></div><div class="field-row"><div class="field"><label for="got-vol">Volumen (mL)</label><input id="got-vol" type="number" min="0.1"></div><div class="field"><label for="got-horas">Tiempo (horas)</label><input id="got-horas" type="number" min="0.01" step="0.01"></div><div class="field"><label for="got-vel">Velocidad (mL/h)</label><input id="got-vel" type="number" min="0.1"></div><div class="field"><label for="got-factor">Factor (gotas/mL)</label><input id="got-factor" type="number" min="0.1" value="20"></div></div>',calc:()=>{const n=Ct("got-modo"),e=Number(Ct("got-vol")),t=Number(Ct("got-horas")),i=Number(Ct("got-factor")),a=Number(Ct("got-vel"));if(n==="gpm")return e>0&&t>0&&i>0?`${on(e*i/(t*60),0)} gotas/min (redondeado).`:"Completa volumen, tiempo y factor.";if(n==="tiempo"){if(!(e>0&&a>0))return"Completa volumen y velocidad.";const s=e/a;return`Tiempo de infusión: ${on(s,2)} h (${on(s*60,0)} min).`}return a>0&&t>0?`Volumen administrado: ${on(a*t,1)} mL.`:"Completa velocidad y tiempo."}},{id:"glasgow",name:"Escala de Glasgow",desc:"Suma de respuestas ocular, verbal y motora; no sustituye la valoración completa.",html:'<div class="field"><label for="gl-o">Respuesta ocular</label><select id="gl-o"><option value="4">4 · Espontánea</option><option value="3">3 · A la voz</option><option value="2">2 · A presión</option><option value="1">1 · Ninguna</option></select></div><div class="field"><label for="gl-v">Respuesta verbal</label><select id="gl-v"><option value="5">5 · Orientada</option><option value="4">4 · Confusa</option><option value="3">3 · Palabras inapropiadas</option><option value="2">2 · Sonidos incomprensibles</option><option value="1">1 · Ninguna</option></select></div><div class="field"><label for="gl-m">Respuesta motora</label><select id="gl-m"><option value="6">6 · Obedece órdenes</option><option value="5">5 · Localiza</option><option value="4">4 · Retira</option><option value="3">3 · Flexión anormal</option><option value="2">2 · Extensión anormal</option><option value="1">1 · Ninguna</option></select></div>',calc:()=>`Glasgow: ${Number(Ct("gl-o"))+Number(Ct("gl-v"))+Number(Ct("gl-m"))}/15. Documenta cada componente por separado y condiciones que limiten la evaluación.`}];let ar="agua";function Ct(n){var e;return((e=document.getElementById(n))==null?void 0:e.value)??""}function on(n,e=0){return Number(n).toLocaleString("es-PE",{maximumFractionDigits:e,minimumFractionDigits:e})}function fp(n){n.innerHTML=`${Zt("Herramientas","Calculadoras clínicas","Calculadoras de apoyo con entradas explícitas y límites de uso visibles.")}
    <div class="clinical-calc-layout"><nav class="clinical-calc-nav">${xu.map(t=>`<button type="button" data-calc="${t.id}" class="clinical-tab${t.id===ar?" is-active":""}">${L(t.name)}</button>`).join("")}</nav><section class="stu-panel" data-calc-panel></section></div>
    ${Kt("Los resultados son cálculos matemáticos, no decisiones clínicas. Verifica unidades, calibración, fórmulas y protocolos. La estimación de agua no recomienda un volumen universal; debes introducir el factor validado para el caso.")}`;const e=()=>{const t=xu.find(i=>i.id===ar);n.querySelector("[data-calc-panel]").innerHTML=`<h2>${L(t.name)}</h2><p class="muted">${L(t.desc)}</p><div class="clinical-form">${t.html}</div><button class="btn btn--primary" type="button" data-calculate>Calcular</button><div class="clinical-result" data-calc-result aria-live="polite">Ingresa los datos para calcular.</div>`,n.querySelectorAll("[data-calc]").forEach(i=>i.classList.toggle("is-active",i.dataset.calc===ar)),n.querySelector("[data-calculate]").addEventListener("click",()=>{n.querySelector("[data-calc-result]").textContent=t.calc()})};n.querySelectorAll("[data-calc]").forEach(t=>t.addEventListener("click",()=>{ar=t.dataset.calc,e()})),e()}const WS=Object.freeze(Object.defineProperty({__proto__:null,render:fp},Symbol.toStringTag,{value:"Module"}));function XS(n){n.innerHTML=`
    <div id="calc-basicas"></div>
    <div class="calc-divider" aria-hidden="true"></div>
    <div id="calc-clinicas"></div>
  `;const e=n.querySelector("#calc-basicas"),t=n.querySelector("#calc-clinicas");return e&&$S(e),t&&fp(t),()=>{}}const Uo=Object.freeze(Object.defineProperty({__proto__:null,render:XS},Symbol.toStringTag,{value:"Module"})),jS=["Medicina general","Pediatría","Ginecología / Obstetricia","Cirugía","Emergencia","UCi / UCI","Geriatría","Salud pública","Otra"];function YS(n){if(!n)return"";const e=new Date(n);return`${String(e.getDate()).padStart(2,"0")}/${String(e.getMonth()+1).padStart(2,"0")}/${e.getFullYear()}`}function fa(n){if(n===""||n===null||n===void 0)return null;const e=Number(n);return Number.isFinite(e)?e:null}function ZS(n,e,t){return`
    <article class="ficha ficha--caso">
      <div class="lib-card__top">
        <span class="ficha__sub">${t-e} · ${L(n.area||"General")}</span>
        <div class="sv-row-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-ver-caso="${n.id}">Simular</button>
          <button type="button" class="btn btn--danger-text btn--sm" data-del-caso="${n.id}" aria-label="Eliminar">×</button>
        </div>
      </div>
      <h3>${L(n.titulo)}</h3>
      <p>${L((n.situacion||"").slice(0,140))}…</p>
      <span class="lib-card__type">Creado ${YS(n.creado)}</span>
    </article>
  `}function KS(n){let e=us();n.innerHTML=`
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Casos Clínicos</span>
        <h1>Simulación y subida</h1>
        <p>Crea casos para practicar tu razonamiento diagnóstico.</p>
      </div>
      <button type="button" class="btn btn--warm" data-nuevo-caso>+ Subir caso clínico</button>
    </div>

    <div class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Tus casos (<span data-casos-count>${e.length}</span>)</h2>
      </div>
      <p class="stu-hint">Módulo IA: próximamente simulaciones guiadas en vivo.</p>
      <div class="mod-grid mod-grid--casos" data-casos-list></div>
    </div>

    <div id="casos-backdrop" class="modal-overlay" hidden>
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>Nuevo caso clínico</h2>
          <button type="button" class="modal__close" data-cerrar-caso aria-label="Cerrar">×</button>
        </div>
        <form id="caso-form" class="modal__body">
          <div class="field">
            <label for="caso-titulo">Título del caso</label>
            <input id="caso-titulo" name="titulo" type="text" required placeholder="Ej. Paciente con dolor torácico y disnea" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="caso-area">Área / Especialidad</label>
              <select id="caso-area" name="area">${jS.map(o=>`<option>${o}</option>`).join("")}</select>
            </div>
            <div class="field">
              <label for="caso-paciente">Paciente <small>(opcional)</small></label>
              <input id="caso-paciente" name="paciente" type="text" placeholder="Ej. Mujer, 45 años" />
            </div>
          </div>
          <div class="stu-panel stu-panel--embedded">
            <h3 class="stu-subhead">Signos vitales</h3>
            <p class="stu-hint">Registra los datos disponibles; deja en blanco lo que no se haya medido.</p>
            <div class="field-row">
              <div class="field"><label for="caso-fc">Frecuencia cardíaca (lpm)</label><input id="caso-fc" name="fc" type="number" min="0" max="300" step="1" placeholder="Ej. 82" /></div>
              <div class="field"><label for="caso-fr">Frecuencia respiratoria (rpm)</label><input id="caso-fr" name="fr" type="number" min="0" max="100" step="1" placeholder="Ej. 18" /></div>
              <div class="field"><label for="caso-spo2">SpO₂ (%)</label><input id="caso-spo2" name="spo2" type="number" min="0" max="100" step="1" placeholder="Ej. 98" /></div>
            </div>
            <div class="field-row">
              <div class="field"><label for="caso-pas">PA sistólica (mmHg)</label><input id="caso-pas" name="paSistolica" type="number" min="0" max="300" placeholder="Ej. 120" /></div>
              <div class="field"><label for="caso-pad">PA diastólica (mmHg)</label><input id="caso-pad" name="paDiastolica" type="number" min="0" max="200" placeholder="Ej. 80" /></div>
              <div class="field"><label for="caso-temp">Temperatura (°C)</label><input id="caso-temp" name="temperatura" type="number" min="25" max="45" step="0.1" placeholder="Ej. 36.5" /></div>
            </div>
          </div>
          <div class="field">
            <label for="caso-situacion">Situación clínica</label>
            <textarea id="caso-situacion" name="situacion" rows="4" required placeholder="Motivo de consulta, antecedentes, signos y síntomas…"></textarea>
          </div>
          <div class="field">
            <label for="caso-preguntas">Preguntas para el estudiante</label>
            <textarea id="caso-preguntas" name="preguntas" rows="3" placeholder="¿Qué valoraciones realizarías? ¿Cuál es tu hipótesis diagnóstica de enfermería?"></textarea>
          </div>
          <div class="field">
            <label for="caso-respuesta">Respuesta de referencia <small>(opcional)</small></label>
            <textarea id="caso-respuesta" name="respuesta" rows="3" placeholder="Razonamiento esperado"></textarea>
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cerrar-caso>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="caso-form">Guardar caso</button>
        </div>
      </div>
    </div>
  `;const t=n.querySelector("[data-casos-list]"),i=n.querySelector("[data-casos-count]"),a=n.querySelector("#casos-backdrop");function s(){e=us(),i.textContent=e.length,t.innerHTML=e.length?e.map((o,l)=>ZS(o,l,e.length)).join(""):'<div class="lib-empty"><p>Sube tu primer caso clínico para empezar a practicar.</p></div>',t.querySelectorAll("[data-ver-caso]").forEach(o=>{o.addEventListener("click",()=>{const l=e.find(c=>c.id===o.dataset.verCaso);l&&r(l)})}),t.querySelectorAll("[data-del-caso]").forEach(o=>{o.addEventListener("click",()=>{lf(o.dataset.delCaso),se("Caso eliminado.","info"),s()})})}function r(o){a.hidden=!1,a.innerHTML=`
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>${L(o.titulo)}</h2>
          <button type="button" class="modal__close" data-cerrar-sim aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body modal__body--caso">
          <span class="ficha__sub">${L(o.area||"General")}${o.paciente?` · ${L(o.paciente)}`:""}</span>
          ${o.signosVitales&&Object.values(o.signosVitales).some(l=>l!=null&&l!=="")?`
            <h3 class="stu-subhead">Signos vitales</h3>
            <div class="clinical-vitals-grid">
              ${[["FC","fc","lpm"],["FR","fr","rpm"],["PA","pa","mmHg"],["SpO₂","spo2","%"],["Temperatura","temperatura","°C"]].map(([l,c,d])=>{const h=c==="pa"?`${o.signosVitales.paSistolica||"—"}/${o.signosVitales.paDiastolica||"—"}`:o.signosVitales[c]??"—";return`<span><small>${l}</small><strong>${L(h)} ${d}</strong></span>`}).join("")}
            </div>`:""}
          <h3 class="stu-subhead">Situación clínica</h3>
          <p class="caso-cuerpo">${L(o.situacion)}</p>
          ${o.preguntas?`<h3 class="stu-subhead">Preguntas</h3><p class="caso-cuerpo">${L(o.preguntas)}</p>`:""}
          ${o.respuesta?`<h3 class="stu-subhead">Respuesta de referencia</h3><p class="caso-cuerpo">${L(o.respuesta)}</p>`:""}
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--primary" data-cerrar-sim>Entendido</button>
        </div>
      </div>
    `,a.querySelectorAll("[data-cerrar-sim]").forEach(l=>l.addEventListener("click",()=>{a.hidden=!0}))}n.querySelector("[data-nuevo-caso]").addEventListener("click",()=>{a.hidden=!1}),a.querySelectorAll("[data-cerrar-caso]").forEach(o=>o.addEventListener("click",()=>{a.hidden=!0})),a.addEventListener("click",o=>{o.target===a&&(a.hidden=!0)}),a.querySelector("#caso-form").addEventListener("submit",o=>{o.preventDefault();const l=new FormData(o.currentTarget);of({titulo:String(l.get("titulo")||"").trim(),area:String(l.get("area")||"General"),paciente:String(l.get("paciente")||"").trim(),signosVitales:{fc:fa(l.get("fc")),fr:fa(l.get("fr")),paSistolica:fa(l.get("paSistolica")),paDiastolica:fa(l.get("paDiastolica")),spo2:fa(l.get("spo2")),temperatura:fa(l.get("temperatura"))},situacion:String(l.get("situacion")||"").trim(),preguntas:String(l.get("preguntas")||"").trim(),respuesta:String(l.get("respuesta")||"").trim()}),o.currentTarget.reset(),a.hidden=!0,se("Caso clínico guardado.","ok"),s()}),s()}const JS=Object.freeze(Object.defineProperty({__proto__:null,render:KS},Symbol.toStringTag,{value:"Module"})),ts=[{id:"sep-01",specialty:"Emergencias",difficulty:"Intermedio",title:"Paciente con fiebre y signos de hipoperfusión",patient:"Hombre, 65 años. Antecedente de hipertensión.",vitals:{fc:110,fr:25,pa:"90/60",spo2:91,temp:38.5},questions:[{q:"¿Qué alteraciones identificas en los signos vitales?",answer:"Taquicardia, taquipnea, hipotensión, hipoxemia e hipertermia: sugieren infección con compromiso hemodinámico."},{q:"¿Qué información adicional necesitas?",answer:"Historia de síntomas, foco infeccioso, diuresis, lactato, hemograma, función renal y comorbilidades."},{q:"¿Qué necesidades están comprometidas?",answer:"Oxigenación, perfusión tisular, termorregulación y eliminación."},{q:"¿Qué diagnósticos de enfermería considerarías?",answer:"Deterioro del intercambio gaseoso, perfusión tisular inefectiva, riesgo de shock y déficit de volumen."},{q:"¿Qué intervenciones priorizarías?",answer:"Oxigenoterapia, monitorización, accesos venosos, líquidos según prescripción, control de temperatura y aviso al equipo médico."}]},{id:"ped-01",specialty:"Pediatría",difficulty:"Básico",title:"Lactante con dificultad respiratoria",patient:"Niña, 8 meses. Cuadro de 3 días de tos y fiebre.",vitals:{fc:150,fr:52,pa:"85/50",spo2:93,temp:38.2},questions:[{q:"¿Qué alteraciones identificas?",answer:"Taquipnea, taquicardia e hipoxemia leves; fiebre. Posible infección respiratoria baja."},{q:"¿Qué información adicional necesitas?",answer:"Retracciones, sibilancias, alimentación, hidratación, vacunas y antecedentes de prematuridad."},{q:"¿Qué necesidades están comprometidas?",answer:"Oxigenación, alimentación/hidratación y confort."},{q:"¿Qué diagnósticos de enfermería considerarías?",answer:"Deterioro del intercambio gaseoso, riesgo de deshidratación y ansiedad familiar."},{q:"¿Qué intervenciones priorizarías?",answer:"Oxigenoterapia, control de temperatura, hidratación, posición semi-Fowler y educación a cuidadores."}]},{id:"ger-01",specialty:"Geriatría",difficulty:"Avanzado",title:"Adulto mayor con caída y confusión",patient:"Mujer, 82 años. Encontrada en el suelo; confusa.",vitals:{fc:96,fr:20,pa:"138/82",spo2:95,temp:36.8},questions:[{q:"¿Qué alteraciones identificas?",answer:"Confusión aguda; signos vitales relativamente estables. Posible causa traumática, infecciosa o metabólica."},{q:"¿Qué información adicional necesitas?",answer:"Hora de caída, medicación, anticoagulantes, glucemia, dolor, fracturas, infección urinaria."},{q:"¿Qué necesidades están comprometidas?",answer:"Seguridad, cognición y movilidad."},{q:"¿Qué diagnósticos de enfermería considerarías?",answer:"Riesgo de lesión, confusión aguda y deterioro de la movilidad física."},{q:"¿Qué intervenciones priorizarías?",answer:"Valoración neurológica, inmovilización si sospecha fractura, monitorización, prevención de caídas y coordinación médica."}]}];function QS(n){let e=ts[0],t=0,i=[];const a=[...new Set(ts.map(d=>d.specialty))];n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Simulación clínica</span>
      <h1>Simulador de casos clínicos</h1>
      <p>Resuelve casos ficticios con dificultad progresiva y recibe retroalimentación explicativa.</p>
    </div>
    <div class="field-row">
      <div class="field"><label for="sim-specialty">Especialidad</label><select id="sim-specialty">${a.map(d=>`<option>${L(d)}</option>`).join("")}</select></div>
      <div class="field"><label for="sim-case">Caso</label><select id="sim-case"></select></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="sim-start">Iniciar</button></div>
    </div>
    <div id="sim-body"></div>
  `;const s=n.querySelector("#sim-specialty"),r=n.querySelector("#sim-case");function o(){const d=s.value,h=ts.filter(u=>u.specialty===d);r.innerHTML=h.map(u=>`<option value="${L(u.id)}">${L(u.title)} (${L(u.difficulty)})</option>`).join("")}s.addEventListener("change",o),o();function l(){const d=n.querySelector("#sim-body");d.innerHTML=`
      <section class="stu-panel">
        <h2 class="h2-inline">${L(e.title)}</h2>
        <p class="muted">${L(e.patient)} · ${L(e.specialty)} · ${L(e.difficulty)}</p>
        <div class="clinical-vitals-grid">
          <span><small>FC</small><strong>${e.vitals.fc} lpm</strong></span>
          <span><small>FR</small><strong>${e.vitals.fr} rpm</strong></span>
          <span><small>PA</small><strong>${L(e.vitals.pa)} mmHg</strong></span>
          <span><small>SpO₂</small><strong>${e.vitals.spo2} %</strong></span>
          <span><small>T°</small><strong>${e.vitals.temp} °C</strong></span>
        </div>
      </section>
      <section class="stu-panel">
        <h2 class="h2-inline">Pregunta ${t+1} de ${e.questions.length}</h2>
        <p><strong>${L(e.questions[t].q)}</strong></p>
        <textarea id="sim-answer" rows="4" placeholder="Tu respuesta..."></textarea>
        <div class="lib-form__actions">
          <button class="btn btn--primary" type="button" id="sim-submit">Enviar</button>
          <button class="btn btn--ghost" type="button" id="sim-skip">Ver respuesta</button>
        </div>
        <div id="sim-feedback"></div>
      </section>
    `,n.querySelector("#sim-submit").addEventListener("click",()=>{const h=n.querySelector("#sim-answer").value.trim();i.push(h),c(!1)}),n.querySelector("#sim-skip").addEventListener("click",()=>{i.push(""),c(!0)})}function c(d){const h=e.questions[t],u=n.querySelector("#sim-feedback");u.innerHTML=`
      <div class="quiz-feedback ${d?"":"is-correct"}">
        <strong>Retroalimentación</strong>
        <p>${L(h.answer)}</p>
        <button class="btn btn--primary btn--sm" type="button" id="sim-next">${t+1===e.questions.length?"Finalizar":"Siguiente"}</button>
      </div>
    `,n.querySelector("#sim-next").addEventListener("click",()=>{t+=1,t>=e.questions.length?(n.querySelector("#sim-body").innerHTML=`
          <section class="stu-panel">
            <h2 class="h2-inline">Simulación finalizada</h2>
            <p class="muted">Has completado el caso "${L(e.title)}".</p>
            <p>Revisa tus respuestas y compáralas con la retroalimentación para reforzar el razonamiento clínico.</p>
            <button class="btn btn--primary" type="button" id="sim-restart">Nuevo caso</button>
          </section>
        `,n.querySelector("#sim-restart").addEventListener("click",()=>{t=0,i=[],l()})):l()})}n.querySelector("#sim-start").addEventListener("click",()=>{const d=r.value;e=ts.find(h=>h.id===d)||ts[0],t=0,i=[],l()})}const eM=Object.freeze(Object.defineProperty({__proto__:null,render:QS},Symbol.toStringTag,{value:"Module"}));function tM(n){return`
    <div class="flip" data-id="${n.id}">
      <div class="flip__inner">
        <div class="flip__face flip__face--front">
          <span class="ficha__sub">${L(n.tema||"General")}</span>
          <p>${L(n.pregunta)}</p>
          <small>toca para ver respuesta</small>
        </div>
        <div class="flip__face flip__face--back">
          <p>${L(n.respuesta)}</p>
        </div>
      </div>
      <div class="flip__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-del-fc="${n.id}">Eliminar</button>
        <button type="button" class="btn btn--primary btn--sm" data-state-fc="${n.id}">${n.estudiada?"Marcar pendiente":"Estudiada ✓"}</button>
      </div>
    </div>
  `}function nM(n){let e=Kn();n.innerHTML=`
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Flashcards</span>
        <h1>Estudio con tarjetas</h1>
        <p>Repasa conceptos con tarjetas de memoria.</p>
      </div>
      <button type="button" class="btn btn--warm" data-nueva-fc>+ Crear flashcard</button>
    </div>

    <div id="fc-backdrop" class="modal-overlay" hidden>
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>Crear flashcard</h2>
          <button type="button" class="modal__close" data-cerrar-fc aria-label="Cerrar">×</button>
        </div>
        <form id="fc-form" class="modal__body">
          <div class="field">
            <label for="fc-pregunta">Pregunta / frente</label>
            <input id="fc-pregunta" name="pregunta" type="text" required placeholder="Ej. ¿Qué valora la escala de Glasgow?" />
          </div>
          <div class="field">
            <label for="fc-respuesta">Respuesta / reverso</label>
            <textarea id="fc-respuesta" name="respuesta" rows="3" required placeholder="Nivel de conciencia: apertura ocular, respuesta verbal y motora…"></textarea>
          </div>
          <div class="field">
            <label for="fc-tema">Tema <small>(opcional)</small></label>
            <input id="fc-tema" name="tema" type="text" placeholder="Ej. Valoración neurológica" />
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cerrar-fc>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="fc-form">Guardar</button>
        </div>
      </div>
    </div>

    <div class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Mis flashcards</h2>
        <span class="stu-hint"><span data-fc-total>${e.length}</span> tarjetas</span>
      </div>
      <div class="stu-boards">
        <div class="stu-board">
          <h3 class="stu-board__title">Pendientes <span data-fc-count="pend"></span></h3>
          <div class="flip-grid" data-board="pend"></div>
        </div>
        <div class="stu-board">
          <h3 class="stu-board__title">Estudiadas <span data-fc-count="estd"></span></h3>
          <div class="flip-grid" data-board="estd"></div>
        </div>
      </div>
    </div>
  `;const t=n.querySelector("#fc-backdrop");function i(){e=Kn();const a=e.filter(o=>!o.estudiada),s=e.filter(o=>o.estudiada),r={pend:a,estd:s};n.querySelector("[data-fc-total]").textContent=e.length,n.querySelectorAll("[data-fc-count]").forEach(o=>{const l=o.dataset.fcCount;o.textContent=r[l].length}),Object.entries(r).forEach(([o,l])=>{const c=n.querySelector(`[data-board="${o}"]`);c.innerHTML=l.length?l.map(tM).join(""):`<p class="stu-hint">${o==="pend"?"Sin tarjetas pendientes.":"Aún no estudias ninguna."}</p>`,c.querySelectorAll(".flip").forEach(d=>{d.addEventListener("click",h=>{h.target.closest("button")||d.classList.toggle("is-flipped")})}),c.querySelectorAll("[data-del-fc]").forEach(d=>{d.addEventListener("click",()=>{af(d.dataset.delFc),se("Flashcard eliminada.","info"),i()})}),c.querySelectorAll("[data-state-fc]").forEach(d=>{d.addEventListener("click",()=>{const h=e.find(u=>u.id===d.dataset.stateFc);h&&(qu(h.id,{estudiada:!h.estudiada,repasos:h.repasos+(h.estudiada?0:1)}),se(h.estudiada?"Marcada como pendiente.":"¡Estudiada! Sigue así.","ok"),i())})})})}n.querySelector("[data-nueva-fc]").addEventListener("click",()=>{t.hidden=!1,t.querySelector("#fc-form").reset()}),t.querySelectorAll("[data-cerrar-fc]").forEach(a=>a.addEventListener("click",()=>{t.hidden=!0})),t.addEventListener("click",a=>{a.target===t&&(t.hidden=!0)}),t.querySelector("#fc-form").addEventListener("submit",a=>{a.preventDefault();const s=new FormData(a.currentTarget);nf({pregunta:String(s.get("pregunta")||"").trim(),respuesta:String(s.get("respuesta")||"").trim(),tema:String(s.get("tema")||"").trim()}),a.currentTarget.reset(),t.hidden=!0,se("Flashcard creada.","ok"),i()}),i()}const wr=[{key:"genial",emoji:"😄",label:"Genial",color:"#4E7A5C"},{key:"bien",emoji:"🙂",label:"Bien",color:"#7FA07F"},{key:"neutro",emoji:"😐",label:"Neutro",color:"#B59A5C"},{key:"estres",emoji:"😟",label:"Estresado",color:"#B07818"},{key:"triste",emoji:"😢",label:"Triste",color:"#4F63A8"},{key:"agotado",emoji:"😴",label:"Agotado",color:"#A64A5A"}],iM=[{nombre:"Respiración 4-7-8",desc:"Inhala 4 s, sostén 7 s, exhala 8 s. Repite 4 veces para reducir la activación.",icon:"🌬️"},{nombre:"Técnica Pomodoro",desc:"25 minutos de estudio enfocado + 5 de pausa. Cada 4 ciclos, pausa larga de 15-20 min.",icon:"🍅"},{nombre:"Pausa activa",desc:"Cada hora, estira cuello, hombros y espalda durante 3-5 minutos.",icon:"🧘"},{nombre:"Diario de emociones",desc:"Escribe 2-3 líneas al final del día: qué sentiste y qué te ayudó.",icon:"✍️"},{nombre:"Contacto social",desc:"Hablar con un compañero o familiar reduce la sensación de una carga individual.",icon:"💬"},{nombre:"Higiene del sueño",desc:"Horario fijo para dormir, sin pantallas 30-60 min antes y ambiente oscuro.",icon:"🌙"}];function Cr(n){return String(n).padStart(2,"0")}function Su(){const n=new Date;return`${n.getFullYear()}-${Cr(n.getMonth()+1)}-${Cr(n.getDate())}`}function aM(n){const[e,t,i]=String(n||"").split("-").map(Number);return`${Cr(i)}/${Cr(t)}/${e}`}function Mu(n){var e;return((e=wr.find(t=>t.key===n))==null?void 0:e.emoji)||"🙂"}function Eu(n){var e;return((e=wr.find(t=>t.key===n))==null?void 0:e.label)||"—"}function mp(n){const e=s(),t=[...gr()].sort((r,o)=>o.fecha.localeCompare(r.fecha));n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">State of Mind</span>
      <h1>¿Cómo me siento hoy?</h1>
      <p>Un minuto para ti. Registrar emociones también es parte del cuidado.</p>
    </div>

    <div class="stu-panel mood">
      <h2 class="h2-inline">Estado de hoy</h2>
      <div class="mood__picker" data-mood-picker>
        ${wr.map(r=>`
          <button type="button" class="mood__btn${(e==null?void 0:e.emoji)===r.emoji?" is-active":""}" data-mood="${r.key}" style="--c:${r.color}" title="${r.label}">
            <span>${r.emoji}</span>
            <small>${r.label}</small>
          </button>`).join("")}
      </div>
      <textarea id="mood-nota" rows="2" placeholder="¿Qué está pasando? (opcional)…">${L((e==null?void 0:e.nota)||"")}</textarea>
      <div class="lib-form__actions">
        <button type="button" class="btn btn--primary" id="mood-guardar">Guardar cómo me siento</button>
      </div>
      ${e?`<p class="stu-hint">Registrado el día de hoy: ${Mu(e.emoji)} ${Eu(e.emoji)}.</p>`:'<p class="stu-hint">Aún no registras tu estado de hoy.</p>'}
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Historial</h2>
            <span class="stu-hint">${t.length} registros</span>
          </div>
          ${t.length?`<ul class="mood-hist">
                   ${t.map(r=>`
                       <li>
                         <span class="mood-hist__emoji">${Mu(r.emoji)}</span>
                         <div>
                           <strong>${Eu(r.emoji)}</strong>
                           <span class="mood-hist__nota">${L(r.nota||"")}</span>
                         </div>
                         <time>${aM(r.fecha)}</time>
                       </li>`).join("")}
                 </ul>`:'<div class="lib-empty"><p>Tu diario emocional aparecerá aquí.</p></div>'}
        </div>
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <h2 class="h2-inline">Técnicas para el estrés académico</h2>
          <div class="stu-links">
            ${iM.map(r=>`
              <div class="tecnica">
                <span class="tecnica__icon" aria-hidden="true">${r.icon}</span>
                <div>
                  <strong>${L(r.nombre)}</strong>
                  <small>${L(r.desc)}</small>
                </div>
              </div>`).join("")}
          </div>
          <p class="stu-hint">Si el malestar persiste, busca apoyo profesional. No estás solo(a).</p>
        </div>
      </aside>
    </div>
  `;const i=n.querySelector("[data-mood-picker]");let a=(e==null?void 0:e.emoji)||null;n.querySelectorAll("[data-mood]").forEach(r=>{r.addEventListener("click",()=>{a=r.dataset.mood,i.querySelectorAll("[data-mood]").forEach(o=>o.classList.toggle("is-active",o===r))})}),n.querySelector("#mood-guardar").addEventListener("click",()=>{if(!a){se("Elige un estado de ánimo primero.","error");return}const r=n.querySelector("#mood-nota").value.trim();rf({fecha:Su(),emoji:wr.find(o=>o.key===a).emoji,nota:r}),se("Estado registrado. ¡Cuídate!","ok"),mp(n)});function s(){return gr().find(o=>o.fecha===Su())||null}}const sM=Object.freeze(Object.defineProperty({__proto__:null,render:mp},Symbol.toStringTag,{value:"Module"})),rM=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],zl=["Medicina","Cirugía","Pediatría","Gineco-obstetricia","UCI / Cuidados críticos","Emergencia","Atención primaria","Salud mental","Otro"];let It={userId:null,inicio:null,acumulado:0},Bi=null;function gp(){const n=new Date,e=t=>String(t).padStart(2,"0");return`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`}function Vr(n){const[e,t,i]=String(n||"").split("-").map(Number);return!e||!t||!i?"—":`${i} ${rM[t-1]} ${String(e).slice(2)}`}function Rr(n){const e=Math.max(0,Math.floor(n/1e3)),t=i=>String(i).padStart(2,"0");return`${t(Math.floor(e/3600))}:${t(Math.floor(e/60)%60)}:${t(e%60)}`}function Vi(n){const e=Math.round(n/6e4);if(e<60)return`${e} min`;const t=Math.floor(e/60),i=e%60;return i?`${t} h ${i} min`:`${t} h`}function pr(){return It.acumulado+(It.inicio?Date.now()-It.inicio:0)}function oM(n){return lM(),cM(n),()=>{Bi&&clearInterval(Bi),Bi=null}}function lM(){const n=At(),e=n?n.id:null;It.userId!==e&&(It={userId:e,inicio:null,acumulado:0})}function cM(n){const e=ni(),t=Ha();n.innerHTML=`
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Práctica y estudio</span>
        <h1>Prácticas y estudio</h1>
        <p>Anota tus prácticas clínicas y cronometra tus sesiones de estudio.</p>
      </div>
      <button type="button" class="btn btn--warm" data-nueva-practica>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        Nueva práctica
      </button>
    </div>

    <div class="stu-kpis">
      <div class="stu-kpi">
        <strong data-count="${e.length}">0</strong>
        <span>Prácticas registradas</span>
      </div>
      <div class="stu-kpi">
        <strong data-count="${Ra()}">0</strong>
        <span>Horas clínicas</span>
      </div>
      <div class="stu-kpi">
        <strong>${Vi(vr())}</strong>
        <span>Tiempo de estudio</span>
      </div>
      <div class="stu-kpi">
        <strong data-count="${t.length}">0</strong>
        <span>Sesiones cronometradas</span>
      </div>
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Cronómetro de estudio</h2>
            <span class="prc-estado${It.inicio?" is-running":""}" data-cron-estado>
              ${It.inicio?"En marcha":"En pausa"}
            </span>
          </div>

          <div class="prc-cron" data-cron-display>${Rr(pr())}</div>

          <div class="prc-cron__controls">
            <button type="button" class="btn btn--primary" data-cron-toggle>${It.inicio?"Pausar":"Iniciar"}</button>
            <button type="button" class="btn btn--ghost" data-cron-reset>Reiniciar</button>
          </div>

          <div class="field">
            <label for="prc-nota">¿Qué estás estudiando? <small>(opcional)</small></label>
            <input id="prc-nota" type="text" placeholder="Ej. Farmacología: antibióticos y dosis" />
          </div>

          <button type="button" class="btn btn--warm btn--block" data-cron-save>Guardar sesión en el historial</button>
          <p class="stu-hint">Sigue contando mientras navegas por la app; cierra sesión o pulsa Reiniciar para volver a cero.</p>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Mis prácticas</h2>
            <span class="lib-genre__count" data-practicas-count></span>
          </div>
          <div data-practicas-list></div>
        </div>
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Resumen</h2></div>
          <dl class="stu-academic">
            <dt>Horas clínicas</dt>
            <dd>${Ra()} h</dd>
            <dt>Tiempo de estudio</dt>
            <dd>${t.length?Vi(vr()):"Sin sesiones"}</dd>
            <dt>Última práctica</dt>
            <dd>${e[0]?L(e[0].lugar||e[0].area||"—"):"—"}</dd>
            <dt>Última sesión</dt>
            <dd>${t[0]?`${Vr(t[0].fecha)} · ${Vi(t[0].ms)}`:"—"}</dd>
          </dl>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Historial de estudio</h2>
            <span class="lib-genre__count" data-sesiones-count></span>
          </div>
          <div data-sesiones-list></div>
        </div>
      </aside>
    </div>

    <div id="prc-modal" class="modal-overlay" hidden>
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2 data-prc-modal-titulo>Nueva práctica</h2>
          <button type="button" class="modal__close" data-prc-cerrar aria-label="Cerrar">×</button>
        </div>
        <form id="prc-form" class="modal__body">
          <input type="hidden" name="id" value="" />
          <div class="field">
            <label for="prc-lugar">Hospital / institución</label>
            <input id="prc-lugar" name="lugar" type="text" required placeholder="Ej. Hospital Arzobispo Loayza" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="prc-area">Área o servicio</label>
              <select id="prc-area" name="area">${zl.map(i=>`<option>${i}</option>`).join("")}</select>
            </div>
            <div class="field">
              <label for="prc-fecha">Fecha</label>
              <input id="prc-fecha" name="fecha" type="date" required />
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="prc-horas">Horas</label>
              <input id="prc-horas" name="horas" type="number" min="0" max="24" step="0.5" required placeholder="Ej. 6" />
            </div>
            <div class="field">
              <label for="prc-docente">Docente / supervisora</label>
              <input id="prc-docente" name="docente" type="text" placeholder="Lic. …" />
            </div>
          </div>
          <div class="field">
            <label for="prc-notas">Notas <small>(procedimientos, pacientes, lo que aprendiste)</small></label>
            <textarea id="prc-notas" name="notas" rows="4" placeholder="Ej. Curación de heridas, administración de medicación IV, educación a la familia…"></textarea>
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-prc-cerrar>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="prc-form">Guardar práctica</button>
        </div>
      </div>
    </div>
  `,dM(n),hM(n),Cc(n),wc(n)}function dM(n){const e=n.querySelector("[data-cron-display]"),t=n.querySelector("[data-cron-estado]"),i=n.querySelector("[data-cron-toggle]");function a(){const s=!!It.inicio;e.textContent=Rr(pr()),t.textContent=s?"En marcha":"En pausa",t.classList.toggle("is-running",s),i.textContent=s?"Pausar":"Iniciar",Bi&&(clearInterval(Bi),Bi=null),s&&(Bi=setInterval(()=>{e.isConnected&&(e.textContent=Rr(pr()))},1e3))}i.addEventListener("click",()=>{It.inicio?(It.acumulado+=Date.now()-It.inicio,It.inicio=null):It.inicio=Date.now(),a()}),n.querySelector("[data-cron-reset]").addEventListener("click",()=>{It={userId:It.userId,inicio:null,acumulado:0},a(),se("Cronómetro reiniciado.","info")}),n.querySelector("[data-cron-save]").addEventListener("click",()=>{const s=pr();if(s<6e4){se("Anota sesiones de al menos 1 minuto.","error");return}const r=n.querySelector("#prc-nota");Xu({ms:s,nota:String(r.value||"").trim(),fecha:gp()}),It={userId:It.userId,inicio:null,acumulado:0},r.value="",a(),wc(n),$r(n),se(`Sesión guardada: ${Vi(s)}.`,"ok")}),a()}function wc(n){const e=Ha(),t=n.querySelector("[data-sesiones-list]"),i=n.querySelector("[data-sesiones-count]");t.isConnected&&(i.textContent=`${e.length}`,t.innerHTML=e.length?`<ul class="prc-lista">${e.map(a=>`
        <li class="prc-item">
          <div class="prc-item__body">
            <strong>${Rr(a.ms)}</strong>
            <span>${L(a.nota||"Sesión de estudio")}</span>
            <em>${Vr(a.fecha)}</em>
          </div>
          <button type="button" class="prc-item__del" data-borrar-sesion="${a.id}" aria-label="Eliminar sesión">×</button>
        </li>`).join("")}</ul>`:'<div class="lib-empty"><p>Todavía no cronometras ninguna sesión.</p></div>',t.querySelectorAll("[data-borrar-sesion]").forEach(a=>{a.addEventListener("click",()=>{hf(a.dataset.borrarSesion),wc(n),$r(n),se("Sesión eliminada.","info")})}))}function uM(n){return`
    <div class="ficha">
      <span class="ficha__sub">${L(n.area||"Práctica")} · ${L(n.fecha?Vr(n.fecha):"sin fecha")}</span>
      <h4>${L(n.lugar||"Sin institución")}</h4>
      ${n.docente?`<p class="ficha__meta">Supervisa: ${L(n.docente)}</p>`:""}
      ${n.notas?`<p>${L(n.notas)}</p>`:'<p class="ficha__meta">Sin notas.</p>'}
      <div class="prc-item__foot">
        <strong>${Number(n.horas)||0} h</strong>
        <span class="sv-row-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-editar="${n.id}">Editar</button>
          <button type="button" class="btn btn--danger-text btn--sm" data-borrar="${n.id}">Eliminar</button>
        </span>
      </div>
    </div>`}function Cc(n){const e=ni(),t=n.querySelector("[data-practicas-list]"),i=n.querySelector("[data-practicas-count]");t.isConnected&&(i.textContent=`${e.length} · ${Ra()} h`,t.innerHTML=e.length?`<div class="lib-grid">${e.map(uM).join("")}</div>`:'<div class="lib-empty"><p>Aún no registras prácticas clínicas.</p><p class="muted">Usa «Nueva práctica» para anotar la primera.</p></div>',t.querySelectorAll("[data-editar]").forEach(a=>{a.addEventListener("click",()=>vp(n,a.dataset.editar))}),t.querySelectorAll("[data-borrar]").forEach(a=>{a.addEventListener("click",()=>{uf(a.dataset.borrar),Cc(n),$r(n),se("Práctica eliminada.","info")})}))}function vp(n,e){const t=n.querySelector("#prc-modal"),i=n.querySelector("#prc-form"),a=e?ni().find(s=>s.id===e):null;i.querySelector('[name="id"]').value=a?a.id:"",i.querySelector("#prc-lugar").value=a&&a.lugar||"",i.querySelector("#prc-area").value=a&&a.area||zl[0],i.querySelector("#prc-fecha").value=a?a.fecha||"":gp(),i.querySelector("#prc-horas").value=a?a.horas??"":"",i.querySelector("#prc-docente").value=a&&a.docente||"",i.querySelector("#prc-notas").value=a&&a.notas||"",t.querySelector("[data-prc-modal-titulo]").textContent=a?"Editar práctica":"Nueva práctica",t.hidden=!1}function hM(n){const e=n.querySelector("#prc-modal"),t=n.querySelector("#prc-form"),i=()=>{e.hidden=!0};n.querySelector("[data-nueva-practica]").addEventListener("click",()=>vp(n)),e.querySelectorAll("[data-prc-cerrar]").forEach(a=>a.addEventListener("click",i)),e.addEventListener("click",a=>{a.target===e&&i()}),t.addEventListener("submit",a=>{a.preventDefault();const s=new FormData(t),r=String(s.get("id")||""),o={lugar:String(s.get("lugar")||"").trim(),area:String(s.get("area")||"").trim(),fecha:String(s.get("fecha")||""),horas:Number(s.get("horas"))||0,docente:String(s.get("docente")||"").trim(),notas:String(s.get("notas")||"").trim()};if(!o.lugar){se("Escribe el hospital o la institución.","error");return}r?(df(r,o),se("Práctica actualizada.","ok")):(cf(o),se("Práctica registrada.","ok")),i(),Cc(n),$r(n)})}function $r(n){const e=ni(),t=Ha(),i=n.querySelectorAll(".stu-kpi");if(i.length<4)return;i[0].querySelector("strong").textContent=e.length,i[1].querySelector("strong").textContent=Ra(),i[2].querySelector("strong").textContent=Vi(vr()),i[3].querySelector("strong").textContent=t.length;const a=n.querySelectorAll(".stu-academic dd");a.length>=4&&(a[0].textContent=`${Ra()} h`,a[1].textContent=t.length?Vi(vr()):"Sin sesiones",a[2].textContent=e[0]&&(e[0].lugar||e[0].area)||"—",a[3].textContent=t[0]?`${Vr(t[0].fecha)} · ${Vi(t[0].ms)}`:"—")}let ke={userId:null,modo:"trabajo",fin:null,restante:25*60*1e3,trabajo:25,descanso:5},zi=null;function _p(){const n=new Date;return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}function Au(n){return String(n).padStart(2,"0")}function Hl(n){const e=Math.max(0,Math.ceil(n/1e3));return`${Au(Math.floor(e/60))}:${Au(e%60)}`}function fr(){return ke.fin?Math.max(0,ke.fin-Date.now()):ke.restante}function pM(n,e={}){const t=At();ke.userId!==(t==null?void 0:t.id)&&(ke={userId:(t==null?void 0:t.id)||null,modo:"trabajo",fin:null,restante:25*60*1e3,trabajo:25,descanso:5});const i=["practicas","flashcards","metodos"].includes(e.tab)?e.tab:"practicas";n.innerHTML=`
    <div class="view-head view-head--row">
      <div><span class="eyebrow">Aprendizaje</span><h1>Prácticas y estudio</h1><p>Un espacio para registrar prácticas, repasar y organizar tus sesiones de aprendizaje.</p></div>
      <a href="#/biblioteca" class="btn btn--warm">Abrir biblioteca</a>
    </div>
    <nav class="study-tabs" aria-label="Secciones de estudio">
      <a class="study-tab ${i==="practicas"?"is-active":""}" href="#/estudio/practicas">Prácticas</a>
      <a class="study-tab ${i==="flashcards"?"is-active":""}" href="#/estudio/flashcards">Flashcards</a>
      <a class="study-tab ${i==="metodos"?"is-active":""}" href="#/estudio/metodos">Métodos de estudio</a>
    </nav>
    <section data-study-content></section>
  `;const a=n.querySelector("[data-study-content]");return i==="practicas"?oM(a):i==="flashcards"?nM(a):(fM(a),()=>{zi&&clearInterval(zi),zi=null})}function fM(n){jt().filter(e=>e.tipo==="resumen-estudio"),n.innerHTML=`
    <div class="study-method-grid">
      <section class="stu-panel">
        <div class="stu-panel__head"><h2 class="h2-inline">Pomodoro</h2><span class="pill" data-pomo-state>${ke.modo==="trabajo"?"Enfoque":"Descanso"}</span></div>
        <p class="muted">Alterna periodos de concentración y pausas. Personaliza la duración de cada ciclo.</p>
        <div class="field-row">
          <div class="field"><label for="pomo-work">Enfoque (min)</label><input id="pomo-work" type="number" min="1" max="180" value="${ke.trabajo}" /></div>
          <div class="field"><label for="pomo-break">Descanso (min)</label><input id="pomo-break" type="number" min="1" max="60" value="${ke.descanso}" /></div>
        </div>
        <div class="pomo-clock" data-pomo-clock>${Hl(fr())}</div>
        <div class="study-actions">
          <button class="btn btn--primary" type="button" data-pomo-toggle>${ke.fin?"Pausar":"Iniciar"}</button>
          <button class="btn btn--ghost" type="button" data-pomo-reset>Reiniciar</button>
          <button class="btn btn--ghost" type="button" data-pomo-switch>Cambiar a ${ke.modo==="trabajo"?"descanso":"enfoque"}</button>
        </div>
        <p class="stu-hint">Al completar un ciclo de enfoque, la sesión se registra en tu historial de estudio.</p>
      </section>

      <section class="stu-panel">
        <div class="stu-panel__head"><h2 class="h2-inline">Cuestionario rápido</h2><span class="pill">Basado en tus flashcards</span></div>
        <p class="muted">Genera preguntas de opción múltiple usando las tarjetas que ya creaste.</p>
        <div class="study-actions"><button class="btn btn--primary" type="button" data-quiz-start>Generar cuestionario</button><span class="stu-hint" data-quiz-status>${Kn().length} tarjetas disponibles</span></div>
        <div data-quiz-area class="quiz-area"><p class="stu-hint">Necesitas al menos dos flashcards con respuesta para generar preguntas.</p></div>
      </section>
    </div>

    <section class="stu-panel study-summary-panel">
      <div class="stu-panel__head"><h2 class="h2-inline">Resúmenes personales</h2><span class="pill">Guardado local y sincronizable</span></div>
      <form data-summary-form>
        <div class="field"><label for="summary-title">Tema</label><input id="summary-title" name="titulo" required maxlength="120" placeholder="Ej. Cuidados de enfermería en neumonía" /></div>
        <div class="field"><label for="summary-body">Resumen</label><textarea id="summary-body" name="contenido" rows="5" required placeholder="Ideas clave, conceptos, relaciones, dudas pendientes…"></textarea></div>
        <button class="btn btn--primary" type="submit">Guardar resumen</button>
      </form>
      <div data-summary-list class="study-summary-list"></div>
    </section>
  `,mM(n),gM(n),vM(n)}function mM(n){const e=n.querySelector("[data-pomo-clock]"),t=n.querySelector("[data-pomo-state]"),i=n.querySelector("[data-pomo-toggle]"),a=n.querySelector("#pomo-work"),s=n.querySelector("#pomo-break"),r=()=>{const c=fr();e.textContent=Hl(c),t.textContent=ke.modo==="trabajo"?"Enfoque":"Descanso",i.textContent=ke.fin?"Pausar":"Iniciar"},o=()=>{zi&&clearInterval(zi),zi=null},l=()=>{o(),ke.fin&&(zi=setInterval(()=>{if(!e.isConnected){o();return}const c=fr();if(e.textContent=Hl(c),c<=0){const d=ke.modo;ke.fin=null,d==="trabajo"?(Xu({ms:ke.trabajo*6e4,nota:"Pomodoro · sesión de enfoque",fecha:_p()}),se("Ciclo Pomodoro completado. Tu sesión quedó registrada.","ok"),ke.modo="descanso",ke.restante=ke.descanso*6e4):(se("Pausa completada. Puedes iniciar otro ciclo.","info"),ke.modo="trabajo",ke.restante=ke.trabajo*6e4),o(),r()}},250))};i.addEventListener("click",()=>{ke.fin?(ke.restante=fr(),ke.fin=null,o()):(ke.trabajo=Math.min(180,Math.max(1,Number(a.value)||25)),ke.descanso=Math.min(60,Math.max(1,Number(s.value)||5)),ke.restante<=0&&(ke.restante=(ke.modo==="trabajo"?ke.trabajo:ke.descanso)*6e4),ke.fin=Date.now()+ke.restante,l()),r()}),n.querySelector("[data-pomo-reset]").addEventListener("click",()=>{o(),ke.fin=null,ke.modo="trabajo",ke.trabajo=Math.min(180,Math.max(1,Number(a.value)||25)),ke.descanso=Math.min(60,Math.max(1,Number(s.value)||5)),ke.restante=ke.trabajo*6e4,r()}),n.querySelector("[data-pomo-switch]").addEventListener("click",()=>{o(),ke.fin=null,ke.modo=ke.modo==="trabajo"?"descanso":"trabajo",ke.restante=(ke.modo==="trabajo"?ke.trabajo:ke.descanso)*6e4,r()}),[a,s].forEach(c=>c.addEventListener("change",()=>{ke.trabajo=Math.min(180,Math.max(1,Number(a.value)||25)),ke.descanso=Math.min(60,Math.max(1,Number(s.value)||5)),ke.fin||(ke.restante=(ke.modo==="trabajo"?ke.trabajo:ke.descanso)*6e4,r())})),ke.fin?l():r()}function gM(n){const e=n.querySelector("[data-quiz-area]"),t=n.querySelector("[data-quiz-status]");let i=[],a=0,s=0;const r=()=>Kn().filter(c=>{var d,h;return((d=c.pregunta)==null?void 0:d.trim())&&((h=c.respuesta)==null?void 0:h.trim())});function o(){if(!i.length){e.innerHTML='<p class="stu-hint">No hay suficientes tarjetas válidas. Crea al menos dos desde la pestaña Flashcards.</p>';return}if(a>=i.length){e.innerHTML=`<div class="quiz-feedback"><strong>Cuestionario finalizado</strong><p>Resultado: ${s} de ${i.length} respuestas correctas.</p><button type="button" class="btn btn--ghost btn--sm" data-quiz-again>Intentar otro</button></div>`,e.querySelector("[data-quiz-again]").addEventListener("click",l);return}const c=i[a];e.innerHTML=`
      <div class="quiz-progress">Pregunta ${a+1} de ${i.length}</div>
      <h3>${L(c.pregunta)}</h3>
      <div class="quiz-options">${c.opciones.map((d,h)=>`<button type="button" class="quiz-option" data-answer="${h}">${L(d.texto)}</button>`).join("")}</div>
      <div data-quiz-feedback aria-live="polite"></div>
    `,e.querySelectorAll("[data-answer]").forEach(d=>d.addEventListener("click",()=>{var v;if(e.dataset.answered)return;e.dataset.answered="1";const u=c.opciones[Number(d.dataset.answer)].id===c.id;u&&(s+=1,qu(c.id,{estudiada:!0,repasos:(((v=Kn().find(S=>S.id===c.id))==null?void 0:v.repasos)||0)+1})),d.classList.add(u?"is-correct":"is-wrong");const p=e.querySelector("[data-quiz-feedback]");p.innerHTML=`<p class="quiz-feedback ${u?"is-correct":"is-wrong"}">${u?"Correcto.":"No es correcto."} Respuesta: ${L(c.respuesta)}</p><button type="button" class="btn btn--primary btn--sm" data-quiz-next>${a+1===i.length?"Ver resultado":"Siguiente"}</button>`,p.querySelector("[data-quiz-next]").addEventListener("click",()=>{a+=1,e.dataset.answered="",o()})}))}function l(){const c=r();if(c.length<2){t.textContent=`${c.length} tarjetas válidas`,e.innerHTML='<p class="stu-hint">Agrega al menos dos flashcards con pregunta y respuesta para practicar.</p>';return}i=[...c].sort(()=>Math.random()-.5).slice(0,Math.min(5,c.length)).map(h=>{const u=c.filter(v=>v.id!==h.id).sort(()=>Math.random()-.5).slice(0,3),p=[{id:h.id,texto:h.respuesta},...u.map(v=>({id:v.id,texto:v.respuesta}))].sort(()=>Math.random()-.5);return{id:h.id,pregunta:h.pregunta,respuesta:h.respuesta,opciones:p}}),a=0,s=0,t.textContent=`${i.length} preguntas`,e.dataset.answered="",o()}n.querySelector("[data-quiz-start]").addEventListener("click",l)}function vM(n){const e=n.querySelector("[data-summary-list]"),t=()=>{const i=jt().filter(a=>a.tipo==="resumen-estudio");e.innerHTML=i.length?i.map(a=>{var s;return`
      <article class="study-summary-card"><div><strong>${L(a.titulo)}</strong><small>${L(a.fecha||"")}</small></div>
      <p>${L(((s=a.datos)==null?void 0:s.contenido)||"")}</p><button type="button" class="btn btn--danger-text btn--sm" data-summary-delete="${a.id}">Eliminar</button></article>`}).join(""):'<p class="stu-hint">Todavía no guardaste resúmenes.</p>',e.querySelectorAll("[data-summary-delete]").forEach(a=>a.addEventListener("click",()=>{Xi(a.dataset.summaryDelete),t(),se("Resumen eliminado.","info")}))};n.querySelector("[data-summary-form]").addEventListener("submit",i=>{i.preventDefault();const a=new FormData(i.currentTarget);Ba({tipo:"resumen-estudio",titulo:String(a.get("titulo")||"").trim(),fecha:_p(),datos:{contenido:String(a.get("contenido")||"").trim()}}),i.currentTarget.reset(),t(),se("Resumen guardado.","ok")}),t()}const _M=Object.freeze(Object.defineProperty({__proto__:null,render:pM},Symbol.toStringTag,{value:"Module"}));function bp(n){const e=At();if(!e)return;const t=hn(),i=t.foto||"";n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Mi Perfil Académico</span>
      <h1>Perfil académico</h1>
      <p>La documentación de tu identidad dentro de NurseCore.</p>
    </div>

    <div class="perfil-layout">
      <div class="stu-panel">
        <h2 class="h2-inline">Datos</h2>
        <form id="perfil-form">
          <div class="field">
            <label for="pf-nombre">Nombres</label>
            <input id="pf-nombre" name="nombre" type="text" required value="${L(e.nombre)}" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="pf-universidad">Universidad</label>
              <input id="pf-universidad" name="universidad" type="text" value="${L(t.universidad)}" placeholder="Ej. Universidad Nacional" />
            </div>
            <div class="field">
              <label for="pf-semestre">Semestre</label>
              <input id="pf-semestre" name="semestre" type="text" value="${L(t.semestre)}" placeholder="Ej. 5.º" />
            </div>
          </div>
          <div class="field">
            <label for="pf-codigo">Identificador / código</label>
            <input id="pf-codigo" name="codigo" type="text" value="${L(t.codigo)}" placeholder="Ej. 2024-12345" />
          </div>
          <div class="field">
            <label for="pf-email">Correo (cuenta)</label>
            <input type="text" value="${L(e.email)}" disabled />
          </div>
          <div class="lib-form__actions">
            <button type="submit" class="btn btn--primary">Guardar perfil</button>
          </div>
        </form>
      </div>

      <div class="stu-panel">
        <h2 class="h2-inline">Foto de perfil</h2>
        <div class="perfil-foto">
          ${i?`<img src="${i}" alt="Foto de perfil" />`:`<span class="perfil-foto__placeholder">${L(e.nombre.trim().charAt(0).toUpperCase()||"?")}</span>`}
        </div>
        <div class="field">
          <label for="pf-foto">Subir foto <small>(JPG o PNG)</small></label>
          <input id="pf-foto" name="foto" type="file" accept="image/*" />
        </div>
        ${i?'<p class="stu-hint">La imagen se guarda localmente en tu navegador.</p>':'<p class="stu-hint">Sin foto por ahora. Elige una y guarda el perfil.</p>'}
      </div>
    </div>
  `;let a=i;n.querySelector("#pf-foto").addEventListener("change",s=>{const r=s.target.files&&s.target.files[0];if(!r)return;const o=new FileReader;o.onload=()=>{a=String(o.result||"")},o.readAsDataURL(r)}),n.querySelector("#perfil-form").addEventListener("submit",s=>{s.preventDefault();const r=new FormData(s.currentTarget),o=String(r.get("nombre")||"").trim();if(a&&!a.startsWith("data:image")){se("Formato de foto no válido.","error");return}Yl({universidad:String(r.get("universidad")||"").trim(),semestre:String(r.get("semestre")||"").trim(),codigo:String(r.get("codigo")||"").trim(),foto:a}),o&&o!==e.nombre&&eh(o),se("Perfil actualizado.","ok"),bp(n)})}const bM=Object.freeze(Object.defineProperty({__proto__:null,render:bp},Symbol.toStringTag,{value:"Module"})),yM=[{id:"rn",title:"Recién nacido",sub:"Atención inmediata, valoración neonatal, lactancia y cuidados básicos.",terms:["neonato","recién nacido","neonatal","cordón","lactancia"]},{id:"nino",title:"Niño y adolescente",sub:"Valoración pediátrica, administración segura y educación familiar.",terms:["niño","niña","pediatr","adolescente","vacunación","crecimiento"]},{id:"adulto",title:"Adulto",sub:"Procedimientos generales, cuidados médico-quirúrgicos y urgencias.",terms:["adulto","cateter","sonda","curación","venopunción","quirúrg","presión"]},{id:"mayor",title:"Adulto mayor",sub:"Cuidados integrales, movilidad, prevención de lesiones y funcionalidad.",terms:["adulto mayor","geriatr","dependencia","caídas","movilidad"]}];function xM(n){const e=ya("manual");n.innerHTML=`${Zt("Consulta profesional","Guías de procedimientos","Material organizado por etapa de vida. Consulta la ficha original para revisar su alcance y referencias.")}
    <div class="clinical-grid">${yM.map(t=>{const i=e.filter(a=>{const s=`${a.title} ${(a.tags||[]).join(" ")} ${(a.sections||[]).map(r=>`${r.h} ${r.p}`).join(" ")}`.toLowerCase();return t.terms.some(r=>s.includes(r))});return`<section class="clinical-card"><span class="eyebrow">Etapa de vida</span><h2>${L(t.title)}</h2><p>${L(t.sub)}</p>
        ${i.length?`<ul class="clinical-link-list">${i.map(a=>`<li><a href="#/biblioteca/ver/${encodeURIComponent(a.id)}">${L(a.title)} →</a></li>`).join("")}</ul>`:'<p class="muted">No se encontraron fichas específicas para esta etapa en la biblioteca actual.</p>'}
      </section>`}).join("")}</div>
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Biblioteca completa de procedimientos</h2><a class="stu-inline-link" href="#/biblioteca">Abrir biblioteca →</a></div><p class="muted">${e.length} guías o manuales disponibles en el contenido local.</p><div class="clinical-link-list">${e.map(t=>`<a href="#/biblioteca/ver/${encodeURIComponent(t.id)}">${L(t.title)} →</a>`).join("")}</div></section>
    ${Kt("La clasificación por etapa de vida es orientativa y depende del contenido disponible. Antes de ejecutar un procedimiento, verifica indicaciones, contraindicaciones, competencias y protocolo institucional.")}`}const SM=Object.freeze(Object.defineProperty({__proto__:null,render:xM},Symbol.toStringTag,{value:"Module"}));function MM(n){const e=ya("nanda"),t=ya("noc"),i=ya("nic"),a=()=>{const s=zr("pae"),r=n.querySelector("[data-pae-list]");r&&(r.innerHTML=qS(s,"Aún no has guardado planes de cuidados."),Tc(n,a))};n.innerHTML=`${Zt("Proceso de Atención de Enfermería","PAE · NANDA, NOC y NIC","Construye y conserva un plan de cuidados relacionando valoración, diagnóstico, resultados e intervenciones.")}
    <form class="stu-panel clinical-form" data-pae-form>
      <div class="field-row"><div class="field"><label for="pae-paciente">Identificador o iniciales del paciente</label><input id="pae-paciente" name="paciente" maxlength="80" placeholder="Evita datos identificativos innecesarios"></div><div class="field"><label for="pae-fecha">Fecha</label><input id="pae-fecha" name="fecha" type="date" value="${ei()}" required></div></div>
      <div class="field"><label for="pae-valoracion">Valoración / datos relevantes</label><textarea id="pae-valoracion" name="valoracion" rows="3" required placeholder="Datos subjetivos y objetivos relevantes…"></textarea></div>
      <div class="field"><label for="pae-nanda">Diagnóstico NANDA</label><select id="pae-nanda" name="nanda">${No(e)}</select></div>
      <div class="field"><label for="pae-noc">Resultado esperado NOC</label><select id="pae-noc" name="noc">${No(t)}</select></div>
      <div class="field"><label for="pae-indicador">Indicadores / meta / plazo</label><textarea id="pae-indicador" name="indicador" rows="2" placeholder="Indicadores seleccionados y meta acordada…"></textarea></div>
      <div class="field"><label for="pae-nic">Intervención NIC</label><select id="pae-nic" name="nic">${No(i)}</select></div>
      <div class="field"><label for="pae-actividades">Actividades y frecuencia</label><textarea id="pae-actividades" name="actividades" rows="3" placeholder="Actividades concretas, responsable y frecuencia…"></textarea></div>
      <div class="field"><label for="pae-evaluacion">Evaluación</label><textarea id="pae-evaluacion" name="evaluacion" rows="2" placeholder="Respuesta del paciente y revisión del resultado…"></textarea></div>
      <button class="btn btn--primary" type="submit">Guardar plan de cuidados</button>
      <p class="stu-hint">Catálogos locales disponibles: ${e.length} NANDA · ${t.length} NOC · ${i.length} NIC.</p>
    </form>
    <section class="stu-panel"><h2 class="h2-inline">Planes guardados</h2><div data-pae-list></div></section>
    ${Kt("Este formulario ayuda a documentar el razonamiento enfermero; no valida automáticamente la pertinencia ni reemplaza la edición oficial vigente de NANDA-I, NOC o NIC. Los códigos y descripciones deben comprobarse en fuentes autorizadas.")}`,n.querySelector("[data-pae-form]").addEventListener("submit",s=>{s.preventDefault();const r=new FormData(s.currentTarget),o=u=>String(r.get(u)||"").trim(),l=(u,p)=>ya(u).find(v=>v.id===p),c=l("nanda",o("nanda")),d=l("noc",o("noc")),h=l("nic",o("nic"));Hr({tipo:"pae",titulo:`PAE · ${o("paciente")||"Paciente sin identificador"}`,fecha:o("fecha"),datos:{paciente:o("paciente"),valoracion:o("valoracion"),nanda:c?{id:c.id,codigo:c.code,titulo:c.title}:null,noc:d?{id:d.id,codigo:d.code,titulo:d.title}:null,indicador:o("indicador"),nic:h?{id:h.id,codigo:h.code,titulo:h.title}:null,actividades:o("actividades"),evaluacion:o("evaluacion")}}),s.currentTarget.reset(),n.querySelector("#pae-fecha").value=ei(),se("Plan de cuidados guardado.","ok"),a()}),a()}const EM=Object.freeze(Object.defineProperty({__proto__:null,render:MM},Symbol.toStringTag,{value:"Module"})),Fo=[{id:"rn",title:"Recién nacido",note:"Valorar edad gestacional, horas/días de vida, transición neonatal y condiciones perinatales."},{id:"nino",title:"Niño y adolescente",note:"Interpretar frecuencia cardiaca, respiratoria y presión según edad, talla y contexto."},{id:"adulto",title:"Adulto",note:"Valorar tendencias, situación basal, síntomas, tratamiento y contexto clínico."},{id:"mayor",title:"Adulto mayor",note:"Considerar fragilidad, comorbilidades, fármacos, ortostatismo y objetivos individualizados."}],AM=[["FC","lpm"],["FR","rpm"],["PA sistólica","mmHg"],["PA diastólica","mmHg"],["SpO₂","%"],["Temperatura","°C"]];function TM(n){n.innerHTML=`${Zt("Valoración clínica","Signos vitales por etapa de vida","Guía de registro estructurado. La referencia numérica debe ser seleccionada según edad y protocolo clínico.")}
    <div class="clinical-tabs">${Fo.map((i,a)=>`<button class="clinical-tab${a===0?" is-active":""}" type="button" data-stage="${i.id}">${L(i.title)}</button>`).join("")}</div>
    <section class="stu-panel" data-stage-panel></section>
    <section class="stu-panel"><h2 class="h2-inline">Registro de signos vitales</h2><p class="muted">Para registrar un control del paciente utiliza la vista de signos vitales ya integrada.</p><a class="btn btn--primary" href="#/signos-vitales">Abrir registro de pacientes y controles →</a></section>
    ${Kt("No mostramos rangos numéricos universales en esta pantalla para evitar aplicar un valor de adulto a un recién nacido o niño. Consulta tablas institucionales validadas y considera edad gestacional, edad exacta, altitud, dispositivo, estado clínico y método de medición.")}`;let e=Fo[0].id;const t=()=>{const i=Fo.find(a=>a.id===e);n.querySelector("[data-stage-panel]").innerHTML=`<h2>${L(i.title)}</h2><p>${L(i.note)}</p><div class="clinical-vitals-grid">${AM.map(([a,s])=>`<div><span>${L(a)}</span><strong>Registrar según protocolo</strong><small>${L(s)}</small></div>`).join("")}</div><p class="stu-hint">La frecuencia y el método de control deben ajustarse a la condición del paciente y al procedimiento local.</p>`,n.querySelectorAll("[data-stage]").forEach(a=>a.classList.toggle("is-active",a.dataset.stage===e))};n.querySelectorAll("[data-stage]").forEach(i=>i.addEventListener("click",()=>{e=i.dataset.stage,t()})),t()}const wM=Object.freeze(Object.defineProperty({__proto__:null,render:TM},Symbol.toStringTag,{value:"Module"})),Vl=[{id:"soapie",title:"SOAPIE",fields:[["S · Subjetivo","subjetivo"],["O · Objetivo","objetivo"],["A · Análisis / valoración","analisis"],["P · Plan","plan"],["I · Intervención","intervencion"],["E · Evaluación","evaluacion"]]},{id:"signos-registro",title:"Registro de signos vitales",fields:[["Frecuencia cardiaca (lpm)","fc","number"],["Frecuencia respiratoria (rpm)","fr","number"],["Presión sistólica (mmHg)","pas","number"],["Presión diastólica (mmHg)","pad","number"],["SpO₂ (%)","spo2","number"],["Temperatura (°C)","temp","number"],["Observaciones","obs"]]},{id:"balance",title:"Balance hídrico",fields:[["Ingresos (mL)","ingresos","number"],["Egresos (mL)","egresos","number"],["Periodo","periodo"],["Detalle de ingresos / egresos","detalle"]]},{id:"turno",title:"Entrega y recepción de turno",fields:[["Situación actual","situacion"],["Antecedentes relevantes","antecedentes"],["Valoración","valoracion"],["Pendientes y riesgos","pendientes"],["Receptor / responsable","responsable"]]},{id:"nota",title:"Notas de enfermería",fields:[["Nota","nota"]]},{id:"evolucion",title:"Evolución de enfermería",fields:[["Evolución / respuesta","evolucion"],["Cuidados realizados","cuidados"],["Plan / pendientes","pendientes"]]},{id:"checklist",title:"Lista de verificación de procedimientos",fields:[["Procedimiento","procedimiento"],["Identificación y consentimiento","identificacion"],["Higiene de manos y EPP","bioseguridad"],["Material y equipo","material"],["Ejecución según protocolo","ejecucion"],["Evaluación y registro","evaluacion"],["Observaciones","observaciones"]]}],CM=Object.fromEntries(Vl.map(n=>[n.id,n.title]));function RM(n){const e="soapie";n.innerHTML=`${Zt("Registro clínico","Documentación de enfermería","Plantillas de apoyo para elaborar registros estructurados. Selecciona el formato y conserva el registro en tu cuenta.")}
    <div class="clinical-tabs">${Vl.map(s=>`<button class="clinical-tab${s.id===e?" is-active":""}" type="button" data-doc-tab="${s.id}">${L(s.title)}</button>`).join("")}</div>
    <section class="stu-panel"><form data-doc-form><div class="field-row"><div class="field"><label for="doc-paciente">Identificador o iniciales del paciente</label><input id="doc-paciente" name="paciente" maxlength="80" placeholder="Evita datos identificativos innecesarios"></div><div class="field"><label for="doc-fecha">Fecha y hora</label><input id="doc-fecha" name="fecha" type="datetime-local" required></div></div><div data-doc-fields></div><button class="btn btn--primary" type="submit">Guardar documentación</button></form></section>
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Registros guardados</h2><span class="stu-hint">Almacenados en este perfil</span></div><div data-doc-list></div></section>
    ${Kt("No se envía información a una historia clínica oficial. Usa identificadores mínimos en esta herramienta de demostración; protege la confidencialidad y realiza el registro definitivo en el sistema autorizado de tu institución.")}`;let t=e;const i=()=>{const s=Vl.find(r=>r.id===t);n.querySelector("[data-doc-fields]").innerHTML=s.fields.map(([r,o,l="text"])=>`<div class="field"><label for="doc-${o}">${L(r)}</label>${["nota","detalle","observaciones","pendientes","evolucion","cuidados","situacion","antecedentes","valoracion","subjetivo","objetivo","analisis","plan","intervencion","evaluacion"].includes(o)?`<textarea id="doc-${o}" name="${o}" rows="3"></textarea>`:`<input id="doc-${o}" name="${o}" type="${l}" step="any">`}</div>`).join(""),n.querySelectorAll("[data-doc-tab]").forEach(r=>r.classList.toggle("is-active",r.dataset.docTab===t))},a=()=>{const s=zr(t),r=n.querySelector("[data-doc-list]");r.innerHTML=s.length?`<div class="clinical-record-list">${s.map(o=>{var l;return`<article class="clinical-record"><div><strong>${L(o.titulo)}</strong><small>${L(o.fecha||"")}</small></div><p>${L(((l=o.datos)==null?void 0:l.resumen)||Object.entries(o.datos||{}).filter(([c])=>c!=="paciente").map(([c,d])=>`${c}: ${d}`).join(" · ").slice(0,300))}</p><button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-delete-record="${L(o.id)}">Eliminar</button></article>`}).join("")}</div>`:'<div class="lib-empty"><p>No hay registros de este formato.</p></div>',Tc(n,a)};n.querySelectorAll("[data-doc-tab]").forEach(s=>s.addEventListener("click",()=>{t=s.dataset.docTab,i(),a()})),n.querySelector("[data-doc-form]").addEventListener("submit",s=>{var d;s.preventDefault();const r=new FormData(s.currentTarget),o=String(r.get("paciente")||"").trim(),l=String(r.get("fecha")||"").slice(0,10)||ei(),c={};for(const[h,u]of r.entries())h!=="paciente"&&h!=="fecha"&&(c[h]=u===""?null:["number"].includes((d=n.querySelector(`[name="${h}"]`))==null?void 0:d.type)?Number(u):String(u).trim());t==="balance"&&(c.balanceNetoMl=Number(c.ingresos||0)-Number(c.egresos||0)),Hr({tipo:t,titulo:`${CM[t]} · ${o||"Sin identificador"}`,fecha:l,datos:{paciente:o,...c}}),s.currentTarget.reset(),n.querySelector("#doc-fecha").value=yu(),se("Registro guardado.","ok"),a()}),n.querySelector("#doc-fecha").value=yu(),i(),a()}const PM=Object.freeze(Object.defineProperty({__proto__:null,render:RM},Symbol.toStringTag,{value:"Module"})),LM=[["Analgésicos",["paracetamol","acetaminofen","tramadol","morfina","analgesico"]],["Antiinflamatorios (AINE)",["ibuprofeno","naproxeno","diclofenaco","ketorolaco","aine","antiinflamatorio"]],["Antibióticos",["amoxicilina","azitromicina","ceftriaxona","antibiotico","penicilina"]],["Antivirales",["aciclovir","oseltamivir","antiviral"]],["Antiparasitarios",["albendazol","metronidazol","ivermectina","antiparasitario"]],["Antifúngicos",["fluconazol","nistatina","antifungico"]],["Antidepresivos",["sertralina","fluoxetina","antidepresivo"]],["Ansiolíticos",["diazepam","clonazepam","ansiolitico"]],["Antihipertensivos",["losartan","enalapril","amlodipino","antihipertensivo"]],["Anticoagulantes",["warfarina","heparina","apixaban","anticoagulante"]],["Anticonvulsivos",["valproato","carbamazepina","levetiracetam","anticonvulsivo"]],["Antipsicóticos",["risperidona","quetiapina","haloperidol","antipsicotico"]],["Hipolipemiantes",["atorvastatina","simvastatina","hipolipemiante"]],["Diuréticos",["furosemida","hidroclorotiazida","espironolactona","diuretico"]]];function Tu(n){return String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}function DM(n){const e=ya("vademecum"),t=LM.map(([i,a])=>{const s=e.filter(r=>{const o=Tu(`${r.title} ${(r.tags||[]).join(" ")} ${(r.sections||[]).map(l=>`${l.h} ${l.p}`).join(" ")}`);return a.some(l=>o.includes(Tu(l)))});return{name:i,matches:s}});n.innerHTML=`${Zt("Referencia farmacológica","Farmacología","Consulta los grupos terapéuticos y abre las fichas que están disponibles en el vademécum local.")}
    ${Kt("No prescribas ni calcules dosis usando esta clasificación. La indicación depende del diagnóstico, edad, peso, embarazo, función renal/hepática, alergias, interacciones y normativa local. No se han añadido dosis inventadas.")}
    <div class="clinical-grid">${t.map(i=>`<section class="clinical-card"><h2>${L(i.name)}</h2><span class="pill">${i.matches.length} ficha(s) local(es)</span>${i.matches.length?`<ul class="clinical-link-list">${i.matches.map(a=>`<li><a href="#/biblioteca/ver/${encodeURIComponent(a.id)}">${L(a.title)} →</a></li>`).join("")}</ul>`:'<p class="muted">Grupo identificado; todavía no hay fichas locales verificadas.</p>'}</section>`).join("")}</div>
    <section class="stu-panel"><h2 class="h2-inline">Vademécum completo</h2><p class="muted">${e.length} fichas disponibles.</p><div class="clinical-link-list">${e.map(i=>`<a href="#/biblioteca/ver/${encodeURIComponent(i.id)}">${L(i.title)} →</a>`).join("")}</div><a href="#/biblioteca" class="btn btn--ghost btn--sm">Abrir biblioteca completa</a></section>`}const IM=Object.freeze(Object.defineProperty({__proto__:null,render:DM},Symbol.toStringTag,{value:"Module"})),NM=[["Afasia","Alteración de la capacidad para producir o comprender lenguaje."],["Anamnesis","Entrevista para recoger antecedentes y datos de salud."],["Anuria","Ausencia o producción prácticamente nula de orina; requiere valoración clínica."],["Cianosis","Coloración azulada de piel o mucosas asociada a alteración de oxigenación o perfusión."],["Disnea","Sensación subjetiva de dificultad respiratoria."],["Edema","Acumulación de líquido en el espacio intersticial."],["Hematemesis","Vómito con sangre."],["Hematuria","Presencia de sangre en la orina."],["Hipoxemia","Disminución del oxígeno en sangre arterial."],["Ictericia","Coloración amarillenta de piel y mucosas por aumento de bilirrubina."],["Isquemia","Disminución del flujo sanguíneo a un tejido."],["Oliguria","Disminución del volumen urinario."],["Perfusión","Paso de sangre a través de los tejidos y capilares."],["Taquipnea","Aumento de la frecuencia respiratoria respecto del rango esperado."],["Triage / triaje","Proceso de priorización según gravedad y urgencia."]],UM=[["FC","Frecuencia cardiaca"],["FR","Frecuencia respiratoria"],["PA","Presión arterial"],["SpO₂","Saturación periférica de oxígeno"],["T°","Temperatura"],["VO","Vía oral"],["IV","Intravenosa"],["IM","Intramuscular"],["SC","Subcutánea"],["NPO","Nada por vía oral (uso frecuente en ciertos entornos; confirmar orden vigente)"],["PRN","Según necesidad; debe acompañarse de indicación clara"],["EVA","Escala visual analógica del dolor"],["EPP","Equipo de protección personal"],["RCP","Reanimación cardiopulmonar"],["BH","Balance hídrico: registro de ingresos y egresos de líquidos"]];function FM(n){n.innerHTML=`${Zt("Consulta rápida","Terminología y abreviaturas médicas","Glosario básico orientativo. Busca por término o abreviatura.")}
    <section class="stu-panel"><div class="field"><label for="term-search">Buscar</label><input id="term-search" type="search" placeholder="Ej. disnea, FC, intravenosa…"></div><div class="clinical-tabs"><button class="clinical-tab is-active" type="button" data-term-tab="terms">Terminología</button><button class="clinical-tab" type="button" data-term-tab="abbr">Abreviaturas</button></div><div data-term-list></div></section>
    ${Kt("Las abreviaturas pueden variar entre instituciones y algunas son ambiguas o desaconsejadas. Evita abreviaturas no aprobadas y confirma siempre el contexto de una orden clínica.")}`;let e="terms";const t=()=>{const i=(n.querySelector("#term-search").value||"").trim().toLowerCase(),a=(e==="terms"?NM:UM).filter(([s,r])=>`${s} ${r}`.toLowerCase().includes(i));n.querySelector("[data-term-list]").innerHTML=a.length?`<div class="clinical-glossary">${a.map(([s,r])=>`<article><strong>${L(s)}</strong><p>${L(r)}</p></article>`).join("")}</div>`:'<p class="muted">No se encontraron coincidencias.</p>',n.querySelectorAll("[data-term-tab]").forEach(s=>s.classList.toggle("is-active",s.dataset.termTab===e))};n.querySelector("#term-search").addEventListener("input",t),n.querySelectorAll("[data-term-tab]").forEach(i=>i.addEventListener("click",()=>{e=i.dataset.termTab,t()})),t()}const OM=Object.freeze(Object.defineProperty({__proto__:null,render:FM},Symbol.toStringTag,{value:"Module"})),kM=[{title:"Ministerio de Salud del Perú (MINSA)",desc:"Normas técnicas, documentos normativos, alertas y publicaciones oficiales.",url:"https://www.gob.pe/minsa",query:"enfermería norma técnica"},{title:"Biblioteca Virtual en Salud (BVS)",desc:"Literatura científica y recursos de salud para búsquedas bibliográficas.",url:"https://bvsalud.org/",query:"enfermería"},{title:"PubMed",desc:"Base bibliográfica biomédica; filtra por fecha, tipo de estudio y población.",url:"https://pubmed.ncbi.nlm.nih.gov/",query:"nursing"},{title:"Organización Mundial de la Salud (OMS)",desc:"Guías, fichas técnicas y publicaciones internacionales.",url:"https://www.who.int/es",query:"nursing"}];function BM(n){const e=new Date().toLocaleDateString("es-PE",{day:"2-digit",month:"long",year:"numeric"}),t=()=>{const i=n.querySelector("[data-update-list]"),a=zr("resumen-cientifico");i.innerHTML=a.length?`<div class="clinical-record-list">${a.map(s=>{var r,o;return`<article class="clinical-record"><div><strong>${L(s.titulo)}</strong><small>${L(s.fecha||"")}</small></div><p>${L(((r=s.datos)==null?void 0:r.resumen)||"")}</p>${(o=s.datos)!=null&&o.url?`<a href="${L(s.datos.url)}" target="_blank" rel="noopener">Abrir fuente →</a>`:""}<button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-delete-record="${L(s.id)}">Eliminar</button></article>`}).join("")}</div>`:'<p class="muted">Aún no guardaste resúmenes en este dispositivo.</p>',Tc(n,t)};n.innerHTML=`${Zt("Vigilancia del conocimiento","Actualización científica","Accede a fuentes primarias y registra resúmenes propios de artículos, alertas o cambios de protocolo.")}
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Directorio de fuentes</h2><span class="pill">Consulta: ${L(e)}</span></div><p class="muted">La fecha corresponde a la consulta de este directorio; no significa que cada portal haya publicado contenido hoy ni que exista un feed sincronizado.</p><div class="clinical-grid">${kM.map(i=>`<article class="clinical-card"><h3>${L(i.title)}</h3><p>${L(i.desc)}</p><a href="${i.url}" target="_blank" rel="noopener">Visitar fuente →</a><a class="stu-inline-link" href="${i.url}${i.url.includes("pubmed")?"?term=":"?search="}${encodeURIComponent(i.query)}" target="_blank" rel="noopener">Buscar enfermería →</a></article>`).join("")}</div></section>
    <section class="stu-panel"><h2 class="h2-inline">Registrar una lectura o revisión de protocolo</h2><form data-update-form><div class="field"><label for="upd-title">Título del artículo / protocolo</label><input id="upd-title" name="titulo" required maxlength="180"></div><div class="field-row"><div class="field"><label for="upd-type">Tipo</label><select id="upd-type" name="tipo"><option>Artículo</option><option>Revisión de protocolo</option><option>Alerta sanitaria</option><option>Actualización normativa</option></select></div><div class="field"><label for="upd-date">Fecha de lectura</label><input id="upd-date" name="fecha" type="date" value="${ei()}" required></div></div><div class="field"><label for="upd-source">URL de la fuente</label><input id="upd-source" name="url" type="url" placeholder="https://…"></div><div class="field"><label for="upd-summary">Resumen y relevancia clínica</label><textarea id="upd-summary" name="resumen" rows="4" required></textarea></div><button class="btn btn--primary" type="submit">Guardar resumen</button></form></section>
    <section class="stu-panel"><h2 class="h2-inline">Mis resúmenes</h2><div data-update-list></div></section>
    ${Kt("NurseCore no descarga ni valida artículos automáticamente en esta versión. Verifica fecha, diseño, población, limitaciones, conflictos de interés y vigencia del protocolo antes de trasladar conclusiones a la práctica.")}`,n.querySelector("[data-update-form]").addEventListener("submit",i=>{i.preventDefault();const a=new FormData(i.currentTarget);String(a.get("titulo")).trim(),Hr({tipo:"resumen-cientifico",titulo,fecha:String(a.get("fecha")||""),datos:{tipo:String(a.get("tipo")||""),url:String(a.get("url")||""),resumen:String(a.get("resumen")||"").trim()}}),i.currentTarget.reset(),n.querySelector("#upd-date").value=ei(),se("Resumen guardado.","ok"),t()}),t()}const zM=Object.freeze(Object.defineProperty({__proto__:null,render:BM},Symbol.toStringTag,{value:"Module"}));function wu(n,e){const t=new Date(`${n}T12:00:00`),i=new Date(`${e}T12:00:00`);if(Number.isNaN(t.getTime())||Number.isNaN(i.getTime())||i<t)return null;let a=i.getFullYear()-t.getFullYear(),s=i.getMonth()-t.getMonth(),r=i.getDate()-t.getDate();if(r<0){s--;const o=new Date(i.getFullYear(),i.getMonth(),0);r+=o.getDate()}return s<0&&(a--,s+=12),{years:a,months:s,days:r,totalMonths:a*12+s}}function sr(){return"Consultar el cronograma vigente de la NTS CRED del MINSA"}function HM(n){const e=()=>{const i=zr("cred-control"),a=n.querySelector("[data-cred-list]");a.innerHTML=i.length?`<div class="clinical-record-list">${i.map(s=>{var r,o,l,c,d;return`<article class="clinical-record"><div><strong>${L(s.titulo)}</strong><small>${L(s.fecha||"")}</small></div><p>Edad: ${L(((r=s.datos)==null?void 0:r.edad)||"—")} · Peso: ${L(((o=s.datos)==null?void 0:o.peso)||"—")} kg · Talla: ${L(((l=s.datos)==null?void 0:l.talla)||"—")} cm · Seguimiento: ${L(((c=s.datos)==null?void 0:c.frecuencia)||sr())}</p><p>${L(((d=s.datos)==null?void 0:d.observaciones)||"")}</p><button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-remove-cred="${L(s.id)}">Eliminar</button></article>`}).join("")}</div>`:'<p class="muted">No hay controles CRED registrados.</p>',a.querySelectorAll("[data-remove-cred]").forEach(s=>s.addEventListener("click",()=>{Xi(s.dataset.removeCred),e(),se("Control eliminado.","info")}))};n.innerHTML=`${Zt("Atención integral infantil","Control de Crecimiento y Desarrollo (CRED)","Registro de controles, antropometría y seguimiento para niñas y niños.")}
    <section class="stu-panel"><form data-cred-form><div class="field-row"><div class="field"><label for="cred-id">Código / iniciales del niño o niña</label><input id="cred-id" name="identificador" required maxlength="80" placeholder="No uses nombre completo si no es necesario"></div><div class="field"><label for="cred-sexo">Sexo para curvas de crecimiento</label><select id="cred-sexo" name="sexo" required><option value="">Seleccionar</option><option value="f">Femenino</option><option value="m">Masculino</option></select></div></div><div class="field-row"><div class="field"><label for="cred-nac">Fecha de nacimiento</label><input id="cred-nac" name="nacimiento" type="date" required></div><div class="field"><label for="cred-fecha">Fecha del control</label><input id="cred-fecha" name="fecha" type="date" value="${ei()}" required></div></div><div class="field-row"><div class="field"><label for="cred-peso">Peso (kg)</label><input id="cred-peso" name="peso" type="number" min="0.1" step="0.001" required></div><div class="field"><label for="cred-talla">Longitud / talla (cm)</label><input id="cred-talla" name="talla" type="number" min="1" step="0.1" required></div><div class="field"><label for="cred-pc">Perímetro cefálico (cm)</label><input id="cred-pc" name="pc" type="number" min="1" step="0.1"></div></div><div class="field"><label for="cred-desarrollo">Hitos y desarrollo / evaluación</label><textarea id="cred-desarrollo" name="desarrollo" rows="3" placeholder="Registrar hallazgos y evaluación con instrumento oficial…"></textarea></div><div class="field"><label for="cred-orientacion">Consejería y acuerdos con cuidador</label><textarea id="cred-orientacion" name="orientacion" rows="2"></textarea></div><div class="field"><label for="cred-obs">Observaciones / signos de alarma / referencia</label><textarea id="cred-obs" name="observaciones" rows="3"></textarea></div><div class="clinical-result" data-cred-age>Ingresa nacimiento y fecha de control para calcular la edad exacta.</div><button class="btn btn--primary" type="submit">Guardar control CRED</button></form></section>
    <section class="stu-panel"><h2 class="h2-inline">Historial de controles</h2><div data-cred-list></div></section>
    <section class="stu-panel"><h2 class="h2-inline">Referencias oficiales</h2><p>La Norma Técnica de Salud para el Control del Crecimiento y Desarrollo de la Niña y el Niño Menores de 12 Años se aprobó mediante NTS N.° 238-MINSA/DGIESP-2025. Revisa el documento íntegro y sus anexos para protocolos, periodicidad, evaluación y derivación.</p><a href="https://www.gob.pe/institucion/minsa/noticias/1373070-minsa-aprueba-nueva-norma-tecnica-para-el-control-del-crecimiento-y-desarrollo-de-ninas-y-ninos-menores-de-12-anos" target="_blank" rel="noopener">Consultar información del MINSA →</a></section>
    ${Kt("Este módulo guarda medidas ingresadas y muestra una orientación general de periodicidad; no calcula percentiles, puntuaciones Z, diagnósticos nutricionales ni hitos estandarizados. La valoración debe realizarse con las curvas e instrumentos oficiales según edad y sexo, así como con la NTS vigente.")}`;const t=()=>{const i=wu(n.querySelector("#cred-nac").value,n.querySelector("#cred-fecha").value),a=n.querySelector("[data-cred-age]");if(!i){a.textContent="Verifica fecha de nacimiento y control.";return}const s=`${i.years} años, ${i.months} meses y ${i.days} días`;a.textContent=`Edad al control: ${s}. Cronograma: ${sr()}.`,a.dataset.age=s,a.dataset.frequency=sr()};["#cred-nac","#cred-fecha"].forEach(i=>n.querySelector(i).addEventListener("change",t)),n.querySelector("[data-cred-form]").addEventListener("submit",i=>{i.preventDefault(),t();const a=new FormData(i.currentTarget),s=wu(a.get("nacimiento"),a.get("fecha"));if(!s||s.years>=12){se("El módulo registra controles hasta antes de cumplir 12 años; revisa el rango CRED.","warn");return}const r=`${s.years} años, ${s.months} meses y ${s.days} días`;Hr({tipo:"cred-control",titulo:`CRED · ${String(a.get("identificador"))}`,fecha:String(a.get("fecha")),datos:{identificador:String(a.get("identificador")),sexo:String(a.get("sexo")),nacimiento:String(a.get("nacimiento")),edad:r,peso:Number(a.get("peso")),talla:Number(a.get("talla")),pc:a.get("pc")?Number(a.get("pc")):null,desarrollo:String(a.get("desarrollo")||""),orientacion:String(a.get("orientacion")||""),observaciones:String(a.get("observaciones")||""),frecuencia:sr()}}),i.currentTarget.reset(),n.querySelector("#cred-fecha").value=ei(),t(),se("Control CRED guardado.","ok"),e()}),t(),e()}const VM=Object.freeze(Object.defineProperty({__proto__:null,render:HM},Symbol.toStringTag,{value:"Module"}));function $M(n){const e=an();n.innerHTML=`${Zt("Atención clínica","Kardex de enfermería","Registros organizados por paciente y horario. Selecciona un paciente para ver o crear su Kardex.")}
    <div class="field-row">
      <div class="field"><label for="kardex-paciente">Paciente (HC o nombre)</label>
        <select id="kardex-paciente"><option value="">— Selecciona —</option>${e.map(a=>`<option value="${L(a.id)}">${L([a.nombres,a.apellidoPaterno,a.apellidoMaterno].filter(Boolean).join(" "))} · HC ${L(a.hc)}</option>`).join("")}</select></div>
      <div class="field"><button class="btn btn--primary" type="button" id="kardex-nuevo">+ Nuevo registro</button></div>
    </div>
    <div id="kardex-list"></div>
    ${Kt("El Kardex es un registro de apoyo. Las prescripciones y validaciones clínicas deben realizarse conforme a la normativa institucional.")}`;const t=n.querySelector("#kardex-list"),i=()=>{const a=n.querySelector("#kardex-paciente").value,s=jt().filter(r=>{var o;return r.tipo==="kardex"&&(!a||((o=r.datos)==null?void 0:o.patientId)===a)});if(!s.length){t.innerHTML='<div class="lib-empty"><p>No hay registros de Kardex para este paciente.</p></div>';return}t.innerHTML=`<div class="clinical-record-list">${s.map(r=>`
      <article class="clinical-record">
        <div><strong>${L(r.titulo)}</strong><small>${L(r.fecha||"")}</small></div>
        <p>${L(Object.entries(r.datos||{}).filter(([o])=>o!=="patientId").map(([o,l])=>`${o}: ${l}`).join(" · ").slice(0,400))}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(r.id)}">Eliminar</button>
      </article>`).join("")}</div>`,t.querySelectorAll("[data-del]").forEach(r=>r.addEventListener("click",()=>{Xi(r.dataset.del),se("Registro eliminado.","info"),i()}))};n.querySelector("#kardex-paciente").addEventListener("change",i),n.querySelector("#kardex-nuevo").addEventListener("click",async()=>{const a=n.querySelector("#kardex-paciente").value;if(!a){se("Selecciona un paciente primero.","error");return}const s=an().find(l=>l.id===a),r=prompt("Título del registro (ej. Kardex ingreso):");if(!r)return;const o={patientId:a,servicio:prompt("Servicio:",(s==null?void 0:s.servicio)||"")||"",medicamento:prompt("Medicamento:","")||"",dosis:prompt("Dosis prescrita:","")||"",via:prompt("Vía:","")||"",frecuencia:prompt("Frecuencia:","")||"",horario:prompt("Horario:","")||"",intervenciones:prompt("Intervenciones:","")||"",alergias:(s==null?void 0:s.alergias)||"",dieta:prompt("Dieta:","")||"",observaciones:prompt("Observaciones:","")||""};Ba({tipo:"kardex",titulo:`${r} · ${[s==null?void 0:s.nombres,s==null?void 0:s.apellidoPaterno].filter(Boolean).join(" ")}`,fecha:new Date().toISOString().slice(0,10),datos:o}),se("Kardex guardado.","ok"),i()}),i()}const GM=Object.freeze(Object.defineProperty({__proto__:null,render:$M},Symbol.toStringTag,{value:"Module"}));function qM(n){const e=an();n.innerHTML=`${Zt("Salud infantil / atención","Vacunación por paciente","Historial y próximas dosis. Los registros se guardan por cuenta.")}
    <div class="field-row">
      <div class="field"><label for="vac-paciente">Paciente</label><select id="vac-paciente"><option value="">— Selecciona —</option>${e.map(a=>`<option value="${L(a.id)}">${L([a.nombres,a.apellidoPaterno].filter(Boolean).join(" "))} · HC ${L(a.hc)}</option>`).join("")}</select></div>
      <div class="field"><button class="btn btn--primary" type="button" id="vac-nuevo">+ Registrar vacuna</button></div>
    </div>
    <div id="vac-list"></div>
    <div class="notice notice--copy"><strong>Fuentes oficiales:</strong> consulta los esquemas del MINSA en <a href="https://minsadigital.minsa.gob.pe/login#/auth" target="_blank" rel="noopener">MINSA Digital</a> y <a href="https://sihce.minsa.gob.pe/login/accounts/login/" target="_blank" rel="noopener">SIHCE</a>. No existe integración automática sin API/autorización oficial.</div>
    ${Kt()}`;const t=n.querySelector("#vac-list"),i=()=>{const a=n.querySelector("#vac-paciente").value,s=jt().filter(r=>{var o;return r.tipo==="vacunacion"&&(!a||((o=r.datos)==null?void 0:o.patientId)===a)});if(!s.length){t.innerHTML='<div class="lib-empty"><p>No hay vacunas registradas.</p></div>';return}t.innerHTML=`<div class="clinical-record-list">${s.map(r=>`
      <article class="clinical-record">
        <div><strong>${L(r.titulo)}</strong><small>${L(r.fecha||"")}</small></div>
        <p>${L(Object.entries(r.datos||{}).filter(([o])=>o!=="patientId").map(([o,l])=>`${o}: ${l}`).join(" · ").slice(0,400))}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(r.id)}">Eliminar</button>
      </article>`).join("")}</div>`,t.querySelectorAll("[data-del]").forEach(r=>r.addEventListener("click",()=>{Xi(r.dataset.del),se("Eliminado.","info"),i()}))};n.querySelector("#vac-paciente").addEventListener("change",i),n.querySelector("#vac-nuevo").addEventListener("click",()=>{const a=n.querySelector("#vac-paciente").value;if(!a){se("Selecciona un paciente.","error");return}const s=an().find(u=>u.id===a),r=prompt("Vacuna aplicada:");if(!r)return;const o=prompt("Fecha de aplicación (AAAA-MM-DD):",new Date().toISOString().slice(0,10))||new Date().toISOString().slice(0,10),l=prompt("Lote:","")||"",c=prompt("Establecimiento:","")||"",d=prompt("Observaciones:","")||"",h=prompt("Próxima dosis (AAAA-MM-DD):","")||"";Ba({tipo:"vacunacion",titulo:`${r} · ${[s==null?void 0:s.nombres,s==null?void 0:s.apellidoPaterno].filter(Boolean).join(" ")}`,fecha:o,datos:{patientId:a,vacuna:r,fechaAplicacion:o,lote:l,establecimiento:c,observaciones:d,proximaDosis:h}}),se("Vacuna registrada.","ok"),i()}),i()}const WM=Object.freeze(Object.defineProperty({__proto__:null,render:qM},Symbol.toStringTag,{value:"Module"}));function XM(n){n.innerHTML=`${Zt("Organización","Recordatorios y notificaciones","Alertas vinculadas a pacientes, medicamentos y agenda.")}
    <div class="field-row">
      <div class="field"><label for="rec-titulo">Título</label><input id="rec-titulo" type="text" placeholder="Ej. Administrar medicamento X"></div>
      <div class="field"><label for="rec-fecha">Fecha</label><input id="rec-fecha" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
      <div class="field"><label for="rec-hora">Hora</label><input id="rec-hora" type="time" value="08:00"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="rec-prioridad">Prioridad</label><select id="rec-prioridad"><option value="normal">Normal</option><option value="alta">Alta</option><option value="critica">Crítica</option></select></div>
      <div class="field"><label for="rec-paciente">Paciente (opcional)</label><select id="rec-paciente"><option value="">—</option>${an().map(i=>`<option value="${L(i.id)}">${L([i.nombres,i.apellidoPaterno].filter(Boolean).join(" "))}</option>`).join("")}</select></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="rec-add">+ Agregar</button></div>
    </div>
    <div class="field"><label for="rec-detalle">Detalle</label><textarea id="rec-detalle" rows="2" placeholder="Detalle del recordatorio"></textarea></div>
    <div id="rec-list"></div>
    ${Kt("Las notificaciones del navegador requieren permiso. No sustituyen protocolos institucionales.")}`;const e=n.querySelector("#rec-list"),t=()=>{const i=jt().filter(a=>a.tipo==="recordatorio");if(!i.length){e.innerHTML='<div class="lib-empty"><p>No hay recordatorios.</p></div>';return}e.innerHTML=`<div class="clinical-record-list">${i.map(a=>{var s,r,o;return`
      <article class="clinical-record">
        <div><strong>${L(a.titulo)}</strong><small>${L(a.fecha||"")} ${L(((s=a.datos)==null?void 0:s.hora)||"")} · ${L(((r=a.datos)==null?void 0:r.prioridad)||"normal")}</small></div>
        <p>${L(((o=a.datos)==null?void 0:o.detalle)||"")}</p>
        <div class="lib-form__actions">
          <button class="btn btn--ghost btn--sm" type="button" data-done="${L(a.id)}">Completado</button>
          <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(a.id)}">Eliminar</button>
        </div>
      </article>`}).join("")}</div>`,e.querySelectorAll("[data-del]").forEach(a=>a.addEventListener("click",()=>{Xi(a.dataset.del),se("Eliminado.","info"),t()})),e.querySelectorAll("[data-done]").forEach(a=>a.addEventListener("click",()=>{se("Marcado como completado.","ok")}))};n.querySelector("#rec-add").addEventListener("click",()=>{const i=n.querySelector("#rec-titulo").value.trim();if(!i){se("El título es obligatorio.","error");return}const a=n.querySelector("#rec-fecha").value,s=n.querySelector("#rec-hora").value,r=n.querySelector("#rec-prioridad").value,o=n.querySelector("#rec-paciente").value,l=n.querySelector("#rec-detalle").value.trim();Ba({tipo:"recordatorio",titulo:i,fecha:a,datos:{hora:s,prioridad:r,paciente:o,detalle:l,completado:!1}}),se("Recordatorio guardado.","ok"),n.querySelector("#rec-titulo").value="",n.querySelector("#rec-detalle").value="",t(),"Notification"in window&&Notification.permission==="granted"?new Notification(i,{body:l||"Recordatorio NurseCore"}):"Notification"in window&&Notification.permission!=="denied"&&Notification.requestPermission()}),t()}const jM=Object.freeze(Object.defineProperty({__proto__:null,render:XM},Symbol.toStringTag,{value:"Module"}));function YM(n){n.innerHTML=`${Zt("Inteligencia artificial","NurseCore AI","Asistente clínico de apoyo. No sustituye al profesional ni genera prescripciones autónomas.")}
    <div class="notice notice--copy"><strong>Privacidad:</strong> no envíes datos identificables de pacientes. El servicio requiere configuración de API en el servidor.</div>
    <div class="clinical-form">
      <div class="field"><label for="ai-prompt">Consulta</label><textarea id="ai-prompt" rows="4" placeholder="Ej. Diferencias entre diagnósticos NANDA para dolor agudo y crónico..."></textarea></div>
      <div class="field-row">
        <div class="field"><label for="ai-mode">Modo</label><select id="ai-mode"><option value="asistente">Asistente clínico</option><option value="pae">Apoyo PAE</option><option value="caso">Caso simulado</option></select></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="ai-send">Consultar</button></div>
      </div>
    </div>
    <div class="stu-panel"><h2 class="h2-inline">Respuesta</h2><div id="ai-response" class="muted">Sin consultas aún.</div></div>
    ${Kt("La IA puede cometer errores. Verifica con fuentes oficiales y tu criterio profesional.")}`,n.querySelector("#ai-send").addEventListener("click",async()=>{const e=n.querySelector("#ai-prompt").value.trim();if(!e){se("Escribe una consulta.","error");return}const t=n.querySelector("#ai-mode").value,i=n.querySelector("#ai-response");i.textContent="Consultando...";try{const a=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:e,mode:t})}),s=await a.json().catch(()=>({}));if(!a.ok){i.innerHTML=`<p class="muted">${L(s.error||"El servicio de IA necesita configuración (OPENAI_API_KEY) en el servidor.")}</p>`;return}i.innerHTML=`<p>${L(s.answer||"Sin respuesta.")}</p>${s.source?`<p class="stu-hint">Fuente: ${L(s.source)}</p>`:""}`}catch{i.innerHTML='<p class="muted">No se pudo conectar con el servidor. Modo offline: servicio de IA no disponible.</p>'}})}const ZM=Object.freeze(Object.defineProperty({__proto__:null,render:YM},Symbol.toStringTag,{value:"Module"}));function KM(n){n.innerHTML=`${Zt("Medicamentos","Inventario de medicamentos","Control de existencias, lotes y vencimientos.")}
    <div class="field-row">
      <div class="field"><label for="inv-nombre">Medicamento</label><input id="inv-nombre" type="text" placeholder="Nombre"></div>
      <div class="field"><label for="inv-cant">Cantidad</label><input id="inv-cant" type="number" min="0" value="0"></div>
      <div class="field"><label for="inv-lote">Lote</label><input id="inv-lote" type="text"></div>
      <div class="field"><label for="inv-venc">Vencimiento</label><input id="inv-venc" type="date"></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="inv-add">+ Registrar</button></div>
    </div>
    <div id="inv-list"></div>
    ${Kt("Inventario de apoyo; no sustituye el control institucional.")}`;const e=n.querySelector("#inv-list"),t=()=>{const i=jt().filter(a=>a.tipo==="inventario");if(!i.length){e.innerHTML='<div class="lib-empty"><p>No hay medicamentos en inventario.</p></div>';return}e.innerHTML=`<div class="clinical-record-list">${i.map(a=>{var s,r,o;return`
      <article class="clinical-record">
        <div><strong>${L(a.titulo)}</strong><small>Vence: ${L(((s=a.datos)==null?void 0:s.vencimiento)||"—")}</small></div>
        <p>Cantidad: ${L(((r=a.datos)==null?void 0:r.cantidad)??"—")} · Lote: ${L(((o=a.datos)==null?void 0:o.lote)||"—")}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(a.id)}">Eliminar</button>
      </article>`}).join("")}</div>`,e.querySelectorAll("[data-del]").forEach(a=>a.addEventListener("click",()=>{Xi(a.dataset.del),se("Eliminado.","info"),t()}))};n.querySelector("#inv-add").addEventListener("click",()=>{const i=n.querySelector("#inv-nombre").value.trim();if(!i){se("Nombre obligatorio.","error");return}const a=Number(n.querySelector("#inv-cant").value||0),s=n.querySelector("#inv-lote").value.trim(),r=n.querySelector("#inv-venc").value;Ba({tipo:"inventario",titulo:i,fecha:new Date().toISOString().slice(0,10),datos:{nombre:i,cantidad:a,lote:s,vencimiento:r}}),se("Registrado.","ok"),n.querySelector("#inv-nombre").value="",t()}),t()}const JM=Object.freeze(Object.defineProperty({__proto__:null,render:KM},Symbol.toStringTag,{value:"Module"})),yp=new Set(["/inicio","/biblioteca","/biblioteca/ver","/anatomia","/calculadora","/calculadoras-clinicas","/casos","/simulador-casos","/estudio","/estado-animo","/perfil","/cuenta","/configuracion","/sobre-nosotros","/nursecore-ai"]),xp=new Set(["/inicio","/biblioteca","/biblioteca/ver","/guias","/pae","/signos-etapas","/signos-vitales","/documentacion","/farmacologia","/terminologia","/calculadoras-clinicas","/actualizacion","/cred","/cuenta","/configuracion","/preferencias","/sobre-nosotros","/kardex","/vacunacion","/recordatorios","/nursecore-ai","/inventario"]);function QM(n){return n&&n.rol==="estudiante"?yp:xp}const $l={"/inicio":"Panel","/biblioteca":"Biblioteca","/anatomia":"Anatomía","/calculadora":"Calculadoras","/calculadoras":"Calculadoras","/casos":"Casos clínicos","/simulador-casos":"Simulador de casos clínicos","/estudio":"Prácticas y estudio","/estado-animo":"State of mind","/perfil":"Mi perfil","/cuenta":"Mi cuenta","/configuracion":"Configuración","/signos-vitales":"Signos vitales","/guias":"Guías de procedimientos","/pae":"Proceso de Atención de Enfermería","/signos-etapas":"Signos vitales por etapa","/documentacion":"Documentación de enfermería","/farmacologia":"Farmacología","/terminologia":"Terminología médica","/calculadoras-clinicas":"Calculadoras clínicas","/actualizacion":"Actualización científica","/cred":"Control CRED","/kardex":"Kardex de enfermería","/vacunacion":"Vacunación","/recordatorios":"Recordatorios","/nursecore-ai":"NurseCore AI","/inventario":"Inventario de medicamentos","/preferencias":"Personalización","/sobre-nosotros":"Sobre nosotros"};let ma=null,Hi=!1;function eE(){const e=((window.location.hash||"").replace(/^#/,"")||"/inicio").split("/").filter(Boolean);if(!e.length)return{path:"/inicio",params:{}};const t=`/${e[0]}`;return t==="/biblioteca"&&e[1]==="ver"?{path:"/biblioteca/ver",params:{id:e[2]||""}}:t==="/estudio"?{path:"/estudio",params:{tab:e[1]||"practicas"}}:t==="/practicas"?{path:"/estudio",params:{tab:"practicas"}}:t==="/flashcards"?{path:"/estudio",params:{tab:"flashcards"}}:{path:t,params:{}}}function tE(n,e){if(e&&e.rol==="estudiante"){const i={"/inicio":mg,"/biblioteca":od,"/biblioteca/ver":od,"/anatomia":HS,"/calculadora":Uo,"/calculadoras":Uo,"/calculadoras-clinicas":Uo,"/casos":JS,"/simulador-casos":eM,"/estudio":_M,"/estado-animo":sM,"/perfil":bM,"/configuracion":jr,"/cuenta":td};if(i[n.path])return i[n.path]}return{"/inicio":_m,"/biblioteca":Kc,"/biblioteca/ver":Kc,"/signos-vitales":jm,"/guias":SM,"/pae":EM,"/signos-etapas":wM,"/documentacion":PM,"/farmacologia":IM,"/terminologia":OM,"/calculadoras-clinicas":WS,"/actualizacion":zM,"/cred":VM,"/kardex":GM,"/inventario":JM,"/vacunacion":WM,"/recordatorios":jM,"/nursecore-ai":ZM,"/cuenta":td,"/configuracion":jr,"/preferencias":jr,"/sobre-nosotros":Qm,"/login":fm}[n.path]||null}function nE(){Hi=!1}function bs(n){window.location.hash===`#${n}`?Pr():window.location.hash=n}function Pr(){xi();const{path:n,params:e}=eE(),t=At(),i=QM(t),a=tE({path:n},t);if((yp.has(n)||xp.has(n))&&!t){window.location.hash="/login";return}if(n==="/login"&&t){window.location.hash="/inicio";return}if(t&&!i.has(n)){window.location.hash="/inicio";return}if(!a){window.location.hash=t?"/inicio":"/login";return}if(ma){try{ma()}catch(l){console.error(l)}ma=null}const s=document.getElementById("app");if(n==="/sobre-nosotros"&&t){s.className="app app--fullscreen",s.innerHTML="";const l=document.createElement("div");l.id="fs-view",s.appendChild(l),Hi=!1,ma=a.render(l),l.classList.add("route-in")}else if((n==="/login"||n==="/sobre-nosotros")&&!t){s.className="app",s.innerHTML="";const l=document.createElement("div");l.id="fs-view",s.appendChild(l),Hi=!1,ma=a.render(l),l.classList.add("route-in")}else{s.className="app",Hi?rE(t):(sE(t),oE());const l=document.getElementById("view");Hi=!0,ma=a.render(l,e),am(l),nm(l),l.classList.remove("route-in"),l.offsetWidth,l.classList.add("route-in"),window.scrollTo(0,0)}const r=n==="/biblioteca/ver"?"/biblioteca":n;document.querySelectorAll(".app-nav__link").forEach(l=>{l.classList.toggle("active",(l.getAttribute("data-route")||"")===r)});const o=document.getElementById("topbar-title");o&&$l[r]&&(o.textContent=$l[r])}function dt(n){const e={inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',biblioteca:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',signos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',nosotros:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7.5 18a4.6 4.6 0 0 1 9 0"/></svg>',anatomia:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V20"/><path d="M12 9c-2.5 0-4.5.8-6 2.4"/><path d="M12 9c2.5 0 4.5.8 6 2.4"/><path d="M12 15c-3 0-5.5.8-7 2.4"/><path d="M12 15c3 0 5.5.8 7 2.4"/></svg>',calculadora:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>',casos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3.5 3.5-2.3-2.3Z"/><path d="m9.5 14.5 4-4"/></svg>',flashcards:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M9 3v18"/></svg>',estado:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="15.5" cy="10" r="1"/><path d="M8.5 15a4.2 4.2 0 0 0 7 0"/></svg>',perfil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',practicas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.6 2.6"/><path d="M9.5 2.5h5M12 2.5v3.5M18.6 5.9 20.4 4.1"/></svg>',config:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a1.5 1.5 0 0 1 3 .1 9 9 0 0 1 4 2.3A1.5 1.5 0 0 1 19.6 8 9 9 0 0 1 21 12a9 9 0 0 1-1.4 4A1.5 1.5 0 0 1 19 19.6a9 9 0 0 1-4 2.3 1.5 1.5 0 0 1-3-3V3Z" opacity="0"/><circle cx="12" cy="12" r="3"/><path d="M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M2 12h2M20 12h2M4.9 19.1 3.5 20.5M20.5 3.5l-1.4 1.4"/></svg>'};return e[n]||e.inicio}function iE(n){return n&&n.rol==="estudiante"?[{section:"Aprendizaje"},{route:"/inicio",label:"Panel",icon:dt("inicio")},{route:"/estudio",label:"Centro de Estudio",icon:dt("practicas")},{route:"/casos",label:"Casos clínicos",icon:dt("casos")},{route:"/simulador-casos",label:"Simulador de casos",icon:dt("casos")},{route:"/calculadora",label:"Calculadoras",icon:dt("calculadora")},{section:"Exploración"},{route:"/anatomia",label:"Anatomía 3D",icon:dt("anatomia")},{route:"/biblioteca",label:"Biblioteca",icon:dt("biblioteca")},{section:"Bienestar"},{route:"/estado-animo",label:"State of mind",icon:dt("estado")},{section:"Inteligencia artificial"},{route:"/nursecore-ai",label:"NurseCore AI",icon:dt("casos")},{section:"Información"},{route:"/sobre-nosotros",label:"Sobre nosotros",icon:dt("nosotros")}]:[{section:"Atención clínica"},{route:"/inicio",label:"Panel",icon:dt("inicio")},{route:"/signos-vitales",label:"Pacientes y controles",icon:dt("signos"),em:"EN11"},{route:"/kardex",label:"Kardex de enfermería",icon:dt("practicas")},{route:"/pae",label:"PAE · NANDA/NOC/NIC",icon:dt("casos")},{route:"/documentacion",label:"Documentación clínica",icon:dt("biblioteca")},{section:"Medicamentos"},{route:"/farmacologia",label:"Vademécum",icon:dt("biblioteca")},{route:"/inventario",label:"Inventario",icon:dt("biblioteca")},{section:"Organización"},{route:"/recordatorios",label:"Recordatorios",icon:dt("practicas")},{route:"/actualizacion",label:"Actualización científica",icon:dt("biblioteca")},{section:"Salud infantil"},{route:"/cred",label:"Control CRED",icon:dt("casos")},{route:"/vacunacion",label:"Vacunación",icon:dt("signos")},{section:"Herramientas clínicas"},{route:"/calculadoras-clinicas",label:"Calculadoras",icon:dt("calculadora")},{route:"/signos-etapas",label:"Signos por etapa",icon:dt("signos")},{route:"/terminologia",label:"Terminología",icon:dt("anatomia")},{section:"Biblioteca"},{route:"/guias",label:"Guías clínicas",icon:dt("biblioteca")},{route:"/biblioteca",label:"Biblioteca completa",icon:dt("biblioteca"),em:"EN10"},{section:"Inteligencia artificial"},{route:"/nursecore-ai",label:"NurseCore AI",icon:dt("casos")},{section:"Información"},{route:"/sobre-nosotros",label:"Sobre nosotros",icon:dt("nosotros")}]}function aE(n){return n.map(e=>e.section?(e.section,`<div class="app-nav__section">${L(e.section)}</div>`):`
      <a href="#${e.route}" class="app-nav__link" data-route="${e.route}">
        ${e.icon}
        <span>${e.label}</span>
        ${e.em?`<em>${e.em}</em>`:""}
      </a>`).join("")}function sE(n){const e=document.getElementById("app"),t=iE(n);e.innerHTML=`
    <div class="app-shell">
      <aside class="app-sidebar">
        <a href="#/inicio" class="app-brand" aria-label="NurseCore inicio">
          <span class="app-brand__mark" aria-hidden="true">${Nr({animate:!1,showWordmark:!1})}</span>
          <span class="app-brand__name">NurseCore</span>
        </a>

        <nav class="app-nav">
          ${aE(t)}
        </nav>

        <div class="app-sidebar__foot">
          <button class="app-logout" data-action="logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div class="app-main">
        <header class="app-topbar">
          <span class="app-topbar__title" id="topbar-title">${$l["/inicio"]}</span>
          <span class="network-state" id="network-state" aria-live="polite"></span>

          <div class="app-consult">
            <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos…" autocomplete="off" />
            <div class="app-consult__results" hidden></div>
          </div>

          <div class="app-user-menu" id="user-menu">
            <button type="button" class="app-user app-user--trigger" id="user-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-label="Abrir menú de cuenta">
              <span class="app-user__rol">${Uu(n.rol)}</span>
              <span class="app-user__name">${L(n.nombre)}</span>
              <span class="app-user__avatar" aria-hidden="true">${(()=>{const a=hn(),s=a&&a.foto;return s?'<img src="'+L(s)+'" alt="" class="app-user__avatar-img" />':L((n.nombre||"?").trim().charAt(0).toUpperCase())})()}</span>
            </button>
            <div class="app-user-menu__dropdown" id="user-menu-dropdown" role="menu" hidden>
              <button type="button" class="app-user-menu__item" role="menuitem" data-user-menu="cuenta">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
                <span>Mi cuenta</span>
              </button>
              <button type="button" class="app-user-menu__item" role="menuitem" data-user-menu="configuracion">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1 1 0 0 0 .2 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.8.2 1 1 0 0 0-.2.6V21a2 2 0 0 1-4 0v-.1a1 1 0 0 0-1.8-.2 1 1 0 0 0-1.8-.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1 1 0 0 0-.2-1.8 1 1 0 0 0-.6-.2H3a2 2 0 0 1 0-4h.1a1 1 0 0 0 1-.6 1 1 0 0 0-.2-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.8-.2 1 1 0 0 0 .2-.6V3a2 2 0 0 1 4 0v.1a1 1 0 0 0 1 1 1 1 0 0 0 1.8.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0 .2 1.8 1 1 0 0 0 .6.2H21a2 2 0 0 1 0 4h-.1a1 1 0 0 0-1 .6Z"/></svg>
                <span>Configuración</span>
              </button>
              <div class="app-user-menu__sep"></div>
              <button type="button" class="app-user-menu__item app-user-menu__item--danger" role="menuitem" data-user-menu="logout">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </header>

        <main id="view" class="view"></main>
      </div>
    </div>
  `;const i=e.querySelector('[data-action="logout"]');i&&i.addEventListener("click",()=>{nc(),Hi=!1,se("Sesión cerrada. ¡Hasta pronto!","info"),window.location.hash="/login"}),lE(e),Oo(),window.__nursecoreNetworkBound||(window.addEventListener("online",Oo),window.addEventListener("offline",Oo),window.__nursecoreNetworkBound=!0)}function Oo(){const n=document.getElementById("network-state");if(!n)return;const e=typeof navigator>"u"||navigator.onLine;n.textContent=e?"En línea":"Sin internet · modo local",n.classList.toggle("is-offline",!e)}function rE(n=At()){if(!n)return;const e=document.querySelector(".app-user__name"),t=document.querySelector(".app-user__avatar"),i=document.querySelector(".app-user__rol");if(e&&(e.textContent=n.nombre||""),i&&(i.textContent=Uu(n.rol)),t){const a=hn();a&&a.foto?t.innerHTML='<img src="'+L(a.foto)+'" alt="" class="app-user__avatar-img" />':t.textContent=(n.nombre||"?").trim().charAt(0).toUpperCase()}}function oE(){const n=document.getElementById("user-menu-trigger"),e=document.getElementById("user-menu-dropdown"),t=document.getElementById("user-menu");if(!n||!e||!t)return;const i=()=>{e.hidden=!0,n.setAttribute("aria-expanded","false"),t.classList.remove("is-open")},a=()=>{e.hidden=!1,n.setAttribute("aria-expanded","true"),t.classList.add("is-open")};n.addEventListener("click",s=>{s.stopPropagation(),e.hidden?a():i()}),e.addEventListener("click",s=>{const r=s.target.closest("[data-user-menu]");if(!r)return;const o=r.getAttribute("data-user-menu");if(i(),o==="cuenta"){bs("/cuenta");return}if(o==="configuracion"){bs("/configuracion");return}o==="logout"&&(nc(),Hi=!1,se("Sesión cerrada. ¡Hasta pronto!","info"),window.location.hash="/login")}),window.__ncUserMenuBound||(window.__ncUserMenuBound=!0,document.addEventListener("click",s=>{const r=document.getElementById("user-menu"),o=document.getElementById("user-menu-dropdown"),l=document.getElementById("user-menu-trigger");!r||!o||!l||r.contains(s.target)||(o.hidden=!0,l.setAttribute("aria-expanded","false"),r.classList.remove("is-open"))}),document.addEventListener("keydown",s=>{if(s.key!=="Escape")return;const r=document.getElementById("user-menu"),o=document.getElementById("user-menu-dropdown"),l=document.getElementById("user-menu-trigger");!o||o.hidden||(o.hidden=!0,l==null||l.setAttribute("aria-expanded","false"),r==null||r.classList.remove("is-open"),l==null||l.focus())}))}function lE(n){const e=n.querySelector("#quick-search"),t=n.querySelector(".app-consult__results");if(!e||!t)return;function i(){t.hidden=!0,t.innerHTML=""}function a(r){const o=nh(r,"all").slice(0,8),l=(r||"").trim();if(!l){i();return}t.innerHTML="",o.length&&o.forEach(d=>{const h=document.createElement("button");h.type="button",h.className="app-consult__item",h.innerHTML=`
          <span class="app-consult__badge app-consult__badge--${d.type}">${d.code||d.type}</span>
          <span class="app-consult__title">${L(d.title)}</span>
        `,h.addEventListener("click",()=>{Wr(l),e.value="",i(),window.location.hash=`#/biblioteca/ver/${d.id}`}),t.appendChild(h)});const c=document.createElement("a");c.className="app-consult__google",c.href=`https://www.google.com/search?q=${encodeURIComponent(l)}`,c.addEventListener("click",()=>Wr(l)),c.target="_blank",c.rel="noopener",c.innerHTML=`
      <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1.6 4.6c.8.5 1.5 1 2.1 1.6-.3.2-.5.4-.7.7-.8.8-1.8 1.9-2.2 2.9.6.5 1.4.7 2.2.5.4 1.1.7 2.3.8 3.6-.4.6-1 1-1.6 1.3-.2-.4-.4-.8-.5-1.3 0-.9.1-1.9.3-2.8-1.1 1.3-2.1 2.8-2.8 4.4-.6.1-1.2-.1-1.7-.4.3-.3.6-.6.8-.9.9-1.6 1.7-3.3 2.3-5-.6-.5-1.2-.9-1.9-.9-1.7-.1-3.5.3-5.1 1.2-.1-.3-.2-.6-.2-1 .7-.7 1.5-1.3 2.4-1.7 1.9-.9 4-1.2 6-.8Zm-6.9 8.2c.4 1.1.6 2.3.5 3.5-.2.4-.4.8-.7 1.2a6.6 6.6 0 0 1-1.9-4.7c0-.3 0-.7.1-1 .6.4 1.3.7 2 1Z"/></svg>
      <span>Buscar en Google: " ${L(l)} "</span>
    `,t.appendChild(c),t.hidden=!1}let s=null;e.addEventListener("input",()=>{clearTimeout(s),s=setTimeout(()=>a(e.value),120)}),e.addEventListener("focus",()=>{e.value.trim()&&a(e.value)}),document.addEventListener("click",r=>{!t.contains(r.target)&&r.target!==e&&i()}),e.addEventListener("keydown",r=>{r.key==="Escape"&&i(),r.key==="Enter"&&e.value.trim()&&Wr(e.value.trim())})}function L(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function cE(){const n=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,e=document.createElement("div");e.className="nc-splash",e.setAttribute("aria-label","Cargando NurseCore"),e.innerHTML=`<div class="nc-splash__inner">${Nr({animate:!n,showWordmark:!0,size:"lg",showReplay:!1})}</div>`,document.body.appendChild(e),ac(e);const t=n?350:2400;return new Promise(i=>{window.setTimeout(()=>{e.classList.add("is-hiding"),window.setTimeout(()=>{e.remove(),i()},460)},t)})}async function dE(){"serviceWorker"in navigator&&/^https?:$/.test(window.location.protocol)&&navigator.serviceWorker.register("/sw.js").catch(e=>{console.warn("NurseCore offline: no se pudo registrar el Service Worker.",e)});const n=cE();try{await gf()}catch(e){console.warn("initStorage fallback:",e)}try{xi()}catch(e){console.error("applyPrefs error:",e)}try{await kf()||zp()}catch(e){console.error("arranque de datos:",e)}if(window.addEventListener("hashchange",Pr),await n,!window.location.hash)try{const e=At();window.location.hash=e?"/inicio":"/login";return}catch{window.location.hash="/login";return}Pr()}dE();window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{const n=document.documentElement.dataset;n.themePreference==="auto"&&(n.theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")});
