(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function t(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(a){if(a.ep)return;a.ep=!0;const s=t(a);fetch(a.href,s)}})();const pf="nursecore",mf=1,dr="kv";let Ts=null,za=null;const Wn=new Map;function gf(){return Ts||(Ts=new Promise((n,e)=>{const t=indexedDB.open(pf,mf);t.onupgradeneeded=()=>{const i=t.result;i.objectStoreNames.contains(dr)||i.createObjectStore(dr)},t.onsuccess=()=>{za=t.result,za.onversionchange=()=>za&&za.close(),n(za)},t.onerror=()=>e(t.error),t.onblocked=()=>e(new Error("IndexedDB bloqueada"))}),Ts)}function ms(n,e){return gf().then(t=>new Promise((i,a)=>{const s=t.transaction(dr,n),r=s.objectStore(dr),o=e(r);s.oncomplete=()=>i(o),s.onerror=()=>a(s.error),s.onabort=()=>a(s.error)}))}function Na(){return typeof indexedDB<"u"}async function vf(){return Na()?ms("readonly",n=>{const e={};return new Promise((t,i)=>{const a=n.openCursor();a.onsuccess=()=>{const s=a.result;s?(e[s.key]=s.value,s.continue()):t(e)},a.onerror=()=>i(a.error)})}).catch(()=>({})):{}}function _f(n,e){return Wn.set(n,e),Na()?ms("readwrite",t=>t.put(e,n)).catch(()=>{}):Promise.resolve()}function bf(n){return Wn.delete(n),Na()?ms("readwrite",e=>e.delete(n)).catch(()=>{}):Promise.resolve()}function yf(){return Wn.clear(),Na()?ms("readwrite",n=>n.clear()).catch(()=>{}):Promise.resolve()}function _a(n,e=null){return Wn.has(n)?Wn.get(n):e}async function xf(){if(!Na())return;const n=await vf();Object.entries(n).forEach(([e,t])=>Wn.set(e,t))}function fi(n,e){_f(n,e)}function fu(n){bf(n)}function Sf(){return Object.fromEntries(Wn.entries())}function Mf(n){return Wn.clear(),Object.entries(n||{}).forEach(([e,t])=>Wn.set(e,t)),Na()?ms("readwrite",e=>{e.clear(),Object.entries(n||{}).forEach(([t,i])=>e.put(i,t))}).catch(()=>{}):Promise.resolve()}const Rn={users:"nc_users",session:"nc_session"},pu=["perfil","lib","practicas","estudio","evalua","events","flashcards","mood","casos","pacientes","vitals","customLib","clinica"];let Lo=null;function Ef(n){Lo=typeof n=="function"?n:null}function mu(n){if(Lo)try{Lo(n)}catch(e){console.warn("suscriptor de cambios:",e)}}function Gi(n,e){const t=_a(n,void 0);return t??e}function pi(n,e){fi(n,e)}function In(n="id"){return`${n}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`}function gu(n){return`nc_lib_${n}`}function Af(){const n=Gi(Rn.users,[]);if(n.length)return n;const e=[{id:"u-estudiante",nombre:"Estudiante Demo",email:"estudiante@nursecore.pe",password:"1234",rol:"estudiante"},{id:"u-profesional",nombre:"Profesional Demo",email:"profesional@nursecore.pe",password:"1234",rol:"profesional"}];return pi(Rn.users,e),e}function Tr(){return Gi(Rn.users,[])}function vu(n){pi(Rn.users,n)}function Tf({nombre:n,email:e,password:t,rol:i}){const a=Tr(),s=e.trim().toLowerCase();if(!n.trim()||!s||!t)return{ok:!1,error:"Completa todos los campos."};if(a.some(o=>o.email.toLowerCase()===s))return{ok:!1,error:"Ya existe una cuenta con ese correo."};const r={id:In("u"),nombre:n.trim(),email:s,password:t,rol:i};return a.push(r),vu(a),{ok:!0,user:r}}function _u(n,e){const t=Tr(),i=n.trim().toLowerCase(),a=t.find(s=>s.email.toLowerCase()===i&&s.password===e);return a?(pi(Rn.session,{userId:a.id}),{ok:!0,user:a}):{ok:!1,error:"Correo o contraseña incorrectos."}}function bu(){fu(Rn.session)}function Ct(){const n=Gi(Rn.session,null);return n!=null&&n.userId&&Tr().find(e=>e.id===n.userId)||null}function yu(n){return n==="profesional"?"Profesional":"Estudiante"}function Fl(){return{favs:[],recents:[],downloads:[],downloadedTs:{}}}function Zn(){const n=Ct();if(!n)return null;const e=gu(n.id),t={...Fl(),...Gi(e,{})};return{key:e,state:t}}function Ol(n,e){pi(n,e),mu("lib")}function ss(n){const e=Zn();return!!e&&e.state.favs.includes(n)}function xu(n){const e=Zn();if(!e)return;const{favs:t}=e.state;e.state.favs=t.includes(n)?t.filter(i=>i!==n):[n,...t],Ol(e.key,e.state)}function wf(){const n=Zn();return n?n.state.favs:[]}function Cf(n){const e=Zn();e&&(e.state.recents=[n,...e.state.recents.filter(t=>t!==n)].slice(0,12),Ol(e.key,e.state))}function Rf(){const n=Zn();return n?n.state.recents:[]}function Su(n){const e=Zn();e&&(e.state.downloads.includes(n)||(e.state.downloads=[n,...e.state.downloads]),e.state.downloadedTs[n]=Date.now(),Ol(e.key,e.state))}function Pf(){const n=Zn();return n?n.state.downloads:[]}function Do(n){const e=Zn();return!!e&&e.state.downloads.includes(n)}function en(){return tn("pacientes",[])}function Mu(n){It("pacientes",n)}function Eu(n){const e=en();if(n.id){const t=e.findIndex(i=>i.id===n.id);t>=0&&(e[t]={...e[t],...n})}else e.push({...n,id:In("pac")});return Mu(e),e.find(t=>t.id===n.id)}function Lf(n){Mu(en().filter(e=>e.id!==n)),Bl(gs().filter(e=>e.patientId!==n))}function Au(n){const e=String(n||"").trim().toLowerCase();return e?en().find(t=>String(t.hc||"").trim().toLowerCase()===e):null}function gs(){return tn("vitals",[])}function Bl(n){It("vitals",n)}function kl(n){return gs().filter(e=>e.patientId===n).sort((e,t)=>`${t.fecha} ${t.hora}`.localeCompare(`${e.fecha} ${e.hora}`))}function Tu(n){const e=gs();if(n.id){const t=e.findIndex(i=>i.id===n.id);t>=0&&(e[t]={...e[t],...n})}else e.push({...n,id:In("sv")});Bl(e)}function Df(n){Bl(gs().filter(e=>e.id!==n))}function zl(){return tn("customLib",[])}function If(n){const e=zl();return e.unshift({...n,id:`custom-${In("e")}`,custom:!0}),It("customLib",e),e[0]}function Nf(n){const e=zl().filter(t=>t.id!==n);return It("customLib",e),e}function Wt(){return tn("clinica",[])}function Ua(n){const e=Wt(),t={...n,id:n.id||In("clin"),creado:n.creado||Date.now()};return e.unshift(t),It("clinica",e),t}function $i(n){It("clinica",Wt().filter(e=>e.id!==n))}const es="nc-search-history";function Io(){var e;const n=Wt().find(t=>t.id===es);return Array.isArray((e=n==null?void 0:n.datos)==null?void 0:e.items)?n.datos.items:[]}function zr(n){const e=String(n||"").trim();if(!e)return Io();const t=[{query:e,fecha:Date.now()},...Io().filter(r=>r.query.toLowerCase()!==e.toLowerCase())].slice(0,30),i=Wt(),a=i.find(r=>r.id===es),s={id:es,tipo:"historial-busquedas",titulo:"Historial de búsquedas",fecha:Ff(),datos:{items:t},creado:(a==null?void 0:a.creado)||Date.now(),actualizado:Date.now()};return It("clinica",[s,...i.filter(r=>r.id!==es)]),t}function Uf(){It("clinica",Wt().filter(n=>n.id!==es))}function Pn(){return{theme:"auto",lang:"es",...Gi("nc_prefs",{})}}function Bi(n){pi("nc_prefs",n)}function Fa(){const n=Ct();return n?n.id:null}function tn(n,e){const t=Fa();return t?Gi(`nc_${n}_${t}`,e):e}function It(n,e){const t=Fa();t&&(pi(`nc_${n}_${t}`,e),mu(n))}function Ff(){const n=new Date,e=t=>String(t).padStart(2,"0");return`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`}const Of={universidad:"",semestre:"",codigo:"",foto:"",avatar:"",telefono:"",correoInstitucional:"",correoPersonal:"",codigoUsuario:"",codigoColegio:"",nombreBloqueado:!1,nombreEditadoAt:"",institucionCambioDoc:null,historialCuenta:[]};function wu(){return"NC-"+Math.floor(1e5+Math.random()*9e5)}function dn(){const n={...Of,...tn("perfil",{})};return!n.codigoUsuario&&n.codigo&&(n.codigoUsuario=n.codigo),n.codigoUsuario||(n.codigoUsuario=wu(),Fa()&&It("perfil",n)),Array.isArray(n.historialCuenta)||(n.historialCuenta=[]),n}function Hl(n){const e=dn(),t={...e,...n};t.codigoUsuario||(t.codigoUsuario=e.codigoUsuario||wu()),It("perfil",t)}function Bf(){return!dn().nombreBloqueado}function kf(){const n=dn();if(n.nombreBloqueado)return n;const e={...n,nombreBloqueado:!0,nombreEditadoAt:new Date().toISOString()};return It("perfil",e),e}function zf(n){const e=Tr(),t=Fa();if(!t)return;const i=e.findIndex(a=>a.id===t);i>=0&&(e[i].nombre=n,vu(e))}function ts(){return tn("events",[])}function Cu(n){It("events",n)}function Hf(n){const e=ts();if(n.id){const t=e.findIndex(i=>i.id===n.id);t>=0&&(e[t]={...e[t],...n})}else e.push({...n,id:In("ev")});Cu(e)}function Vf(n){Cu(ts().filter(e=>e.id!==n))}function mi(){return tn("flashcards",[])}function Vl(n){It("flashcards",n)}function Gf(n){const e=mi();return e.unshift({...n,id:In("fc"),estudiada:!1,repasos:0}),Vl(e),e[0]}function Ru(n,e){Vl(mi().map(t=>t.id===n?{...t,...e}:t))}function $f(n){Vl(mi().filter(e=>e.id!==n))}function No(){return tn("mood",[])}function qf(n){It("mood",n)}function Wf(n){const e=No(),t=e.findIndex(i=>i.fecha===n.fecha);t>=0?e[t]={...e[t],...n}:e.unshift(n),qf(e)}function rs(){return tn("casos",[])}function Pu(n){It("casos",n)}function Xf(n){const e=rs();return e.unshift({...n,id:In("caso"),creado:Date.now()}),Pu(e),e[0]}function jf(n){Pu(rs().filter(e=>e.id!==n))}function Kn(){return tn("practicas",[])}function Gl(n){It("practicas",n)}function Yf(n){const e=Kn();return e.unshift({...n,id:In("pra")}),Gl(e),e[0]}function Zf(n,e){Gl(Kn().map(t=>t.id===n?{...t,...e}:t))}function Kf(n){Gl(Kn().filter(e=>e.id!==n))}function Ta(){return Kn().reduce((n,e)=>n+(Number(e.horas)||0),0)}function Oa(){return tn("estudio",[])}function Lu(n){const e=Oa();return e.unshift({...n,id:In("est")}),It("estudio",e),e[0]}function Jf(n){It("estudio",Oa().filter(e=>e.id!==n))}function ur(){return Oa().reduce((n,e)=>n+(Number(e.ms)||0),0)}function Du(){return tn("evalua",[])}function Qf(){const n=Du().map(e=>Number(e.nota)).filter(e=>Number.isFinite(e));return n.length?n.reduce((e,t)=>e+t,0)/n.length:null}function wr(n){pi(Rn.users,[{id:n.id,nombre:n.nombre,email:n.email,rol:n.rol}]),pi(Rn.session,{userId:n.id})}function Iu(n={}){const e=Fa();if(e){for(const t of pu)t!=="lib"&&Object.prototype.hasOwnProperty.call(n,t)&&fi(`nc_${t}_${e}`,t==="perfil"?n[t]||{}:n[t]);n.lib&&fi(gu(e),{...Fl(),...n.lib})}}function $l(n){if(n==="lib"){const e=Zn();return e?e.state:Fl()}return n==="perfil"?dn():tn(n,[])}async function ep(){if(!_a("__migrated"))if(typeof localStorage<"u"){for(let e=0;e<localStorage.length;e++){const t=localStorage.key(e);if(!t)continue;let i;try{i=JSON.parse(localStorage.getItem(t)||"null")}catch{i=localStorage.getItem(t)}_a(t)==null&&fi(t,i)}fi("__migrated",!0)}else fi("__migrated",!0)}function tp(){if(_a("__porCuenta"))return;const n=Fa();if(!n)return;const e=[["nc_patients","pacientes"],["nc_vitals","vitals"],["nc_library_custom","customLib"]];for(const[t,i]of e){const a=_a(t);if(a==null)continue;const s=`nc_${i}_${n}`;_a(s)===null&&fi(s,a),fu(t)}fi("__porCuenta",!0)}async function np(){return await xf(),await ep(),tp(),Gi(Rn.session,null)}function ip(){const n=Sf();return Object.keys(n).forEach(e=>{e.startsWith("__")&&delete n[e]}),{app:"nursecore",version:1,exportedAt:new Date().toISOString(),data:n}}async function ap(n){const e=n&&n.data?n.data:n,t={};return Object.keys(e||{}).forEach(i=>{i.startsWith("__")||(t[i]=e[i])}),t.__migrated=!0,t.__porCuenta=!0,await Mf(t),Object.keys(e||{}).length}function sp(){yf()}const rp="/api";let xn=null;async function Jn(n,{metodo:e="GET",cuerpo:t}={}){const i=await fetch(rp+n,{method:e,credentials:"same-origin",headers:t?{"Content-Type":"application/json"}:void 0,body:t?JSON.stringify(t):void 0});let a={};try{a=await i.json()}catch{a={}}if(!i.ok){const s=new Error(a.error||`El servidor respondió ${i.status}.`);throw s.estado=i.status,s}return a}async function Nu(){if(xn!==null)return xn;if(typeof location<"u"&&location.protocol==="file:")return xn=!1,xn;try{await Jn("/auth/med"),xn=!0}catch(n){xn=n.estado===401||n.estado===403}return xn}const Nn=()=>xn===!0,op=()=>xn!==null;function lp(){xn=null}const Uu=()=>Jn("/auth/med"),cp=(n,e)=>Jn("/auth/login",{metodo:"POST",cuerpo:{email:n,contrasena:e}}),dp=({nombre:n,email:e,contrasena:t,rol:i})=>Jn("/auth/registro",{metodo:"POST",cuerpo:{nombre:n,email:e,contrasena:t,rol:i}}),up=()=>Jn("/auth/salir",{metodo:"POST",cuerpo:{}}),hp=()=>Jn("/datos"),Fu=n=>Jn("/datos",{metodo:"POST",cuerpo:n}),fp=()=>Jn("/datos",{metodo:"DELETE",cuerpo:{}}),pp=n=>Jn("/cuenta/nombre",{metodo:"POST",cuerpo:{nombre:n}});let Xi=null;function mp(){return Xi||(Xi=document.createElement("div"),Xi.className="toast-holder",document.body.appendChild(Xi),Xi)}function re(n,e="ok"){const t=document.createElement("div");t.className=`toast toast--${e}`,t.textContent=n,mp().appendChild(t),requestAnimationFrame(()=>t.classList.add("toast--in")),setTimeout(()=>{t.classList.remove("toast--in"),t.addEventListener("transitionend",()=>t.remove(),{once:!0}),setTimeout(()=>t.remove(),400)},2800)}const gp=1200,ba=new Map,ya=new Set;let Nc=!1;async function hr(n){if(!Nn()||typeof navigator<"u"&&navigator.onLine===!1)return ya.add(n),!1;try{return await Fu({[n]:$l(n)}),ya.delete(n),!0}catch{return ya.add(n),(typeof navigator>"u"||navigator.onLine)&&re(`La copia local de "${n}" está segura; queda pendiente de sincronizar.`,"info"),!1}}function vp(n){ya.add(n),Nn()&&(clearTimeout(ba.get(n)),ba.set(n,setTimeout(()=>{ba.delete(n),hr(n)},gp)))}function Ou(){const n=[...ba.keys()];for(const e of n)clearTimeout(ba.get(e)),ba.delete(e);return n}async function ql(){Iu(await hp())}async function Wl(){return Nc||(Ef(vp),Nc=!0),op()||await Nu(),Nn()}typeof window<"u"&&window.addEventListener("online",async()=>{if(!Nn()){if(lp(),!await Nu())return;const e=Ct();try{const{cuenta:t}=await Uu();if(!e||String(e.id)!==String(t.id)){re("Conexión recuperada. Tus datos locales siguen disponibles; inicia sesión con tu cuenta del servidor para sincronizarlos.","info");return}const i=Object.fromEntries([...ya].map(a=>[a,$l(a)]));if(wr(t),await ql(),Object.keys(i).length){Iu(i);for(const a of Object.keys(i))await hr(a);re("Conexión recuperada: cambios locales sincronizados.","ok")}}catch{re("Conexión recuperada. Inicia sesión de nuevo para continuar sincronizando con el servidor.","info")}return}const n=[...ya];for(const e of n)await hr(e);n.length&&re("Conexión recuperada: se han reintentado los cambios pendientes.","ok")});async function _p(){if(!Ct()||!await Wl())return!1;try{const{cuenta:n}=await Uu();wr(n),await ql()}catch{bu()}return!0}async function bp(n,e){if(!await Wl())return _u(n,e);try{const{cuenta:t}=await cp(n,e);return wr(t),await ql(),{ok:!0,user:t}}catch(t){return{ok:!1,error:t.message}}}async function yp({nombre:n,email:e,password:t,rol:i}){if(!await Wl()){const a=Tf({nombre:n,email:e,password:t,rol:i});return a.ok&&_u(e,t),a}try{const{cuenta:a}=await dp({nombre:n,email:e,contrasena:t,rol:i});return wr(a),{ok:!0,user:a}}catch(a){return{ok:!1,error:a.message}}}function Xl(){const n=Ou();if(Nn()){const e={};for(const t of n)e[t]=$l(t);(async()=>{if(Object.keys(e).length)try{await Fu(e)}catch{}try{await up()}catch{}})()}bu()}async function Bu(n){if(zf(n),!!Nn())try{await pp(n)}catch{re("El nombre se guardó en este navegador, pero no en el servidor.","error")}}async function xp(){if(Nn()){Ou();try{await fp()}catch{re("No se pudieron borrar los datos del servidor.","error")}}}async function Sp(){if(!(!Nn()||!Ct()))for(const n of pu)await hr(n)}const Mp=[{id:"nanda-00004",type:"nanda",code:"00004",title:"Riesgo de infección",tags:["infeccion","riesgo","biologico","defensas","procedimientos invasivos"],meta:[["Dominio","11 · Seguridad / protección"],["Clase","1 · Infección"],["Diagnóstico","Riesgo de infección"]],sections:[{h:"Definición",p:"Susceptibilidad a la invasión y proliferación de organismos patógenos que puede comprometer la salud."},{h:"Factores de riesgo",p:"Procedimientos invasivos, tratamiento farmacológico que inmunosuprime, destrucción de la barrera cutánea, desnutrición, conocimientos insuficientes para evitar la exposición a patógenos, edad extrema, enfermedades crónicas."},{h:"Población de riesgo",p:"Pacientes con herida quirúrgica o catéteres, inmunodeprimidos, recién nacidos y adultos mayores, hospitalizados prolongados."},{h:"Valoración sugerida",p:"Vigilar signos locales y sistémicos de infección (enrojecimiento, calor, secreción, fiebre), estado de defensas, integridad cutánea y resultados de laboratorio (leucocitos, PCR)."}]},{id:"nanda-00028",type:"nanda",code:"00028",title:"Riesgo de desequilibrio del volumen de líquidos",tags:["líquidos","hidratación","deshidratacion","balance","electrolitos"],meta:[["Dominio","2 · Nutrición"],["Clase","5 · Hidratación"],["Diagnóstico","Riesgo de desequilibrio del volumen de líquidos"]],sections:[{h:"Definición",p:"Riesgo de disminución, aumento o cambio rápido de una sobrecarga de líquidos o de la pérdida de líquidos corporales."},{h:"Factores de riesgo",p:"Pérdidas anormales de líquidos (vómitos, diarrea, fiebre alta, drenajes), aporte insuficiente, medicación diurética, hemodiálisis, quemaduras."},{h:"Población de riesgo",p:"Adultos mayores, pacientes postquirúrgicos, críticos, con enfermedades renales o cardíacas."},{h:"Valoración sugerida",p:"Balance hídrico (ingresos y egresos), peso diario, turgencia de la piel, mucosa oral, diuresis y concentración urinaria."}]},{id:"nanda-00146",type:"nanda",code:"00146",title:"Ansiedad",tags:["ansiedad","emocional","estres","psicosocial","miedo"],meta:[["Dominio","9 · Afrontamiento / tolerancia al estrés"],["Clase","2 · Respuestas de afrontamiento"],["Diagnóstico","Ansiedad"]],sections:[{h:"Definición",p:"Sensación vaga e intranquilizadora de malestar o amenaza acompañada de respuesta autónoma (origen con frecuencia desconocido o no identificable para la persona)."},{h:"Características definitorias",p:"Inquietud, temor, nerviosismo, preocupación, dificultad para concentrarse, tensión facial, aumento de la frecuencia cardíaca y respiratoria, insomnio."},{h:"Factores relacionados",p:"Situación de amenaza para el rol, la autoestima o la seguridad, crisis situacionales, cambio de estado de salud, hospitalización, falta de información."},{h:"Intervenciones sugeridas",p:"Establecer una relación de confianza, proporcionar información clara y honesta, enseñar técnicas de relajación y respiración, fomentar la expresión de temores."}]},{id:"nanda-00032",type:"nanda",code:"00032",title:"Patrón respiratorio ineficaz",tags:["respiratorio","disnea","ventilacion","oxigenacion"],meta:[["Dominio","3 · Eliminación e intercambio"],["Clase","4 · Función respiratoria"],["Diagnóstico","Patrón respiratorio ineficaz"]],sections:[{h:"Definición",p:"Inspiración y/o espiración que no proporciona una ventilación adecuada."},{h:"Características definitorias",p:"Disnea, uso de musculatura accesoria, aleteo nasal, alteración del patrón y la profundidad respiratoria, taquipnea o bradipnea, cianosis."},{h:"Factores relacionados",p:"Hiperventilación, fatiga muscular, dolor, ansiedad, posición corporal, obstrucción de vías aéreas, condición neuromuscular."},{h:"Intervenciones sugeridas",p:"Vigilar frecuencia, ritmo, profundidad y esfuerzo respiratorio; mantener vía aérea permeable; posicionar en semifowler/fowler; administrar oxígeno según indicación; monitorizar saturación."}]},{id:"nanda-00110",type:"nanda",code:"00110",title:"Déficit de autocuidado: baño",tags:["autocuidado","higiene","bano","dependencia"],meta:[["Dominio","4 · Actividad / reposo"],["Clase","2 · Autocuidado"],["Diagnóstico","Déficit de autocuidado: baño"]],sections:[{h:"Definición",p:"Deterioro de la capacidad para realizar o completar por sí mismo las actividades de limpieza del propio cuerpo."},{h:"Factores relacionados",p:"Dolor, deterioro neuromuscular o musculoesquelético, debilidad, disminución de la motivación, barreras del entorno, deterioro cognitivo."},{h:"Población de riesgo",p:"Pacientes postquirúrgicos, con movilidad reducida, adultos mayores, pacientes con dolor o fatiga."},{h:"Intervenciones sugeridas",p:"Evaluar el nivel de dependencia, proporcionar ayuda según necesidad, fomentar la autonomía en la medida de lo posible, mantener la privacidad y la seguridad en el baño."}]},{id:"nic-6540",type:"nic",code:"6540",title:"Control de infecciones",tags:["infeccion","control","bioseguridad","aislamiento"],meta:[["Clase","V · Control de riesgos"],["Campo","4 · Seguridad"],["Intervención","Control de infecciones"]],sections:[{h:"Definición",p:"Minimizar el riesgo de transmisión de agentes patógenos de un paciente a otro."},{h:"Actividades",p:"Aplicar las precauciones estándar y de aislamiento según indicación; lavado de manos antes y después del contacto con el paciente; uso correcto de EPP; vigilancia de signos de infección; educar al paciente y familia sobre higiene."},{h:"Nota",p:"Verificar las normas institucionales de bioseguridad y reportes de vigilancia epidemiológica."}]},{id:"nic-3320",type:"nic",code:"3320",title:"Oxigenoterapia",tags:["oxigeno","oxigenoterapia","saturacion","disnea"],meta:[["Clase","G · Control cardiorrespiratorio"],["Campo","2 · Fisiológico: complejo"],["Intervención","Oxigenoterapia"]],sections:[{h:"Definición",p:"Administración de oxígeno suplementario y vigilancia de su eficacia."},{h:"Actividades",p:"Verificar prescripción de oxígeno, flujo y método de administración (cánula nasal, mascarilla, mascarilla con reservorio); humedificar si es necesario; vigilar SpO₂ y signos de hipoxia/retensión de CO₂; asegurar vía aérea permeable."},{h:"Precauciones",p:"En pacientes EPOC usar concentraciones bajas controladas. Alejar toda llama o fuente de ignición. No retirar por completo el oxígeno antes de valorar la tolerancia."}]},{id:"nic-5820",type:"nic",code:"5820",title:"Disminución de la ansiedad",tags:["ansiedad","relajacion","apoyo","emocional"],meta:[["Clase","S · Fomento de la comodidad psicológica"],["Campo","3 · Conductual"],["Intervención","Disminución de la ansiedad"]],sections:[{h:"Definición",p:"Minimizar la aprensión, temor o presagios relacionados con una fuente no identificada de peligro previsto."},{h:"Actividades",p:"Crear un ambiente tranquilo, escuchar activamente, explicar los procedimientos antes de realizarlos, ofrecer compañía, enseñar técnicas de relajación y respiración, reducir estímulos estresantes."}]},{id:"nic-3140",type:"nic",code:"3140",title:"Manejo de vías aéreas",tags:["via aerea","secreciones","aspiración","ventilacion"],meta:[["Clase","G · Control cardiorrespiratorio"],["Campo","2 · Fisiológico: complejo"],["Intervención","Manejo de vías aéreas"]],sections:[{h:"Definición",p:"Garantizar una vía aérea permeable."},{h:"Actividades",p:"Colocar al paciente en posición que alivie la obstrucción; retirar secreciones mediante aspiración según requiera; fomentar tos eficaz y movimientos; vigilar estado respiratorio y saturación; hidratar secreciones si está indicado."},{h:"Precauciones",p:"Aspirar con técnica estéril y de forma breve (máx. 10-15 segundos por pase), monitorizando frecuencia y ritmo cardíaco."}]},{id:"nic-1804",type:"nic",code:"1804",title:"Ayuda con el autocuidado: baño/higiene",tags:["higiene","bano","autocuidado","piel"],meta:[["Clase","F · Fomento de la adaptación"],["Campo","3 · Conductual"],["Intervención","Ayuda con el autocuidado: baño/higiene"]],sections:[{h:"Definición",p:"Ayudar al paciente a realizar la higiene personal."},{h:"Actividades",p:"Proveer los elementos necesarios (toalla, ropa, insumos); ayudarlo según su nivel de autonomía; fomentar la higiene bucal, cuidado de la piel y cabello; valorar la piel durante el baño; ajustar la frecuencia según la condición del paciente."}]},{id:"noc-0703",type:"noc",code:"0703",title:"Severidad de la infección",tags:["infeccion","enfermedad","gravedad"],meta:[["Dominio","Salud fisiológica"],["Clase","E · Cardiopulmonar / Respuesta inflamatoria"],["Resultado","Severidad de la infección"]],sections:[{h:"Definición",p:"Gravedad de la infección y de sus síntomas asociados."},{h:"Indicadores",p:"Fiebre, escalofríos, aumento de la frecuencia respiratoria y cardíaca, secreción purulenta, enrojecimiento y calor local, pérdida de apetito, leucocitosis."},{h:"Escala de medición",p:"1 = grave, 2 = sustancial, 3 = moderado, 4 = leve, 5 = ninguno."}]},{id:"noc-1004",type:"noc",code:"1004",title:"Estado nutricional",tags:["nutricion","alimentacion","peso","ingesta"],meta:[["Dominio","Salud fisiológica"],["Clase","K · Digestión y nutrición"],["Resultado","Estado nutricional"]],sections:[{h:"Definición",p:"Habilidad para ingerir y utilizar los nutrientes y capacidad de satisfacer las necesidades nutricionales."},{h:"Indicadores",p:"Ingesta de alimentos y líquidos, peso y masa corporal, apetito, energía, calidad de los nutrientes, hidratación de los tejidos."},{h:"Escala de medición",p:"1 = gravemente comprometido, 5 = no comprometido."}]},{id:"noc-1402",type:"noc",code:"1402",title:"Autocontrol de la ansiedad",tags:["ansiedad","autocontrol","relajacion","emocional"],meta:[["Dominio","Salud psicosocial"],["Clase","O · Autocontrol"],["Resultado","Autocontrol de la ansiedad"]],sections:[{h:"Definición",p:"Acciones personales para eliminar o reducir los sentimientos de aprensión, tensión o inquietud por una fuente no identificada."},{h:"Indicadores",p:"Controla la ansiedad, refiere disminución del estrés, utiliza técnicas de relajación, mantiene el desempeño de roles, realiza actividades de ocio."},{h:"Escala de medición",p:"1 = nunca demostrado, 5 = siempre demostrado."}]},{id:"noc-0403",type:"noc",code:"0403",title:"Estado respiratorio: ventilación",tags:["respiratorio","ventilacion","disnea","oxigenacion"],meta:[["Dominio","Salud fisiológica"],["Clase","E · Cardiopulmonar / Respuesta inflamatoria"],["Resultado","Estado respiratorio: ventilación"]],sections:[{h:"Definición",p:"Movimiento de entrada y salida del aire en los pulmones."},{h:"Indicadores",p:"Frecuencia respiratoria dentro de rango, ritmo regular, ausencia de disnea o tiraje, uso de musculatura accesoria, movimientos torácicos simétricos."},{h:"Escala de medición",p:"1 = desviación grave del rango, 5 = sin desviación del rango."}]},{id:"noc-0300",type:"noc",code:"0300",title:"Autocuidado: baño",tags:["autocuidado","bano","higiene","independencia"],meta:[["Dominio","Salud fisiológica"],["Clase","L · Cuidado personal"],["Resultado","Autocuidado: baño"]],sections:[{h:"Definición",p:"Acciones personales para limpiar el propio cuerpo sin ayuda."},{h:"Indicadores",p:"Ingresa y sale del baño, utiliza los elementos de higiene, se lava y seca el cuerpo, ajusta el agua de la ducha."},{h:"Escala de medición",p:"1 = totalmente dependiente, 5 = totalmente independiente."}]},{id:"vade-paracetamol",type:"vademecum",code:"Analgésico · Antipirético",title:"Paracetamol",tags:["paracetamol","fiebre","dolor","analgesico","antipiretico"],meta:[["Vía","Oral, IV"],["Presentación","Tabletas 500 mg, jarabe 120 mg/5 ml, solución IV 1 g/100 ml"],["Dosis habitual adulto","500-1000 mg cada 6-8 h, máx. 4 g/día"],["Dosis pediátrica","10-15 mg/kg/dosis cada 6-8 h"],["Máx. diario","4 g (adulto sano); 3 g en pacientes con hepatopatía"]],sections:[{h:"Indicaciones",p:"Dolor leve a moderado y fiebre de cualquier origen."},{h:"Cuidados de enfermería",p:"Verificar dosis según peso en pediatría; no administrar junto a otros productos con paracetamol; vigilar función hepática en uso prolongado; administrar con agua o alimento si hay náusea."},{h:"Contraindicaciones / precauciones",p:"Hipersensibilidad, insuficiencia hepática grave, ingesta de alcohol; precaución en desnutrición."}]},{id:"vade-amoxicilina",type:"vademecum",code:"Antibiótico · Penicilina",title:"Amoxicilina",tags:["amoxicilina","antibiotico","penicilina","infeccion"],meta:[["Vía","Oral"],["Presentación","Cápsulas 500 mg, suspensión 250 mg/5 ml"],["Dosis habitual adulto","500 mg cada 8 h o 875 mg cada 12 h"],["Dosis pediátrica","20-40 mg/kg/día repartidos en 3 tomas"],["Duración","Según indicación (habitual 7-10 días)"]],sections:[{h:"Indicaciones",p:"Infecciones de vías respiratorias, otitis media, sinusitis, infecciones urinarias y de piel por gérmenes sensibles."},{h:"Cuidados de enfermería",p:"Completar todo el esquema; valorar alergia a penicilinas antes de la primera dosis; tomarla con o sin alimentos; vigilar reacciones de hipersensibilidad."},{h:"Contraindicaciones / precauciones",p:"Alergia a penicilinas o cefalosporinas, mononucleosis infecciosa; precaución en insuficiencia renal."}]},{id:"vade-omeprazol",type:"vademecum",code:"Inhibidor de bomba de protones",title:"Omeprazol",tags:["omeprazol","gastritis","reflujo","proteccion gastrica"],meta:[["Vía","Oral, IV"],["Presentación","Cápsulas 20 mg, solución IV 40 mg"],["Dosis habitual","20-40 mg/día (habitualmente en ayunas)"],["Inicio de acción","Efecto completo a los 3-4 días"]],sections:[{h:"Indicaciones",p:"Reflujo gastroesofágico, úlcera péptica, gastritis, protección gástrica en pacientes con AINE o anticoagulantes."},{h:"Cuidados de enfermería",p:"Administrar en ayunas (30-60 min antes de desayuno); no triturar cápsulas; informar que la mejoría puede tardar días."},{h:"Contraindicaciones / precauciones",p:"Uso prolongado asociado a déficit de B12, riesgo de fracturas e infecciones intestinales."}]},{id:"vade-salbutamol",type:"vademecum",code:"Broncodilatador · β2 agonista",title:"Salbutamol",tags:["salbutamol","asma","broncodilatador","sibilancia"],meta:[["Vía","Inhalatoria, nebulización"],["Presentación","MDI 100 mcg/inhalación, solución para nebulizar 5 mg/ml"],["Dosis aguda (nebulización)","2.5-5 mg cada 20 min hasta 3 dosis, luego según respuesta"],["Dosis MDI","1-2 inhalaciones cada 4-6 h"]],sections:[{h:"Indicaciones",p:"Crisis asmática, broncoespasmo, EPOC. Alivio rápido de sibilancias y disnea."},{h:"Cuidados de enfermería",p:"Verificar técnica inhalatoria; tras la nebulización indicar enjuague bucal; vigilar frecuencia cardíaca (puede causar taquicardia y temblor); usar cámara espaciadora en niños si está disponible."},{h:"Contraindicaciones / precauciones",p:"Precaución en cardiopatía isquémica y arritmias; no superar la dosis prescrita."}]},{id:"vade-losartan",type:"vademecum",code:"Antihipertensivo · ARA II",title:"Losartán",tags:["losartan","hipertension","presion arterial","ara ii"],meta:[["Vía","Oral"],["Presentación","Tabletas 50 mg, 100 mg"],["Dosis habitual","50-100 mg/día en 1-2 tomas"],["Inicio de acción","Hipotensor a las 3-6 semanas de uso continuo"]],sections:[{h:"Indicaciones",p:"Hipertensión arterial, insuficiencia cardíaca y neuroprotección en hipertensos."},{h:"Cuidados de enfermería",p:"Tomar a horas fijas; vigilar presión arterial y frecuencia; advertir de mareos o hipotensión al incorporarse; valorar potasio en uso con diuréticos ahorradores."},{h:"Contraindicaciones / precauciones",p:"Embarazo (contraindicado en 2.º y 3.er trimestre), insuficiencia renal con estenosis bilateral de arteria renal."}]},{id:"vade-metformina",type:"vademecum",code:"Antidiabético · Biguanida",title:"Metformina",tags:["metformina","diabetes","glucosa","antidiabetico"],meta:[["Vía","Oral"],["Presentación","Tabletas 500 mg, 850 mg, 1000 mg"],["Dosis inicial","500 mg 1-2 veces/día con las comidas; ajustar gradualmente"],["Dosis máxima","2550 mg/día en dosis divididas"]],sections:[{h:"Indicaciones",p:"Diabetes mellitus tipo 2, resistencia a la insulina, síndrome de ovario poliquístico."},{h:"Cuidados de enfermería",p:"Tomar con alimentos para reducir molestias gastrointestinales; educar sobre signos de hipoglucemia; suspender temporalmente ante pruebas con contraste o cirugía mayor."},{h:"Contraindicaciones / precauciones",p:"Insuficiencia renal (eGFR < 30), acidosis metabólica, alcoholismo; riesgo de acidosis láctica (rara pero grave)."}]},{id:"manual-lavado-manos",type:"manual",code:"Higiene y bioseguridad",title:"Lavado de manos: 5 momentos (OMS)",tags:["lavado","manos","higiene","oms","bioseguridad"],meta:[["Tipo","Procedimiento básico de bioseguridad"],["Nivel de evidencia","Técnica referencial OMS"]],sections:[{h:"Los 5 momentos",p:"1) Antes de tocar al paciente. 2) Antes de realizar una tarea limpia/aséptica. 3) Después del riesgo de exposición a líquidos corporales. 4) Después de tocar al paciente. 5) Después del contacto con el entorno del paciente."},{h:"Técnica (agua y jabón)",p:"Retirar anillos y pulseras; mojar las manos y aplicar jabón; frotar palmas, dorso, entre dedos, nudillos, pulgares y puntas de los dedos durante 40-60 segundos; enjuagar y secar con toalla desechable; cerrar el caño con la toalla."},{h:"Solución alcohólica",p:"Aplicar 3-5 ml y frotar palma con palma, dorso, entre dedos, pulgares y puntas durante 20-30 segundos hasta que seque."}]},{id:"manual-signos-vitales",type:"manual",code:"Valoración clínica",title:"Registro y control de signos vitales",tags:["signos vitales","temperatura","presion arterial","frecuencia"],meta:[["Tipo","Procedimiento básico de valoración"],["Momentos clave","Ingreso, postoperatorio inmediato, cambio de turno, deterioro clínico"]],sections:[{h:"Preparación",p:"Explicar el procedimiento, garantizar privacidad, verificar el estado del equipo (termómetro, tensiómetro calibrado)."},{h:"Ejecución",p:"Medir temperatura, presión arterial, frecuencia cardíaca y respiratoria y saturación de O₂. La presión arterial se toma con el manguito al nivel del corazón; esperar 5 min de reposo previo."},{h:"Registro",p:"Anotar fecha, hora y valores en la gráfica o sistema de registro; reportar de inmediato valores fuera de rango o cambios bruscos."}]},{id:"manual-inyeccion-im",type:"manual",code:"Administración de medicamentos",title:"Inyección intramuscular (IM)",tags:["inyeccion","intramuscular","medicamento","parenteral"],meta:[["Tipo","Procedimiento invasivo"],["Sitios","Deltoides, vasto lateral, glúteo mayor (cuadrante superoexterno)"]],sections:[{h:"Preparación",p:'Verificar los "5 correctos" (paciente, fármaco, dosis, vía y hora); lavado de manos; preparar el medicamento con técnica aséptica; elegir el sitio según edad, músculo y volumen a inyectar.'},{h:"Ejecución",p:"Identificar el sitio y limpiar con alcohol; introducir la aguja con el bisel hacia arriba en un ángulo de 90°; aspirar antes de inyectar; inyectar de forma lenta y constante; retirar y presionar con gasa sin masajear."},{h:"Registro y seguimiento",p:"Anotar fármaco, dosis, sitio, hora y lote si corresponde; observar reacciones locales o sistémicas."}]},{id:"manual-sonda-nasogastrica",type:"manual",code:"Procedimientos de soporte",title:"Colocación de sonda nasogástrica",tags:["sonda","nasogastrica","sondeo","alimentacion"],meta:[["Tipo","Procedimiento invasivo"],["Indicaciones","Alimentación enteral, lavado gástrico, descompresión, administración de fármacos"]],sections:[{h:"Preparación",p:"Explicar el procedimiento; medir la longitud aproximada (de la nariz al lóbulo de la oreja y al apéndice xifoides); lubricar el extremo proximal."},{h:"Ejecución",p:"Introducir la sonda por la fosa nasal cuando el paciente traga; verificar la posición (aspirar contenido gástrico, auscultar burbuja de aire con jeringa al inyectar aire, o pH del aspirado); fijar con esparadrapo a la mejilla."},{h:"Cuidados posteriores",p:"Elevar la cabecera 30-45° durante la alimentación; comprobar la salida del extremo distal antes de cada administración; vigilar aspiración y permeabilidad; registrar balances."}]},{id:"manual-curacion-heridas",type:"manual",code:"Cuidados de la piel",title:"Curación de heridas",tags:["curacion","herida","asepsia","povidona","vendaje"],meta:[["Tipo","Procedimiento de bioseguridad"],["Principio","Siempre limpiar de la zona más limpia a la más sucia"]],sections:[{h:"Preparación",p:"Lavado de manos y uso de guantes estériles; explicar al paciente; preparar campos y material según el tipo de herida (limpia, contaminada o infectada)."},{h:"Ejecución",p:"Retirar el apósito anterior con guantes; lavar con solución fisiológica abundante; limpiar desde el centro hacia la periferia; aplicar antiséptico solo en heridas contaminadas; cubrir con apósito estéril; retirar guantes e higienizar manos."},{h:"Registro y seguimiento",p:"Describir las características de la herida (color, secreción, olor, dimensión); frecuencia de curación según indicación; vigilar signos de infección."}]}],Ep={nanda:"NANDA · Diagnóstico",nic:"NIC · Intervención",noc:"NOC · Resultado",vademecum:"Fármaco",manual:"Procedimiento"};function wa(n){return Ep[n]||n}const ji="NTS N° 246-MINSA/DGIESP-2026",Ap=[{id:"manual-esquema-inmunizaciones-2026",type:"manual",code:"Inmunizaciones · Norma vigente",title:"Esquema Nacional de Inmunizaciones 2026: qué cambió",tags:["vacunas","vacunación","inmunizaciones","esquema","minsa","nts 246","hexavalente","calendario","norma"],meta:[["Norma vigente",ji],["Aprobada por","RM N° 561-2026/MINSA (13 de junio de 2026)"],["Reemplaza a","NTS N° 196-MINSA/DGIESP-2022 y sus modificatorias"]],sections:[{h:"Qué cambió",p:"La NTS 246-2026 establece el nuevo Esquema Nacional de Inmunizaciones, de aplicación obligatoria a lo largo de todo el curso de vida. Reemplaza el esquema de 2022 y deja sin efecto las RM 884-2022, 099-2023, 218-2024, 474-2025, 709-2025 y 403-2026."},{h:"Vacuna hexavalente",p:"Se incorpora la hexavalente (DPT-HvB-Hib-IPV): reemplaza a la pentavalente más la IPV. Su aplicación está supeditada al agotamiento de los stocks de pentavalente e IPV en el almacén nacional, regional y local. Mientras tanto se usa pentavalente + IPV."},{h:"Otras vacunas descritas en la norma",p:"Neumococo conjugado PCV20, VPH nonavalente, anticuerpo monoclonal contra el virus respiratorio sincitial (VRS) en el recién nacido, y vacuna VRS en gestantes de 32 a 36 semanas."},{h:"Cómo usar estas fichas",p:"El esquema está dividido por etapa de vida: gestantes y niñez, adolescentes y adultos, y personal de salud. Antes de vacunar verifica siempre el carné y confirma el esquema vigente del establecimiento."},{h:"Base legal",p:"Ley N° 28010, Ley General de Vacunas: la vacunación es obligatoria para la salud pública nacional y el MINSA establece el calendario y vigila su cumplimiento."}]},{id:"manual-esquema-gestante-nino",type:"manual",code:"Inmunizaciones · Gestantes y niñez (0 a 11 años)",title:"Esquema de vacunación: gestantes, recién nacido y niñez",tags:["vacunas","esquema","gestante","embarazo","recién nacido","niño","bcg","hvb","penta","hexavalente","ipv","rotavirus","neumococo","spr","influenza","varicela","dpt","apo","vph","tdap"],meta:[["Fuente",`${ji}, sección 6.2.1 y 6.2.2`],["Aviso","Referencia de estudio; verifica con el carné y la norma"]],sections:[{h:"Gestante",p:"Tdap: 1 dosis en cada gestación, de las 20 a las 36 semanas. VRS: 1 dosis en cada gestación, de las 32 a las 36 semanas. Influenza adulta: 1 dosis anual, en cualquier edad gestacional. Hepatitis B (si no está vacunada o tiene esquema incompleto): 1.ª dosis al contacto, 2.ª al mes y 3.ª al mes de la segunda; se completa aun después del parto."},{h:"Gestante sin esquema primario de dT",p:"1 dosis de Tdap y 2 de dT, según la edad gestacional en que inicie: 1.ª dosis (Tdap) desde las 20 semanas, 2.ª a los 2 meses de la primera y 3.ª a los 4 meses de la segunda. Con vacunación incompleta se prioriza Tdap entre las 20 y 36 semanas. Intervalo mínimo: 4 semanas. Una vez iniciado, se completa aun después del parto."},{h:"Recién nacido",p:"BCG: dosis única. Hepatitis B (HvB): dosis única. Anticuerpo monoclonal contra VRS: dosis única en la etapa neonatal."},{h:"2 meses",p:"1.ª dosis de: pentavalente (o hexavalente), antipolio inactivada IPV, rotavirus y neumococo."},{h:"4 meses",p:"2.ª dosis de: pentavalente (o hexavalente), IPV, rotavirus y neumococo."},{h:"6 meses",p:"3.ª dosis de pentavalente (o hexavalente) y de IPV. Influenza pediátrica, 1.ª dosis."},{h:"1 a 6 meses",p:"Anticuerpo monoclonal contra VRS, dosis única, si no lo recibió en la etapa neonatal o se considera de alto riesgo."},{h:"7 meses",p:"Influenza pediátrica, 2.ª dosis."},{h:"12 meses",p:"SPR (sarampión, paperas, rubéola), 1.ª dosis. Neumococo, 3.ª dosis. Varicela, 1.ª dosis. Influenza pediátrica, dosis única."},{h:"15 meses",p:"Antiamarílica (AMA), dosis única. Hepatitis A, dosis única."},{h:"18 meses",p:"1.er refuerzo de DPT con IPV (o hexavalente). SPR, 2.ª dosis."},{h:"2 y 3 años",p:"2 años: influenza pediátrica, dosis única; varicela, 2.ª dosis (se incorporará progresivamente). 3 años: influenza adulto, dosis única."},{h:"4 años",p:"Influenza adulto, dosis única. DPT, 2.º refuerzo. Antipolio oral (APO), 2.º refuerzo."},{h:"5 a 11 años",p:"SR/SPR, dosis única según cumplimiento del esquema primario (sin dosis o esquema incompleto) en zonas de brote. De 9 a 11 años: VPH, dosis única."},{h:"Notas de la norma",p:"La hexavalente se aplica al agotarse los stocks de pentavalente e IPV. Considerar la IPV cuando el niño recibe pentavalente. La segunda dosis de varicela se incorpora de forma progresiva."}]},{id:"manual-esquema-adolescente-adulto",type:"manual",code:"Inmunizaciones · Adolescentes, adultos y adulto mayor",title:"Esquema de vacunación: adolescentes, adultos y adulto mayor",tags:["vacunas","esquema","adolescente","adulto","adulto mayor","dt","tdap","hepatitis b","amarilica","spr","influenza","neumococo","vph"],meta:[["Fuente",`${ji}, sección 6.2.3 a 6.2.6`],["Aviso","Referencia de estudio; verifica con el carné y la norma"]],sections:[{h:"12 a 17 años",p:"Influenza adulto: dosis única cada año. dT adulto: 3 dosis según esquema primario. HvB: 3 dosis según esquema primario. AMA: dosis única según esquema primario. SR/SPR: dosis única según cumplimiento del esquema primario, en zonas de brote. VPH: dosis única según esquema primario. De 14 a 17 años, Tdap: dosis única en zonas de brote de tos ferina y en gestantes."},{h:"18 a 29 años (joven)",p:"A los 18 años, VPH: dosis única según esquema primario. De 18 a 29 años: influenza adulto cada año; dT adulto 3 dosis; HvB 3 dosis; AMA dosis única; Tdap dosis única (zonas de brote de tos ferina y gestantes); SR/SPR dosis única en zonas de brote."},{h:"30 a 59 años (adulto)",p:"Influenza adulto: dosis única cada año. dT adulto: 3 dosis. HvB: 3 dosis. AMA: dosis única. Tdap: dosis única (zonas de brote de tos ferina y gestantes). SR/SPR: dosis única según cumplimiento del esquema primario, en zonas de brote."},{h:"60 años a más",p:"Influenza adulto: dosis única cada año. Neumococo: dosis única."}]},{id:"manual-esquema-personal-salud",type:"manual",code:"Inmunizaciones · Personal y estudiantes de salud",title:"Esquema de vacunación para personal de salud y estudiantes",tags:["vacunas","personal de salud","estudiantes","enfermería","hepatitis b","influenza","dt","tdap","amarilica","neumococo","sr","spr","bioseguridad"],meta:[["Fuente",`${ji}, sección 6.3.4`],["Aplica a","Personal asistencial y administrativo, y estudiantes de ciencias de la salud"]],sections:[{h:"Población objetivo",p:"Personal asistencial, administrativo y estudiantes de ciencias de la salud, priorizando áreas asistenciales de emergencia, unidad de cuidados críticos y centro quirúrgico."},{h:"Hepatitis B",p:"3 dosis según esquema primario: 1.ª al contacto con el establecimiento, 2.ª al mes de la primera y 3.ª al sexto mes de la primera."},{h:"dT",p:"3 dosis según esquema primario: 1.ª al primer contacto, 2.ª a los 2 meses de la primera y 3.ª al sexto mes de la primera."},{h:"Otras vacunas",p:"Influenza: una dosis anual. Antiamarílica: dosis única al contacto con el establecimiento, según esquema primario. Neumococo: dosis única. Tdap: una dosis en zonas con brotes de tos ferina (aplicación en unidades críticas desde 2027). SR/SPR: una dosis según el riesgo epidemiológico definido en el país."},{h:"Nota de la norma",p:"Todo personal de una institución de salud cumple este esquema siempre que no haya recibido su esquema primario. También se aplican otras vacunas según las apruebe la Autoridad Nacional de Salud."}]},{id:"manual-vacunacion-segura-esavi",type:"manual",code:"Inmunizaciones · Vacunación segura",title:"Vacunación segura: ESAVI y errores programáticos",tags:["esavi","vacunación segura","errores","anafilaxia","notificación","reacción adversa","vacunas"],meta:[["Fuente",`${ji}, anexos 9, 13, 14 y 15`],["ESAVI","Evento supuestamente atribuido a la vacunación o inmunización"]],sections:[{h:"Cuándo notificar un ESAVI",p:'Notifica aunque no tengas certeza de que la vacuna lo causó: la sospecha es razón suficiente. Los ESAVI graves se notifican dentro de las 24 horas de conocido el caso, y los leves o moderados en un plazo no mayor de 72 horas. Se usa un formato por paciente y, si falta un dato, se escribe "Desconocido".'},{h:"ESAVI grave",p:"Es todo evento que resulta en muerte, amenaza la vida, requiere hospitalización o la prolonga, produce discapacidad significativa o permanente, aborto o anomalía congénita."},{h:"Errores operativos y su consecuencia",p:"Inyección no estéril (reutilizar jeringa o aguja, vacuna o diluyente contaminado): absceso, sepsis, infección transmitida por sangre. Error de reconstitución (diluyente incorrecto, reemplazo por un fármaco): absceso local, efecto adverso del fármaco, vacuna ineficaz. Lugar equivocado (BCG subcutánea, DPT/DT/TT muy superficial, inyección en glúteo): reacción o absceso local, daño al nervio ciático. Transporte o almacenamiento incorrecto: reacción local por vacuna congelada, vacuna ineficaz. Omisión de contraindicaciones: reacción grave previsible."},{h:"En el vacunatorio",p:"Debe haber un kit de emergencia para anafilaxia (adrenalina con jeringa), termo porta vacunas con paquetes fríos y data logger, y cajas de bioseguridad para descartar jeringas y agujas. La vacunación está a cargo del profesional de enfermería y, en casos excepcionales, del técnico de enfermería capacitado."}]},{id:"manual-pae",type:"manual",code:"Proceso de Atención de Enfermería (PAE)",title:"PAE: las 5 etapas del Proceso de Atención de Enfermería",tags:["pae","proceso de atención de enfermería","valoración","diagnóstico","planificación","ejecución","evaluación","nanda","nic","noc","plan de cuidados","patrones funcionales","gordon"],meta:[["Etapas","Valoración · Diagnóstico · Planificación · Ejecución · Evaluación"],["Lenguaje estandarizado","NANDA (diagnóstico) · NOC (resultados) · NIC (intervenciones)"]],sections:[{h:"Qué es",p:"Método sistemático y organizado para brindar cuidados individualizados, centrado en la respuesta de la persona a sus problemas de salud. Es cíclico: la evaluación puede llevar a una nueva valoración y a ajustar el plan."},{h:"1. Valoración",p:"Recolectar y organizar datos subjetivos (lo que refiere el paciente) y objetivos (examen físico, signos vitales, laboratorio) de varias fuentes: paciente, familia, historia clínica. Se organiza con un marco como los patrones funcionales de Marjory Gordon o los dominios de NANDA."},{h:"2. Diagnóstico",p:"Analizar los datos e identificar las respuestas humanas con un diagnóstico NANDA. Formato PES para diagnósticos reales: Problema (etiqueta NANDA), relacionado con (Etiología) y manifestado por (Signos y síntomas). Los diagnósticos de riesgo no llevan signos y síntomas: se enuncian con los factores de riesgo."},{h:"3. Planificación",p:"Priorizar los diagnósticos, fijar resultados esperados con NOC (con indicadores y escala de medición, por ejemplo de 1 a 5) y elegir las intervenciones y actividades de enfermería con NIC."},{h:"4. Ejecución",p:"Realizar las intervenciones planificadas, registrar lo realizado y la respuesta del paciente, y seguir valorando durante la atención."},{h:"5. Evaluación",p:"Comparar el estado actual con los resultados esperados (puntaje NOC inicial frente al actual). Si se logró, se resuelve el diagnóstico; si no, se revisa la valoración, el diagnóstico o las intervenciones y se ajusta el plan."},{h:"Ejemplo guiado en la biblioteca",p:"Riesgo de infección (NANDA 00004), con la intervención Control de infecciones (NIC 6540) y el resultado Severidad de la infección (NOC 0703). Búscalos en Mi biblioteca para armar el plan completo; es un ejemplo orientativo, ajusta siempre al caso real."}]},{id:"manual-normas-minsa",type:"manual",code:"Normativa · MINSA",title:"Normas del MINSA de consulta frecuente",tags:["normas","minsa","nts","normativa","resolución ministerial","petitorio","método canguro","ley","inmunizaciones"],meta:[["Fuente oficial","gob.pe/minsa · Normas y documentos legales"],["Aviso","Verifica la vigencia antes de aplicarlas"]],sections:[{h:"Inmunizaciones",p:`${ji}, Esquema Nacional de Inmunizaciones (RM 561-2026/MINSA, 13 de junio de 2026). Reemplaza a la NTS 196-2022. Ley N° 28010, Ley General de Vacunas.`},{h:"Medicamentos esenciales",p:"RM N° 633-2023/MINSA, que aprueba el Petitorio Nacional Único de Medicamentos Esenciales para el Sector Salud. Revisa si existe una versión más reciente."},{h:"Atención neonatal",p:"Norma Técnica de Salud para la Atención Integral de Salud Neonatal. Directiva Sanitaria N° 108-MINSA/2020/DGIESP, Método Canguro (RM 440-2020/MINSA)."},{h:"Cómo usar esta ficha",p:"Es una guía de ubicación, no reemplaza el texto oficial. Las normas se actualizan; confirma siempre en la sede digital del MINSA."}]}];function ki(){return[...Mp,...Ap,...zl()]}function jl(n){return ki().find(e=>e.id===n)||null}function ku(n){const e=[n.title,n.code];return Array.isArray(n.tags)&&e.push(...n.tags),Array.isArray(n.meta)&&e.push(...n.meta.map(t=>t.join(" "))),Array.isArray(n.sections)&&n.sections.forEach(t=>e.push(t.h,t.p)),e.join(" ").toLowerCase()}function zu(n,e="all"){const t=(n||"").trim().toLowerCase(),i=e==="all"?ki():ki().filter(a=>a.type===e);return t?i.filter(a=>ku(a).includes(t)):i}function Tp(n,e){const t=(e||"").trim().toLowerCase();return!t||ku(n).includes(t)}const wp=["auto","light","dark"],Bt={petrol:{nombre:"Petrol",accent:"#12615F",accent2:"#E3A93B"},azul:{nombre:"Azul clínico",accent:"#3D5A99",accent2:"#E3A93B"},vino:{nombre:"Vino",accent:"#A64A5A",accent2:"#E3A93B"},verde:{nombre:"Verde hospital",accent:"#3E7D5A",accent2:"#E3A93B"},ambar:{nombre:"Ámbar",accent:"#B07818",accent2:"#7C4D3A"},grafito:{nombre:"Grafito",accent:"#4C5B65",accent2:"#C98A2B"},morado:{nombre:"Morado",accent:"#6D45A5",accent2:"#D8B4FE"}};function Cp(){return typeof window.matchMedia=="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches}function Rp(n){return n==="dark"?"dark":n==="light"?"light":Cp()?"dark":"light"}function Hu(n){let e=String(n||"").replace("#","");e.length===3&&(e=e.split("").map(i=>i+i).join(""));const t=parseInt(e,16);return Number.isNaN(t)?{r:18,g:97,b:95}:{r:t>>16&255,g:t>>8&255,b:t&255}}function Vu(n,e,t){const i=a=>Math.max(0,Math.min(255,Math.round(a))).toString(16).padStart(2,"0");return`#${i(n)}${i(e)}${i(t)}`}function Pp(n,e){const{r:t,g:i,b:a}=Hu(n);return Vu(t*(1-e),i*(1-e),a*(1-e))}function Lp(n,e){const{r:t,g:i,b:a}=Hu(n);return Vu(t+(255-t)*e,i+(255-i)*e,a+(255-a)*e)}function Gu(){const n=Pn(),e=Bt[n.accentPreset]?n.accentPreset:null,t=(e?Bt[e].accent:null)||n.accent||Bt.petrol.accent,i=(e?Bt[e].accent2:null)||n.accent2||Bt.petrol.accent2;return{preset:e||(n.accent?"custom":null),accent:t,accent2:i}}function $u(n,e){const t=document.documentElement;if(!n){["--petrol","--petrol-deep","--teal-text","--amber"].forEach(i=>t.style.removeProperty(i));return}t.style.setProperty("--petrol",n),t.style.setProperty("--petrol-deep",Pp(n,.62)),t.style.setProperty("--teal-text",Lp(n,.22)),e?t.style.setProperty("--amber",e):t.style.removeProperty("--amber")}function Uc({preset:n,accent:e,accent2:t}){Bi({...Pn(),accentPreset:n,accent:e,accent2:t}),gi()}function Dp(){const{accentPreset:n,accent:e,accent2:t,...i}=Pn();Bi(i),gi()}const Ip={sans:'"IBM Plex Sans", "Segoe UI", sans-serif',serif:'Georgia, "Times New Roman", serif',mono:'"IBM Plex Mono", "SFMono-Regular", monospace'};function gi(){const n=Pn(),e=Rp(n.theme),t=n.langApp||n.lang||"es";document.documentElement.dataset.theme=e,document.documentElement.dataset.themePreference=n.theme,document.documentElement.lang=t==="en"?"en":"es";const i=Math.max(90,Math.min(125,Number(n.fontScale)||100));document.documentElement.style.fontSize=`${i}%`;const a=Ip[n.fontFamily];a?document.documentElement.style.setProperty("--font-body",a):document.documentElement.style.removeProperty("--font-body"),document.title=t==="en"?"NurseCore — Nursing management system":"NurseCore — Sistema de gestión para enfermería";const s=Gu();return $u(s.accent,s.accent2),n}function Np(n){wp.includes(n)||(n="auto"),Bi({...Pn(),theme:n}),gi()}function Up(n,e,t=700){const i=Math.round(e)!==e,a=0,s=performance.now(),r=o=>{const l=Math.min(1,(o-s)/t),c=1-Math.pow(1-l,3),d=a+(e-a)*c;n.textContent=i?d.toFixed(1):String(Math.round(d)),l<1&&requestAnimationFrame(r)};requestAnimationFrame(r)}function Fp(n){n.querySelectorAll("[data-count]").forEach(e=>{Up(e,Number(e.dataset.count)||0)})}const Op=[".lib-grid .lib-card",".mod-grid .mod-card",".mod-grid .ficha",".stu-kpis .stu-kpi",".dash-stats .stat",".dash-grid .dash-card",".mood-hist li",".stu-week-day",".flip",".tecnica",".enferteca"].join(", ");function Bp(n){n.querySelectorAll(Op).forEach((e,t)=>{e.style.setProperty("--i",String(Math.min(t,24)))})}const kp="NurseCore";function zp(n={}){const{animate:e=!0,showWordmark:t=!0,className:i="",title:a=kp}=n,s=["nc-logo__svg",e?"is-playing":"",i].filter(Boolean).join(" "),r=t?'<text class="nc-logo__word" x="254" y="124">NurseCore</text>':"";return`
<svg class="${s}" viewBox="${t?"0 0 640 190":"70 20 178 168"}" role="img" aria-label="${Wu(a)}" xmlns="http://www.w3.org/2000/svg">
  <circle class="nc-logo__disc" cx="159" cy="104" r="69"/>
  <circle class="nc-logo__ring" cx="159" cy="104" r="69"/>
  <g class="nc-logo__cross">
    <rect class="nc-logo__bar nc-logo__bar--v" x="149" y="66" width="20" height="80" rx="6"/>
    <rect class="nc-logo__bar nc-logo__bar--h" x="119" y="94" width="80" height="20" rx="6"/>
  </g>
  ${r}
</svg>`.trim()}function Cr(n={}){const{animate:e=!0,showWordmark:t=!0,showReplay:i=!1,replayLabel:a="Repetir animación",className:s="",size:r=""}=n,o=r?`nc-logo--${r}`:"",l=i?`
      <button type="button" class="nc-logo__replay" data-nc-logo-replay aria-label="${Wu(a)}">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7"/>
          <path d="M3 4v5h5"/>
        </svg>
        <span>${qu(a)}</span>
      </button>`:"";return`
<div class="nc-logo ${o} ${s}" data-nc-logo>
  ${zp({animate:e,showWordmark:t})}
  ${l}
</div>`.trim()}function Hp(n){n&&(n.classList.remove("is-playing"),n.getBoundingClientRect(),n.classList.add("is-playing"))}function Yl(n=document){(n&&n.querySelectorAll?n:document).querySelectorAll("[data-nc-logo-replay]").forEach(t=>{t.dataset.ncLogoBound!=="1"&&(t.dataset.ncLogoBound="1",t.addEventListener("click",()=>{const i=t.closest("[data-nc-logo]"),a=i?i.querySelector(".nc-logo__svg"):null;Hp(a)}))})}function qu(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Wu(n){return qu(n).replace(/`/g,"&#96;")}const tt={mode:"login",profile:"profesional",forgotOpen:!1,draft:{nombre:"",email:"",institucion:"",codigoColegio:"",password:"",confirmPassword:""}};let ci=null;const Vp="Crea tu cuenta para acceder a herramientas clínicas, biblioteca y seguimiento según tu perfil.";function xa(){return tt.profile==="estudiante"}function Vn(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Gp(){return`
    <div class="auth__head">
      <p class="auth__eyebrow">Bienvenida</p>
      <h2 class="auth__title">¡Hola de nuevo!</h2>
      <p class="auth__subtitle">Accede a NurseCore</p>
    </div>

    <form id="auth-form" class="auth__form" novalidate>
      <div class="field">
        <label for="f-email">Correo electrónico o usuario</label>
        <input id="f-email" name="email" type="email" placeholder="tu@correo.com" autocomplete="username" value="${Vn(tt.draft.email)}" />
      </div>

      <div class="field">
        <label for="f-password">Contraseña</label>
        <div class="auth__password-wrap">
          <input id="f-password" name="password" type="password" placeholder="********" autocomplete="current-password" value="${Vn(tt.draft.password)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
        <div class="auth__forgot-row">
          <button type="button" class="auth__link" data-action="forgot">¿Olvidaste tu contraseña?</button>
        </div>
      </div>

      ${tt.forgotOpen?`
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
  `}function $p(){const n=xa();return`
    <div class="auth__head">
      <p class="auth__eyebrow">Registro</p>
      <h2 class="auth__title">Crea tu cuenta</h2>
      <p class="auth__subtitle">Empieza a usar NurseCore</p>
    </div>

    <div class="auth__note">
      <p>${Vn(Vp)}</p>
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
        <input id="f-nombre" name="nombre" type="text" placeholder="Ej. María López" autocomplete="name" value="${Vn(tt.draft.nombre)}" />
      </div>

      <div class="field">
        <label for="f-email">${n?"Correo institucional":"Correo electrónico"}</label>
        <input id="f-email" name="email" type="email" placeholder="${n?"tu@institucion.edu.pe":"tu@correo.com"}" autocomplete="email" value="${Vn(tt.draft.email)}" />
      </div>

      <div class="field" data-student-only ${n?"":"hidden"}>
        <label for="f-institucion">Institución</label>
        <input id="f-institucion" name="institucion" type="text" placeholder="Ej. Universidad Nacional de Enfermería" autocomplete="organization" value="${Vn(tt.draft.institucion)}" />
      </div>

      <div class="field" data-profesional-only ${n?"hidden":""}>
        <label for="f-colegio">Código de Colegio</label>
        <input id="f-colegio" name="codigoColegio" type="text" placeholder="Ej. CEP 12345" autocomplete="off" value="${Vn(tt.draft.codigoColegio)}" />
        <p class="field__hint">Este código nos ayuda a verificar que eres un profesional activo.</p>
      </div>

      <div class="field">
        <label for="f-password">Contraseña</label>
        <div class="auth__password-wrap">
          <input id="f-password" name="password" type="password" placeholder="Mínimo 4 caracteres" autocomplete="new-password" value="${Vn(tt.draft.password)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
      </div>

      <div class="field">
        <label for="f-password2">${n?"Vuelve a ingresar tu contraseña":"Vuelve a ingresar contraseña"}</label>
        <div class="auth__password-wrap">
          <input id="f-password2" name="password2" type="password" placeholder="Repite tu contraseña" autocomplete="new-password" value="${Vn(tt.draft.confirmPassword)}" />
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
  `}function qp(){return`
    <div class="auth">
      <div class="auth__card">
        <div class="auth__brand auth__brand--logo">
          ${Cr({animate:!0,showWordmark:!0,size:"md",showReplay:!1})}
        </div>

        ${tt.mode==="login"?Gp():$p()}
      </div>
    </div>
  `}function Xu(n){const e=new FormData(n);return{nombre:String(e.get("nombre")||"").trim(),email:String(e.get("email")||"").trim(),institucion:String(e.get("institucion")||"").trim(),codigoColegio:String(e.get("codigoColegio")||"").trim(),password:String(e.get("password")||""),confirmPassword:String(e.get("password2")||""),perfil:String(e.get("perfil")||tt.profile)}}function Ha(n){if(!n)return;const e=Xu(n);e.email,tt.draft.email=e.email,tt.draft.nombre=e.nombre,tt.draft.institucion=e.institucion,tt.draft.codigoColegio=e.codigoColegio,tt.draft.password=e.password,tt.draft.confirmPassword=e.confirmPassword,(e.perfil==="estudiante"||e.perfil==="profesional")&&(tt.profile=e.perfil)}function Fc(n,e){const t=n.querySelector("[data-err]");t&&(t.textContent=e,t.hidden=!e)}function Wp(n){return n.email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)?n.password?null:"Escribe tu contraseña.":"Escribe un correo electrónico válido.":"Escribe tu correo electrónico o usuario."}function Xp(n){return n.nombre.trim()?n.email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)?xa()&&!n.institucion.trim()?"Indica tu institución.":!xa()&&!n.codigoColegio.trim()?"Ingresa tu código de colegio.":n.password?n.password.length<4?"La contraseña debe tener al menos 4 caracteres.":n.confirmPassword?n.password!==n.confirmPassword?"Las contraseñas no coinciden.":null:"Vuelve a ingresar tu contraseña.":"Escribe una contraseña.":"El correo no tiene un formato válido.":xa()?"Escribe tu correo institucional.":"Escribe tu correo electrónico.":"Escribe tu nombre completo."}function ws(){ju(ci)}function ju(n){ci=n,n.innerHTML=qp(),Yl(n);const e=n.querySelector("#auth-form");e&&(n.querySelectorAll('[data-action="go-register"]').forEach(t=>{t.addEventListener("click",()=>{Ha(e),tt.mode="register",tt.forgotOpen=!1,ws()})}),n.querySelectorAll('[data-action="go-login"]').forEach(t=>{t.addEventListener("click",()=>{Ha(e),tt.mode="login",ws()})}),n.querySelectorAll('[data-action="forgot"]').forEach(t=>{t.addEventListener("click",()=>{Ha(e),tt.forgotOpen=!tt.forgotOpen,ws();const i=ci==null?void 0:ci.querySelector("#f-email");i&&i.focus()})}),n.querySelectorAll("[data-toggle-pass]").forEach(t=>{t.addEventListener("click",()=>{const i=t.getAttribute("data-toggle-pass"),a=i?n.querySelector("#"+CSS.escape(i)):null;if(!a)return;const s=a.type==="password";a.type=s?"text":"password",t.setAttribute("aria-pressed",s?"true":"false"),t.setAttribute("aria-label",s?"Ocultar contraseña":"Mostrar contraseña"),t.innerHTML=s?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 1 12 1 12s3.5 7.2 10 7.2c1.8 0 3.4-.5 4.8-1.1"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>'})}),e.querySelectorAll('input[name="perfil"]').forEach(t=>{t.addEventListener("change",()=>{Ha(e),tt.profile=t.value==="estudiante"?"estudiante":"profesional",ws();const i=ci==null?void 0:ci.querySelector("#f-email");i&&i.focus()})}),e.addEventListener("submit",async t=>{t.preventDefault(),Ha(e);const i=Xu(e),a=tt.mode==="login"?Wp(i):Xp(i);if(a){Fc(e,a);return}const s=e.querySelector('button[type="submit"]'),r=s.textContent;s.disabled=!0,s.textContent=tt.mode==="login"?"Entrando…":"Creando cuenta…";let o;if(tt.mode==="login")o=await bp(i.email,i.password);else if(o=await yp({nombre:i.nombre,email:i.email,password:i.password,rol:tt.profile}),o.ok)try{const l={...dn()};xa()&&i.institucion&&(l.universidad=i.institucion),!xa()&&i.codigoColegio&&(l.codigoColegio=i.codigoColegio),Hl(l)}catch{}if(s.disabled=!1,s.textContent=r,!o.ok){Fc(e,o.error||"No se pudo completar la acción.");return}re(tt.mode==="login"?`Hola, ${o.user.nombre}!`:`Cuenta creada. Bienvenido, ${o.user.nombre}!`,"ok"),tt.draft.password="",tt.draft.confirmPassword="",tt.draft.codigoColegio="",ps("/inicio")}))}const jp=Object.freeze(Object.defineProperty({__proto__:null,render:ju},Symbol.toStringTag,{value:"Module"})),Oc=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"],Uo=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];function fr(n){return String(n).padStart(2,"0")}function Yi(){const n=new Date;return`${n.getFullYear()}-${fr(n.getMonth()+1)}-${fr(n.getDate())}`}function Bc(n){return`${n.getFullYear()}-${fr(n.getMonth()+1)}-${fr(n.getDate())}`}function kc(n){const[e,t,i]=String(n||"").split("-").map(Number);return!e||!t||!i?n||"":`${i} de ${Uo[t-1]} de ${e}`}function Yp(n){if(!n)return"Todo el día";const[e,t]=n.split(":"),i=Number(e),a=i>=12?"PM":"AM";return`${i%12===0?12:i%12}:${t} ${a}`}function Ri(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Hr(n){return`
    <li class="stu-event">
      <span class="stu-event__time">${Yp(n.hora)}</span>
      <div class="stu-event__body">
        <strong>${Ri(n.titulo)}</strong>
        <span>${Ri(n.tipo||"Evento")}${n.lugar?` · ${Ri(n.lugar)}`:""}</span>
      </div>
      <button type="button" class="stu-event__del" data-del-event="${Ri(n.id)}" aria-label="Eliminar">×</button>
    </li>`}function Yu({title:n="Mi Agenda Académica",addLabel:e="+ Agregar evento"}={}){return`
    <div class="stu-panel stu-agenda" data-academic-agenda>
      <div class="stu-panel__head">
        <h2 class="h2-inline">${Ri(n)}</h2>
        <div class="stu-agenda__toolbar">
          <div class="stu-seg" data-agenda-view>
            <button type="button" class="stu-seg__btn is-active" data-view="mes">Mes</button>
            <button type="button" class="stu-seg__btn" data-view="semana">Semana</button>
            <button type="button" class="stu-seg__btn" data-view="hoy">Hoy</button>
          </div>
          <button type="button" class="btn btn--warm btn--sm" data-add-event>${Ri(e)}</button>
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
              <label for="ag-event-lugar">Lugar <small>(opcional)</small></label>
              <input id="ag-event-lugar" name="lugar" type="text" placeholder="Hospital, aula, virtual..." />
            </div>
          </div>
          <p class="auth__error" data-agenda-err hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="agenda-event-form">Guardar evento</button>
        </div>
      </div>
    </div>
  `}function Zu(n){var p,w;(w=(p=n.querySelector("[data-academic-agenda]"))==null?void 0:p.closest(".stu-panel"))!=null&&w.parentElement;const e=n.querySelector("[data-agenda-body]"),t=n.querySelector("[data-agenda-modal]"),i=n.querySelector("#agenda-event-form");if(!e||!t||!i)return;let a=ts(),s="mes",r=Yi();const o=E=>a.filter(b=>b.fecha===E).sort((b,M)=>(b.hora||"").localeCompare(M.hora||""));function l(E){E.querySelectorAll("[data-del-event]").forEach(b=>{b.addEventListener("click",M=>{M.stopPropagation(),Vf(b.dataset.delEvent),a=ts(),re("Evento eliminado.","info"),g()})})}function c(E,b,M){return`
      <button type="button" class="stu-inline-link" data-back-agenda>← Volver al mes</button>
      ${E.length?`<ul class="stu-event-list">${E.map(Hr).join("")}</ul>`:'<p class="stu-hint">Sin eventos para este día.</p>'}
      <div class="lib-form__actions"><button type="button" class="btn btn--primary btn--sm" data-add-selected-day="${Ri(b)}">+ Agregar evento este día</button></div>
      <p class="stu-hint">${kc(b)}</p>
    `}function d(){const E=new Date,M=(new Date(E.getFullYear(),E.getMonth(),1).getDay()+6)%7,A=new Date(E.getFullYear(),E.getMonth()+1,0).getDate(),P=[];for(let S=0;S<M;S++)P.push(null);for(let S=1;S<=A;S++)P.push(new Date(E.getFullYear(),E.getMonth(),S));let _=`<div class="calc-weekdays">${Oc.map(S=>`<span>${S}</span>`).join("")}</div><div class="calc-grid">`;P.forEach(S=>{if(!S){_+='<div class="calc-day calc-day--empty"></div>';return}const R=Bc(S),C=o(R);_+=`<div class="calc-day${R===Yi()?" calc-day--today":""}" data-day="${R}">
        <span class="calc-day__num">${S.getDate()}</span>
        ${C.length?`<span class="calc-day__dots">${"•".repeat(Math.min(C.length,3))}</span>`:""}
      </div>`}),_+="</div>",_+=`<p class="stu-hint">${Uo[E.getMonth()]} de ${E.getFullYear()} · clic en un día para ver sus eventos.</p>`,e.innerHTML=_,e.querySelectorAll(".calc-day[data-day]").forEach(S=>{S.addEventListener("click",()=>{var C,D;const R=S.dataset.day;r=R,e.innerHTML=c(o(R),R),l(e),(C=e.querySelector("[data-back-agenda]"))==null||C.addEventListener("click",d),(D=e.querySelector("[data-add-selected-day]"))==null||D.addEventListener("click",()=>x(R))})})}function h(){const E=new Date,b=new Date(E);b.setDate(b.getDate()-(b.getDay()+6)%7),e.innerHTML="";for(let M=0;M<7;M++){const A=new Date(b);A.setDate(b.getDate()+M);const P=Bc(A),_=o(P),S=document.createElement("div");S.className="stu-week-day"+(P===Yi()?" is-today":""),S.innerHTML=`
        <div class="stu-week-day__head">
          <strong>${Oc[M]}</strong>
          <span>${A.getDate()} ${Uo[A.getMonth()]}</span>
        </div>
        ${_.length?`<ul class="stu-event-list">${_.map(Hr).join("")}</ul>`:'<p class="stu-hint">Sin eventos.</p>'}
      `,e.appendChild(S)}l(e)}function u(){const E=Yi(),b=o(E);e.innerHTML=`
      <h3 class="stu-today-title">Hoy, ${kc(E)}</h3>
      ${b.length?`<ul class="stu-event-list">${b.map(Hr).join("")}</ul>`:'<p class="stu-hint">No hay eventos para hoy.</p>'}
      <p class="stu-hint">${b.length} ${b.length===1?"evento":"eventos"} en tu agenda.</p>
    `,l(e)}const f={mes:d,semana:h,hoy:u};function g(){(f[s]||d)(),n.querySelectorAll("[data-agenda-view] .stu-seg__btn").forEach(E=>{E.classList.toggle("is-active",E.dataset.view===s)})}n.querySelectorAll("[data-agenda-view] .stu-seg__btn").forEach(E=>{E.addEventListener("click",()=>{s=E.dataset.view,g()})});const x=(E=r||Yi())=>{const b=i.querySelector("#ag-event-fecha"),M=i.querySelector("[data-agenda-err]");M&&(M.hidden=!0,M.textContent=""),b.value=E,t.hidden=!1},m=()=>{t.hidden=!0};n.querySelectorAll("[data-add-event]").forEach(E=>E.addEventListener("click",()=>x(r||Yi()))),t.querySelectorAll("[data-close-modal]").forEach(E=>E.addEventListener("click",m)),t.addEventListener("click",E=>{E.target===t&&m()}),i.addEventListener("submit",E=>{E.preventDefault();const b=new FormData(i),M=String(b.get("titulo")||"").trim(),A=String(b.get("fecha")||""),P=i.querySelector("[data-agenda-err]");if(!M||!A){P&&(P.textContent="Completa el título y la fecha del evento.",P.hidden=!1);return}Hf({titulo:M,fecha:A,hora:String(b.get("hora")||""),tipo:String(b.get("tipo")||"Clase"),lugar:String(b.get("lugar")||"").trim()}),a=ts(),r=A,m(),i.reset(),re("Evento agregado a tu agenda.","ok"),g()}),g()}function Zp(n){const e=Ct();if(!e)return;const t=en(),i=gs(),a=ki(),s=Rf().map(jl).filter(Boolean).slice(0,5),r=Wt();n.innerHTML=`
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

    ${Yu({title:"Mi Agenda Académica",addLabel:"+ Agregar evento"})}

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

    ${s.length?`<div class="dash-recents"><h2 class="h2-inline">Visto recientemente</h2><div class="chip-row">${s.map(f=>`<a href="#/biblioteca/ver/${f.id}" class="chip chip--${f.type}"><span>${L(f.code||f.type)}</span>${L(f.title)}</a>`).join("")}</div></div>`:""}
  `;const o=n.querySelector("#dash-search"),l=n.querySelector("#dash-results"),c=n.querySelector("#dash-goog");let d=null;o.addEventListener("input",()=>{clearTimeout(d);const f=o.value.trim();d=setTimeout(()=>{if(!f){l.hidden=!0,l.innerHTML="";return}const g=h(f);l.innerHTML=`
        ${g.map(x=>`
              <a class="dash-result" href="#/biblioteca/ver/${x.id}">
                <span class="app-consult__badge app-consult__badge--${x.type}">${L(x.code||x.type)}</span>
                <span>${L(x.title)}</span>
              </a>`).join("")}
        ${g.length?"":'<p class="dash-result--empty">Sin resultados en la biblioteca.</p>'}
      `,l.hidden=!1},120)});function h(f){const g=f.toLowerCase();return ki().filter(x=>`${x.title} ${x.code} ${(x.tags||[]).join(" ")}`.toLowerCase().includes(g)).slice(0,6)}c.addEventListener("click",()=>{const f=o.value.trim();if(!f){u();return}window.open(`https://www.google.com/search?q=${encodeURIComponent(f)}`,"_blank","noopener")}),o.addEventListener("keydown",f=>{if(f.key==="Enter"){f.preventDefault();const g=o.value.trim();g&&window.open(`https://www.google.com/search?q=${encodeURIComponent(g)}`,"_blank","noopener")}}),n.dataset.closeBound||(n.dataset.closeBound="1",document.addEventListener("click",f=>{n.querySelectorAll(".dash-results").forEach(g=>{!g.contains(f.target)&&!g.previousElementSibling.contains(f.target)&&(g.hidden=!0)})}));function u(){l.innerHTML='<p class="dash-result--empty">Escribe algo para buscar.</p>',l.hidden=!1}Zu(n)}const Kp=Object.freeze(Object.defineProperty({__proto__:null,render:Zp},Symbol.toStringTag,{value:"Module"})),Jp=[{id:"todo",label:"Todo"},{id:"guias",label:"Guías"},{id:"farmacologia",label:"Farmacología"},{id:"favoritos",label:"★ Favoritos"},{id:"descargar",label:"↧ Descargar"}],Qp={guias:"manual",farmacologia:"vademecum"},em=[{titulo:"Lavado de manos quirúrgico",tema:"Bioseguridad",q:"lavado de manos quirúrgico enfermería técnica"},{titulo:"Toma de signos vitales correcta",tema:"Valoración",q:"toma de signos vitales enfermería temperatura pulso respiración presión"},{titulo:"Administración segura de medicamentos",tema:"Farmacología",q:"regla de los 5 correctos administración de medicamentos enfermería"},{titulo:"Cateterismo urinario femenino",tema:"Procedimiento invasivo",q:"sondaje vesical femenino técnica enfermería"},{titulo:"Vendaje de miembros inferiores",tema:"Cuidados",q:"técnica de vendaje miembro inferior enfermería"},{titulo:"RCP básico en adulto",tema:"Emergencia",q:"reanimación cardiopulmonar básico adulto RCP"}],Ku=[{id:"analgesicos",nombre:"Analgésicos y antitérmicos",keywords:["paracetamol","ibuprofeno","analgesico","antipiretico","dolor","fiebre","aines"]},{id:"antibioticos",nombre:"Antibióticos",keywords:["antibiotico","penicilina","amoxicilina","infeccion","bacteria"]},{id:"gastro",nombre:"Gastroprotección y digestivo",keywords:["gastritis","reflujo","ulcera","protector","proteccion gastrica","inhibidor de bomba"]},{id:"respiratorio",nombre:"Respiratorio y broncodilatadores",keywords:["asma","broncodilatador","sibilancia","epoc","inhalato","broncoespasmo"]},{id:"carbio",nombre:"Cardiovascular e hipertensión",keywords:["hipertension","presion arterial","ara ii","antihipertensivo","corazon","cardio"]},{id:"diabetes",nombre:"Diabetes y antidiabéticos",keywords:["diabetes","glucosa","antidiabetico","insulina","metformina"]}],it={tab:"todo",query:"",grupo:"todos",ambito:"adulto",agregando:!1};function Ju(n,e={}){if(e&&e.id){Fo(n,e.id);return}Zl(n)}function Qu(n){const e=`${n.title} ${n.code} ${(n.tags||[]).join(" ")}`.toLowerCase(),t=Ku.find(i=>i.keywords.some(a=>e.includes(a)));return t?t.id:"otros"}function tm(n,e){const t=(n.meta||[]).find(([i])=>i.toLowerCase().includes(e));return t?t[1]:""}function nm(){const n=Qp[it.tab];return it.tab==="favoritos"||it.tab==="descargar"?(it.tab==="favoritos"?wf():Pf()).map(jl).filter(Boolean).filter(t=>Tp(t,it.query)):zu(it.query,n||"all")}function im(n){var t,i;const e=(((i=(t=n.sections)==null?void 0:t[0])==null?void 0:i.p)||"").slice(0,130);return`
    <article class="lib-card lib-card--${n.type}">
      <div class="lib-card__top">
        <span class="lib-card__badge">${L(n.code||wa(n.type))}</span>
        <span class="lib-card__actions">
          <button type="button" class="lib-card__star" data-fav="${L(n.id)}" aria-pressed="${ss(n.id)}" title="Favorito">
            ${ss(n.id)?"★":"☆"}
          </button>
          <button type="button" class="lib-card__dl" data-dl="${L(n.id)}" aria-pressed="${Do(n.id)}" title="Guardar en descargas">
            ${Do(n.id)?"✓":"↧"}
          </button>
        </span>
      </div>
      <h3><a href="#/biblioteca/ver/${n.id}">${L(n.title)}</a></h3>
      <p>${L(e)}${e.length>=130?"…":""}</p>
      <div class="lib-card__foot">
        <span class="lib-card__type">${L(wa(n.type))}</span>
        <a class="stu-inline-link" href="#/biblioteca/ver/${n.id}">Abrir →</a>
      </div>
    </article>`}function am(n){var i,a;const e=it.ambito==="pediatrico"?"pedi":"adulto",t=tm(n,e);return`
    <div class="ficha">
      <h4>${L(n.title)}</h4>
      <span class="ficha__sub">${L(n.code||"")}</span>
      <p class="ficha__dosis${t?"":" faded"}">${L(t||`Sin dosis para ${it.ambito}.`)}</p>
      <p class="ficha__meta">${L((((a=(i=n.meta)==null?void 0:i[0])==null?void 0:a[1])||"").slice(0,90))}</p>
      <a class="stu-inline-link" href="#/biblioteca/ver/${n.id}">Ficha completa →</a>
    </div>`}function sm(){return it.tab==="favoritos"?"★ Tus favoritos":it.tab==="descargar"?"↧ Tus descargas":it.tab==="guias"?"Guías y procedimientos":it.tab==="farmacologia"?"Vademécum y dosis":"Todo el material"}function rm(){return`
    <section class="stu-section">
      <h2 class="stu-subhead">Videos recomendados</h2>
      <div class="mod-grid mod-grid--videos">
        ${em.map(n=>`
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
    </section>`}function om(n){const e={};return n.forEach(i=>{const a=Qu(i);e[a]=(e[a]||0)+1}),`
    <section class="stu-section">
      <div class="lib-filters" data-grupos>${[{id:"todos",nombre:"Todos los grupos"},...Ku,{id:"otros",nombre:"Otros"}].filter(i=>i.id==="todos"||e[i.id]).map(i=>`
      <button type="button" class="lib-filter ${it.grupo===i.id?"is-active":""}" data-grupo="${i.id}">
        ${L(i.nombre)} <span>${e[i.id]||n.length}</span>
      </button>`).join("")}</div>
      <div class="stu-panel__head">
        <h2 class="stu-subhead">Dosis de referencia</h2>
        <div class="stu-seg" data-ambito>
          <button type="button" class="stu-seg__btn${it.ambito==="adulto"?" is-active":""}" data-ambito-btn="adulto">Adulto</button>
          <button type="button" class="stu-seg__btn${it.ambito==="pediatrico"?" is-active":""}" data-ambito-btn="pediatrico">Pediátrico</button>
        </div>
      </div>
      <div data-fichas>
        ${n.length?`<div class="lib-grid">${n.map(am).join("")}</div>`:'<div class="lib-empty"><p>Ningún fármaco coincide con tu búsqueda.</p></div>'}
      </div>
    </section>`}function lm(){const n=nm();return it.tab!=="farmacologia"||it.grupo==="todos"?n:n.filter(e=>Qu(e)===it.grupo)}function Pi(n){const e=lm(),t=n.querySelector("[data-lib-content]"),i=`
    <div class="lib-genre">
      <span class="lib-genre__label">${sm()}</span>
      <span class="lib-genre__count">${e.length} resultado${e.length===1?"":"s"}</span>
    </div>

    ${e.length?`<div class="lib-grid">${e.map(im).join("")}</div>`:'<div class="lib-empty"><p>No hay entradas que coincidan con esta vista.</p><p class="muted">Prueba con otra pestaña o con otra palabra.</p></div>'}
    ${it.tab==="guias"&&e.length?rm():""}
    ${it.tab==="farmacologia"?om(e):""}`;t.innerHTML=i,cm(n)}function cm(n){n.querySelectorAll("[data-fav]").forEach(e=>{e.addEventListener("click",()=>{xu(e.dataset.fav),re(ss(e.dataset.fav)?"Agregado a favoritos.":"Quitado de favoritos.","info"),Pi(n)})}),n.querySelectorAll("[data-dl]").forEach(e=>{e.addEventListener("click",()=>{Su(e.dataset.dl),re("Guardado en tus descargas.","ok"),Pi(n)})}),n.querySelectorAll("[data-grupo]").forEach(e=>{e.addEventListener("click",()=>{it.grupo=e.dataset.grupo,Pi(n)})}),n.querySelectorAll("[data-ambito-btn]").forEach(e=>{e.addEventListener("click",()=>{it.ambito=e.dataset.ambitoBtn,Pi(n)})})}function Zl(n){n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Material de consulta</span>
      <h1>Biblioteca</h1>
      <p>NANDA · NIC · NOC · Guías de procedimientos · Farmacología, todo en un solo lugar.</p>
    </div>

    <div class="lib-toolbar">
      <div class="lib-tabs">
        ${Jp.map(i=>`
          <button type="button" class="lib-tab ${it.tab===i.id?"is-active":""}" data-tab="${i.id}">
            ${i.label}
          </button>`).join("")}
      </div>

      <div class="lib-search">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" placeholder="Buscar por código, título o palabra clave…" autocomplete="off" value="${L(it.query)}" />
      </div>

      <button type="button" class="btn btn--ghost btn--sm lib-add" data-action="add">
        ${it.agregando?"← Cerrar":"+ Agregar contenido"}
      </button>
    </div>

    <div data-lib-add>${it.agregando?dm():""}</div>
    <div data-lib-content></div>
  `;const e=n.querySelectorAll(".lib-tabs [data-tab]");e.forEach(i=>{i.addEventListener("click",()=>{it.tab=i.dataset.tab,it.grupo="todos",e.forEach(a=>a.classList.toggle("is-active",a===i)),Pi(n)})});const t=n.querySelector(".lib-search input");t.addEventListener("input",()=>{it.query=t.value,Pi(n)}),n.querySelector('[data-action="add"]').addEventListener("click",()=>{it.agregando=!it.agregando,Zl(n)}),um(n),Pi(n)}function dm(){return`
    <form class="lib-form" data-custom-form novalidate>
      <div class="field">
        <label for="ce-type">Tipo</label>
        <select id="ce-type" name="type">
          ${["nanda","nic","noc","vademecum","manual"].map(n=>`<option value="${n}">${wa(n)}</option>`).join("")}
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
    </form>`}function um(n){var t;(t=n.querySelector("[data-cancel-add]"))==null||t.addEventListener("click",()=>{it.agregando=!1,Zl(n)});const e=n.querySelector("[data-custom-form]");e&&e.addEventListener("submit",i=>{i.preventDefault();const a=new FormData(e),s=String(a.get("title")||"").trim(),r=String(a.get("code")||"").trim(),o=String(a.get("type")||"nanda"),l=String(a.get("tags")||"").split(",").map(u=>u.trim().replace(/^#/,"")).filter(Boolean),c=hm(String(a.get("sections")||"")),d=e.querySelector("[data-err]");if(!s){d.textContent="Escribe un título para la entrada.",d.hidden=!1;return}if(!c.length){d.textContent="Agrega al menos un bloque de contenido.",d.hidden=!1;return}it.agregando=!1;const h=If({type:o,code:r||wa(o),title:s,tags:l,sections:c});re("Entrada agregada a tu biblioteca.","ok"),ps(`/biblioteca/ver/${h.id}`)})}function hm(n){const e=[];let t={h:"",p:[]};const i=()=>{t.p.length&&e.push({h:t.h,p:t.p.join(`
`)}),t={h:"",p:[]}};return n.split(`
`).forEach(a=>{const s=a.match(/^##\s+(.*)$/);s?(i(),t.h=s[1].trim()):a.trim()&&t.p.push(a)}),i(),e}function Fo(n,e){var s;const t=jl(e);if(!t){n.innerHTML=`
      <div class="view-head"><h1>Entrada no encontrada</h1></div>
      <a href="#/biblioteca" class="btn btn--ghost">← Volver a la biblioteca</a>
    `;return}Cf(t.id);const i=ss(t.id),a=Do(t.id);n.innerHTML=`
    <div class="detail">
      <div class="detail__head">
        <a href="#/biblioteca" class="btn btn--ghost btn--sm">← Biblioteca</a>
        <span class="lib-card__type">${L(wa(t.type))}</span>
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
        <a href="${mm(t)}" target="_blank" rel="noopener" class="btn btn--ghost">
          Buscar en Google
        </a>
        ${t.custom?'<button type="button" class="btn btn--danger-ghost" data-action="remove">Eliminar entrada</button>':""}
      </div>

      <div class="detail__body">
        ${t.meta&&t.meta.length?fm(t.meta):""}
        ${(t.sections||[]).map(pm).join("")}
      </div>
    </div>
  `,n.querySelector('[data-action="fav"]').addEventListener("click",()=>{xu(t.id),re(ss(t.id)?"Agregado a favoritos.":"Quitado de favoritos.","info"),Fo(n,t.id)}),n.querySelector('[data-action="download"]').addEventListener("click",()=>{gm(t),Fo(n,t.id)}),(s=n.querySelector('[data-action="remove"]'))==null||s.addEventListener("click",()=>{Nf(t.id),re("Entrada eliminada.","info"),ps("/biblioteca")})}function fm(n){return`
    <table class="detail__meta">
      ${n.map(([e,t])=>`<tr><th>${L(e)}</th><td>${L(t)}</td></tr>`).join("")}
    </table>`}function pm(n){return`
    <section class="detail__section">
      ${n.h?`<h2>${L(n.h)}</h2>`:""}
      <p>${L(n.p)}</p>
    </section>`}function mm(n){const e=`${n.title} ${n.type==="vademecum"?"ficha técnica enfermería":""} enfermería`;return`https://www.google.com/search?q=${encodeURIComponent(e)}`}function gm(n){const e=[];e.push(`# ${n.title}`),e.push(`Tipo: ${wa(n.type)} · Código: ${n.code}`),e.push(""),n.tags&&n.tags.length&&e.push(`Etiquetas: ${n.tags.map(s=>`#${s}`).join(" ")}`),e.push(""),n.meta&&n.meta.length&&(n.meta.forEach(([s,r])=>e.push(`- **${s}:** ${r}`)),e.push("")),(n.sections||[]).forEach(s=>{e.push(`## ${s.h||""}`),e.push(""),e.push(s.p),e.push("")}),e.push("---"),e.push("Generado con NurseCore.");const t=new Blob([e.join(`
`)],{type:"text/markdown;charset=utf-8"}),i=URL.createObjectURL(t),a=document.createElement("a");a.href=i,a.download=`nursecore-${n.id}.md`,document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(i),3e3),Su(n.id),re("Descargado como archivo .md","ok")}const zc=Object.freeze(Object.defineProperty({__proto__:null,render:Ju},Symbol.toStringTag,{value:"Module"}));let vs=null,Rr=null;function vm(n){Rr=n,vs=null,_s(n)}function Ca(n){return[n.nombres,n.apellidoPaterno,n.apellidoMaterno].filter(Boolean).join(" ")}function _s(n){const e=en();n.innerHTML=`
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
    `};function a(s){const o=kl(s.id)[0]||null,l=o?`${o.fecha} ${o.hora} · ${o.temperatura??"—"}°C`:"Sin controles";return`
      <tr>
        <td class="mono">${L(s.hc)}</td>
        <td class="mono">${L(s.cama||"—")}</td>
        <td>
          <strong>${L(Ca(s))}</strong>
          <small class="sv-row-sub">${L(s.nombres||"")?`${L(s.nombres)}`:""}</small>
        </td>
        <td><span class="muted">${L(l)}</span></td>
        <td class="sv-row-actions">
          <button type="button" class="btn btn--primary btn--sm" data-select="${s.id}">Signos</button>
          <button type="button" class="btn btn--ghost btn--sm" data-edit="${s.id}">Editar</button>
          <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-del="${s.id}">Eliminar</button>
        </td>
      </tr>
    `}n.querySelector("#sv-search").addEventListener("input",i),n.querySelector('[data-action="goto"]').addEventListener("click",()=>{const s=(n.querySelector("#sv-goto").value||"").trim();if(!s)return;const r=Au(s),o=e.find(c=>String(c.cama).toLowerCase()===s.toLowerCase()),l=r||o;if(!l){re("No se encontró ningún paciente con esa cama o historia clínica.","error");return}Hc(l.id),re(`Paciente seleccionado: ${Ca(l)}`,"ok")}),n.querySelector("#sv-goto").addEventListener("keydown",s=>{s.key==="Enter"&&n.querySelector('[data-action="goto"]').click()}),n.querySelector('[data-action="new-patient"]').addEventListener("click",()=>{Mm(n)}),t.addEventListener("click",async s=>{const r=s.target.closest("[data-select]"),o=s.target.closest("[data-edit]"),l=s.target.closest("[data-del]");r&&Hc(r.dataset.select),o&&nh(n,o.dataset.edit),l&&ih(n,l.dataset.del)}),i()}function Hc(n){vs=n,bs(Rr)}function bs(n){const e=en().find(a=>a.id===vs);if(!e){_s(n);return}const t=kl(e.id),i=t[0]||null;n.innerHTML=`
    <div class="view-head view-head--row">
      <div>
        <a href="#/signos-vitales" class="btn btn--ghost btn--sm">← Pacientes</a>
        <h1>${L(Ca(e))}</h1>
        <p class="muted mono">HC ${L(e.hc)} · Cama ${L(e.cama||"—")}</p>
      </div>
      <div class="sv-head-actions">
        <button type="button" class="btn btn--primary btn--sm" data-action="new-control">+ Nuevo control</button>
        <button type="button" class="btn btn--ghost btn--sm" data-action="edit-patient">Editar paciente</button>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-action="del-patient">Eliminar</button>
      </div>
    </div>

    <div class="sv-cards">
      ${Va("Temperatura",(i==null?void 0:i.temperatura)??"—",bm(i==null?void 0:i.temperatura),"°C")}
      ${Va("Presión arterial",i?`${i.paSistolica??"—"}/${i.paDiastolica??"—"}`:"—","pa","mmHg")}
      ${Va("Frecuencia cardíaca",(i==null?void 0:i.fc)!=null?i.fc:"—",ym(i==null?void 0:i.fc),"lpm")}
      ${Va("Frec. respiratoria",(i==null?void 0:i.fr)!=null?i.fr:"—",xm(i==null?void 0:i.fr),"rpm")}
      ${Va("Saturación O₂",(i==null?void 0:i.spo2)!=null?i.spo2:"—",Sm(i==null?void 0:i.spo2),"%")}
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
            ${t.map(a=>_m(a)).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `,n.querySelector('[data-action="new-control"]').addEventListener("click",()=>{Am(e)}),n.querySelector('[data-action="edit-patient"]').addEventListener("click",()=>{nh(n,e.id)}),n.querySelector('[data-action="del-patient"]').addEventListener("click",()=>{ih(n,e.id)}),n.querySelectorAll("[data-del-control]").forEach(a=>{a.addEventListener("click",()=>{Df(a.dataset.delControl),re("Control eliminado.","info"),bs(n)})}),n.querySelectorAll("[data-edit-control]").forEach(a=>{a.addEventListener("click",()=>{Tm(e,a.dataset.editControl)})})}function Va(n,e,t,i){return`
    <div class="sv-card">
      <span class="sv-card__label">${n}</span>
      <span class="sv-card__value ${t}">${L(String(e))}<small>${i}</small></span>
    </div>
  `}function _m(n){const e=(n.observaciones||"").split(`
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
  `}function bm(n){return n==null?"is-neutral":n>=39?"is-crit":n>37.5||n<35?"is-warn":"is-ok"}function ym(n){return n==null?"is-neutral":n>120||n<50?"is-crit":n>100||n<60?"is-warn":"is-ok"}function xm(n){return n==null?"is-neutral":n>30||n<10?"is-crit":n>20?"is-warn":"is-ok"}function Sm(n){return n==null?"is-neutral":n<90?"is-crit":n<95?"is-warn":"is-ok"}function ys({title:n,body:e,okLabel:t="Guardar"}){return new Promise(i=>{const a=document.createElement("div");a.className="modal-overlay",a.innerHTML=`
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
    `;const s=o=>{a.remove(),document.body.style.overflow="",i(o)};a.addEventListener("click",o=>{(o.target===a||o.target.closest("[data-close]")||o.target.closest("[data-cancel]"))&&s(null)}),a.querySelector("form").addEventListener("submit",o=>{o.preventDefault(),s(new FormData(a.querySelector("form")))}),document.body.style.overflow="hidden",document.body.appendChild(a);const r=a.querySelector("input, select, textarea");r&&r.focus()})}function eh(n=null){const e=(t,i="")=>L((n==null?void 0:n[t])??i);return`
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
  `}function th(n){const e=i=>String(n.get(i)||"").trim(),t=i=>{const a=n.get(i);if(a===null||a===""||a===void 0)return null;const s=Number(a);return Number.isFinite(s)?s:null};return{dni:e("dni"),hc:e("hc"),cama:e("cama"),nombres:e("nombres"),apellidoPaterno:e("apellidoPaterno"),apellidoMaterno:e("apellidoMaterno"),sexo:e("sexo"),fechaNacimiento:e("fechaNacimiento"),celular:e("celular"),seguro:e("seguro"),establecimiento:e("establecimiento"),servicio:e("servicio"),diagnosticoMedico:e("diagnosticoMedico"),diagnosticoEnfermeria:e("diagnosticoEnfermeria"),alergias:e("alergias"),antecedentes:e("antecedentes"),peso:t("peso"),talla:t("talla"),religion:e("religion"),fechaIngreso:e("fechaIngreso"),fechaEgreso:e("fechaEgreso"),observaciones:e("observaciones")}}async function Mm(n){const e=await ys({title:"Nuevo paciente",body:eh(),okLabel:"Registrar paciente"});if(!e)return;const t=String(e.get("hc")||"").trim(),i=String(e.get("nombres")||"").trim();if(!t||!i){re("La historia clínica y los nombres son obligatorios.","error");return}if(Au(t)){re(`Ya existe un paciente con la historia clínica ${t}.`,"error");return}Eu(th(e)),re("Paciente registrado.","ok"),_s(n)}async function nh(n,e){const t=en().find(s=>s.id===e);if(!t)return;const i=await ys({title:"Editar paciente",body:eh(t),okLabel:"Guardar cambios"});if(!i)return;if(!String(i.get("nombres")||"").trim()){re("Los nombres son obligatorios.","error");return}Eu({id:e,...th(i)}),re("Paciente actualizado.","ok"),vs===e?bs(n):_s(n)}async function ih(n,e){const t=en().find(a=>a.id===e);!t||!await ys({title:"Eliminar paciente",body:`<p>¿Seguro que deseas eliminar a <strong>${L(Ca(t))}</strong> y todo su historial de signos vitales?</p>`,okLabel:"Sí, eliminar"})||(Lf(e),vs=null,re("Paciente eliminado.","info"),_s(n))}function Em(){const n=new Date,e=t=>String(t).padStart(2,"0");return{fecha:`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`,hora:`${e(n.getHours())}:${e(n.getMinutes())}`}}function ah(n=null){const e=Em(),t=(a,s="")=>n&&n[a]!=null?n[a]:s,i=(a,s,r,o="any",l,c="")=>`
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
  `}async function Am(n){const e=await ys({title:`Nuevo control · ${Ca(n)}`,body:ah(),okLabel:"Guardar control"});if(!e)return;const t=sh(e);if(!t.ok){re(t.error,"error");return}Tu({...t.data,patientId:n.id}),re("Control guardado.","ok"),bs(Rr)}async function Tm(n,e){const i=kl(n.id).find(r=>r.id===e);if(!i)return;const a=await ys({title:`Editar control · ${Ca(n)}`,body:ah(i),okLabel:"Guardar cambios"});if(!a)return;const s=sh(a);if(!s.ok){re(s.error,"error");return}Tu({...s.data,id:e,patientId:n.id}),re("Control actualizado.","ok"),bs(Rr)}function sh(n){const e={fecha:String(n.get("fecha")||"").trim(),hora:String(n.get("hora")||"").trim(),temperatura:Si(n.get("temperatura")),paSistolica:Si(n.get("paSistolica")),paDiastolica:Si(n.get("paDiastolica")),fc:Si(n.get("fc")),fr:Si(n.get("fr")),spo2:Si(n.get("spo2")),peso:Si(n.get("peso")),observaciones:String(n.get("observaciones")||"").trim()};return e.fecha?e.hora?e.temperatura!=null&&(e.temperatura<30||e.temperatura>45)?{ok:!1,error:"Temperatura fuera del rango posible (30–45 °C)."}:e.paSistolica!=null&&(e.paSistolica<50||e.paSistolica>260)?{ok:!1,error:"Presión sistólica fuera del rango (50–260)."}:e.paDiastolica!=null&&(e.paDiastolica<30||e.paDiastolica>160)?{ok:!1,error:"Presión diastólica fuera del rango (30–160)."}:e.paSistolica!=null&&e.paDiastolica!=null&&e.paSistolica<=e.paDiastolica?{ok:!1,error:"La presión sistólica debe ser mayor que la diastólica."}:e.fc!=null&&(e.fc<20||e.fc>250)?{ok:!1,error:"Frecuencia cardíaca fuera del rango (20–250)."}:e.fr!=null&&(e.fr<4||e.fr>80)?{ok:!1,error:"Frecuencia respiratoria fuera del rango (4–80)."}:e.spo2!=null&&(e.spo2<50||e.spo2>100)?{ok:!1,error:"Saturación fuera del rango (50–100 %)."}:e.peso!=null&&(e.peso<1||e.peso>300)?{ok:!1,error:"Peso fuera del rango (1–300 kg)."}:{ok:!0,data:e}:{ok:!1,error:"La hora es obligatoria."}:{ok:!1,error:"La fecha es obligatoria."}}function Si(n){if(n===""||n==null)return null;const e=Number(n);return Number.isFinite(e)?e:null}const wm=Object.freeze(Object.defineProperty({__proto__:null,render:vm},Symbol.toStringTag,{value:"Module"}));function Cm(n){if(!n)return()=>{};const e=n.getContext("2d",{alpha:!1}),t=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let i,a,s,r=[],o=null,l=null,c=!1;const d="#073234",h=["rgba(227, 169, 59, ALPHA)","rgba(27, 156, 151, ALPHA)","rgba(251, 248, 241, ALPHA)"];function u(){const M=n.parentElement.getBoundingClientRect();s=Math.min(window.devicePixelRatio||1,2),i=M.width,a=M.height,n.width=i*s,n.height=a*s,n.style.width=i+"px",n.style.height=a+"px",e.setTransform(s,0,0,s,0,0)}function f(){const M=1+Math.random()*2.2;return{x:Math.random()*i,y:Math.random()*a,radius:M,baseAlpha:.15+Math.random()*.35,color:h[Math.floor(Math.random()*h.length)],speedX:(Math.random()-.5)*.12,speedY:-.05-Math.random()*.12,drift:Math.random()*Math.PI*2,driftSpeed:.002+Math.random()*.003}}function g(){const M=Math.min(60,Math.floor(i*a/14e3));r=Array.from({length:M},f)}function x(){e.fillStyle=d,e.fillRect(0,0,i,a),r.forEach(M=>{e.beginPath(),e.fillStyle=M.color.replace("ALPHA",(M.baseAlpha*.6).toFixed(2)),e.arc(M.x,M.y,M.radius,0,Math.PI*2),e.fill()})}function m(){e.fillStyle=d,e.fillRect(0,0,i,a),r.forEach(M=>{M.drift+=M.driftSpeed,M.x+=M.speedX+Math.sin(M.drift)*.05,M.y+=M.speedY,M.y<-10&&(M.y=a+10,M.x=Math.random()*i),M.x<-10&&(M.x=i+10),M.x>i+10&&(M.x=-10);const A=.7+.3*Math.sin(M.drift*1.7);e.beginPath(),e.fillStyle=M.color.replace("ALPHA",(M.baseAlpha*A).toFixed(2)),e.arc(M.x,M.y,M.radius,0,Math.PI*2),e.fill()}),o=requestAnimationFrame(m)}function p(){if(!c){if(c=!0,u(),g(),t){x();return}o||m()}}function w(){c=!1,o&&(cancelAnimationFrame(o),o=null)}const E=()=>{t||(document.hidden?w():c||p())},b=()=>{clearTimeout(l),l=setTimeout(()=>{u(),g()},150)};return document.addEventListener("visibilitychange",E),window.addEventListener("resize",b),p(),()=>{document.removeEventListener("visibilitychange",E),window.removeEventListener("resize",b),clearTimeout(l),w()}}const Rm=".feature-card, .feature-item, .objective-item, .team-card";function Pm(n=document,{navLinks:e=null}={}){const t=n.querySelectorAll(".section");if(!t.length)return()=>{};const i={root:null,rootMargin:"0px 0px -100px 0px",threshold:.1},a=new IntersectionObserver(o=>{o.forEach(l=>{const c=l.target.querySelectorAll(Rm);l.isIntersecting?(l.target.classList.add("visible"),c.length&&c.forEach((d,h)=>{d.style.transitionDelay=`${h*.08}s`,d.classList.add("visible")})):(l.target.classList.remove("visible"),c.length&&c.forEach(d=>{d.style.transitionDelay="0s",d.classList.remove("visible")}))})},i);t.forEach(o=>a.observe(o));let s=null;const r=e?Array.prototype.slice.call(e):n.querySelectorAll(".landing-nav__link");return r&&r.length&&(s=new IntersectionObserver(o=>{o.forEach(l=>{if(l.isIntersecting){const c=l.target.id;r.forEach(d=>{const h=(d.getAttribute("href")||"").replace(/^#/,"");d.classList.toggle("active",h===c)})}})},{rootMargin:"-40% 0px -55% 0px"}),n.querySelectorAll(".section[id]").forEach(o=>s.observe(o))),()=>{a.disconnect(),s&&s.disconnect()}}function Lm(n){const e=document.getElementById("tpl-sobre-nosotros");if(!e)return n.innerHTML='<div class="view-head"><h1>Sobre nosotros</h1></div>',()=>{};n.innerHTML="",n.appendChild(e.content.cloneNode(!0));const t=n.querySelector("[data-sobre-logo]");t&&(t.innerHTML=Cr({animate:!0,showWordmark:!0,size:"lg",showReplay:!1}),Yl(t));const i=document.createElement("a");i.className="back-to-app",i.href="#/inicio",i.innerHTML=`
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
    <span>Volver a la app</span>
  `,n.appendChild(i);const a=l=>{const c=l.target.closest('a[href^="#"]');if(!c)return;const d=c.getAttribute("href").replace(/^#/,"");if(!d||d.startsWith("/"))return;const h=n.querySelector(`#${d}`);h&&(l.preventDefault(),h.scrollIntoView({behavior:"smooth",block:"start"}),history.replaceState(null,"","#/sobre-nosotros"))};n.addEventListener("click",a);const s=n.querySelector("#hero-canvas"),r=Cm(s),o=Pm(n);return()=>{n.removeEventListener("click",a),r(),o()}}const Dm=Object.freeze(Object.defineProperty({__proto__:null,render:Lm},Symbol.toStringTag,{value:"Module"})),ns=["#167d82","#3D5A99","#A64A5A","#3E7D5A","#B07818","#6D45A5","#4C5B65","#0E7F79"];function Im(n){return(n==null?void 0:n.rol)==="estudiante"}function Vc(n,e){const t=(String(n||"?").trim().charAt(0)||"?").toUpperCase(),i=ns.includes(e)?e:ns[0],a='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="'+i+'" stop-opacity="0.95"/><stop offset="100%" stop-color="'+i+'" stop-opacity="0.65"/></linearGradient></defs><rect width="96" height="96" rx="48" fill="url(#g)"/><text x="48" y="54" text-anchor="middle" font-family="IBM Plex Sans,Arial,sans-serif" font-size="38" font-weight="600" fill="#ffffff">'+t+"</text></svg>";return"data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(a)}function Gc(n){return new Promise((e,t)=>{const i=new FileReader;i.onload=()=>e(String(i.result||"")),i.onerror=()=>t(new Error("No se pudo leer el archivo.")),i.readAsDataURL(n)})}function Nm(n){const e=Ct();if(!e)return;const t=dn(),i=Im(e),a=!!t.nombreBloqueado,s=t.codigoUsuario||t.codigo||"—",r=t.foto||"",o=t.correoInstitucional||(i?e.email:""),l=t.correoPersonal||(i?"":e.email);n.innerHTML=`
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
            ${ns.map((S,R)=>'<button type="button" class="account-avatar-color" data-avatar-color="'+S+'" style="--av:'+S+'" aria-label="Color '+(R+1)+'"></button>').join("")}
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
  `;let c=r,d=ns[0],h=t.institucionCambioDoc||null;const u=String(t.universidad||"").trim(),f=n.querySelector("#acc-photo-preview"),g=n.querySelector("#acc-photo-note");function x(S){var R;c=S||"",S?f.innerHTML='<img src="'+L(S)+'" alt="Foto de perfil" />':f.innerHTML='<span class="account-photo__placeholder">'+L((((R=Ct())==null?void 0:R.nombre)||"?").trim().charAt(0).toUpperCase()||"?")+"</span>",g.textContent=S?"Imagen lista para guardarse (almacenamiento local).":"Aún no tienes foto. Puedes subir una o crear un avatar."}n.querySelector("#acc-foto-input").addEventListener("change",async S=>{const R=S.target.files&&S.target.files[0];if(R){if(!R.type.startsWith("image/")){re("Selecciona una imagen válida.","error");return}if(R.size>2*1024*1024){re("La imagen debe pesar máximo 2 MB.","error");return}try{const C=await Gc(R);x(C)}catch{re("No se pudo cargar la imagen.","error")}}});const m=n.querySelector("#acc-avatar-maker");n.querySelector("#acc-avatar-toggle").addEventListener("click",()=>{m.hidden=!m.hidden}),n.querySelectorAll("[data-avatar-color]").forEach(S=>{S.addEventListener("click",()=>{var C;d=S.getAttribute("data-avatar-color")||ns[0],n.querySelectorAll("[data-avatar-color]").forEach(D=>D.classList.toggle("is-active",D===S));const R=Vc(((C=Ct())==null?void 0:C.nombre)||"N",d);x(R)})}),n.querySelector("#acc-avatar-apply").addEventListener("click",()=>{var R,C;const S=Vc(((R=n.querySelector("#acc-nombre"))==null?void 0:R.value)||((C=Ct())==null?void 0:C.nombre)||"N",d);x(S),m.hidden=!0,re("Avatar listo. Guarda para aplicar los cambios.","ok")});const p=n.querySelector("#acc-universidad"),w=n.querySelector("#acc-doc-wrap"),E=n.querySelector("#acc-doc"),b=n.querySelector("#acc-doc-hint");function M(){if(!p||!w)return;const S=String(p.value||"").trim()!==u&&String(p.value||"").trim()!=="";w.hidden=!S&&!h,b&&(b.innerHTML=S?"Cambiaste tu universidad/centro de estudios. Adjunta un <strong>documento válido</strong> que respalde el cambio para poder guardarlo.":h?"Documento cargado: <strong>"+L(h.nombre||"archivo")+"</strong>.":"Adjunta un documento válido si cambias de centro de estudios/institución.")}p&&(p.addEventListener("input",M),M()),E&&E.addEventListener("change",async S=>{const R=S.target.files&&S.target.files[0];if(!R)return;if(R.size>3*1024*1024){re("El documento debe pesar máximo 3 MB.","error"),E.value="";return}let C="";try{C=await Gc(R)}catch{C=""}h={nombre:R.name,tipo:R.type||"archivo",tamano:R.size,fecha:new Date().toISOString(),dataUrl:C},re("Documento adjuntado localmente. Queda pendiente la verificación en servidor.","info"),M()});const A=n.querySelector("#account-form"),P=n.querySelector("[data-acc-err]"),_=S=>{P.textContent=S||"",P.hidden=!S};A.addEventListener("submit",async S=>{S.preventDefault(),_("");const R=new FormData(A),C=String(R.get("nombre")||"").trim(),D=String(R.get("correo")||"").trim(),O=String(R.get("telefono")||"").trim(),$=String(R.get("universidad")||"").trim(),U=String(R.get("semestre")||"").trim();if(!C)return _("El nombre no puede estar vacío.");if(!D||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D))return _("Ingresa un correo válido.");if(i&&!$)return _("La universidad es obligatoria.");if(i&&$!==u&&!h)return _("Para cambiar de centro de estudios/institución debes adjuntar un documento válido que respalde el cambio.");const W=Ct(),z=C!==W.nombre;if(z&&!Bf())return _("Tu nombre ya fue editado una vez y no puede modificarse nuevamente.");if(z){const le=await Bu(C);if(!le||le.ok===!1)return _(le&&le.error||"No se pudo actualizar el nombre.");kf()}const Y=dn(),Q={foto:c,telefono:O,codigoUsuario:Y.codigoUsuario||s,codigoColegio:Y.codigoColegio||""};i?(Q.correoInstitucional=D,Q.universidad=$,Q.semestre=U,$!==u&&h?Q.institucionCambioDoc={nombre:h.nombre,tipo:h.tipo,tamano:h.tamano,fecha:h.fecha,dataUrl:h.dataUrl||null}:Q.institucionCambioDoc=Y.institucionCambioDoc||null):(Q.correoPersonal=D,Q.correoInstitucional=Y.correoInstitucional||"",Q.universidad=Y.universidad||"",Q.semestre=Y.semestre||"");const ce=Array.isArray(Y.historialCuenta)?Y.historialCuenta.slice():[];ce.unshift({id:"hist_"+Date.now(),fecha:new Date().toISOString(),tipo:"perfil",detalle:z?"Se actualizó nombre y datos de cuenta.":"Se guardaron cambios de Mi cuenta."}),Q.historialCuenta=ce.slice(0,50),Hl(Q),re("Cambios guardados.","ok"),LM(),Er()})}const $c=Object.freeze(Object.defineProperty({__proto__:null,render:Nm},Symbol.toStringTag,{value:"Module"})),qc=[{id:"aspecto",label:"Aspecto"},{id:"historial",label:"Historial"},{id:"idioma",label:"Idioma"},{id:"notificaciones",label:"Notificaciones"}];function Li(n){if(!Ct())return;let t=n.__cfgSection||"aspecto";qc.some(c=>c.id===t)||(t="aspecto");const i=Pn(),a=Gu(),s=i.theme||"auto",r=Number(i.fontScale)||100,o=i.fontFamily||"default",l=[{key:"auto",nombre:"Automático",desc:"Sigue la preferencia del sistema"},{key:"light",nombre:"Claro",desc:"Paleta clara de NurseCore"},{key:"dark",nombre:"Oscuro",desc:"Paleta oscura para la noche"}];n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">Configuración</span>
      <h1>Ajustes</h1>
      <p>Personaliza la experiencia de tu cuenta.</p>
    </div>

    <div class="config-layout">
      <aside class="config-nav stu-panel">
        <h2 class="h2-inline">Secciones</h2>
        <div class="config-nav__list">
          ${qc.map(c=>`
            <button type="button" class="config-nav__item ${c.id===t?"is-active":""}" data-cfg-section="${c.id}">
              <span>${c.label}</span>
            </button>`).join("")}
        </div>
      </aside>

      <div class="config-content">
        ${t==="aspecto"?Um(s,a,r,o,l):""}
        ${t==="historial"?Fm():""}
        ${t==="idioma"?Om(i):""}
        ${t==="notificaciones"?Bm(i):""}
      </div>
    </div>
  `,n.querySelectorAll("[data-cfg-section]").forEach(c=>{c.addEventListener("click",()=>{n.__cfgSection=c.dataset.cfgSection,Li(n)})}),t==="aspecto"&&km(n),t==="historial"&&zm(n),t==="idioma"&&Hm(n),t==="notificaciones"&&Vm(n)}function Um(n,e,t,i,a){var r;const s=Object.keys(Bt);return`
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
          <button type="button" class="pal-sw${(e.preset||"petrol")===o?" is-active":""}" data-pal="${o}" style="--sw-a:${Bt[o].accent};--sw-b:${Bt[o].accent2}">
            <span class="pal-sw__dot" aria-hidden="true"></span>
            <small>${Bt[o].nombre}</small>
          </button>`).join("")}
      </div>

      <h3 class="stu-subhead">Paleta personalizada</h3>
      <div class="field-row">
        <div class="field">
          <label for="pal-a">Color principal</label>
          <span class="pal-pick">
            <input type="color" id="pal-a" data-pal-a value="${(e.accent||Bt.petrol.accent).toUpperCase()}" />
            <code data-pal-a-hex>${(e.accent||Bt.petrol.accent).toUpperCase()}</code>
          </span>
        </div>
        <div class="field">
          <label for="pal-b">Color cálido</label>
          <span class="pal-pick">
            <input type="color" id="pal-b" data-pal-b value="${(e.accent2||Bt.petrol.accent2).toUpperCase()}" />
            <code data-pal-b-hex>${(e.accent2||Bt.petrol.accent2).toUpperCase()}</code>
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
      <p class="muted">${Nn()?"Tus datos se guardan en la base de datos de NurseCore y este navegador guarda una copia de trabajo. Descarga una copia de seguridad o restaura un respaldo anterior en JSON.":"Tus datos se guardan en este navegador (IndexedDB/localStorage). Descarga una copia de seguridad o restaura un respaldo anterior en JSON."}</p>
      <div class="cfg-data-actions">
        <button type="button" class="btn btn--primary btn--sm" data-export>Exportar mis datos</button>
        <label class="btn btn--ghost btn--sm">
          Importar respaldo
          <input type="file" accept="application/json,.json" data-import hidden />
        </label>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-import-clear>Restablecer todo</button>
      </div>
    </section>
  `}function Fm(n){const e=dn(),t=Array.isArray(e.historialCuenta)?e.historialCuenta:[],i=Io().slice(0,15);let a=[];try{a=(Wt()||[]).slice(0,10)}catch{a=[]}return`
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
  `}function Om(n){const e=n.langApp||n.lang||"es",t=n.langChat||"es",i=n.langNotif||"es",a=(r,o)=>`<option value="${r}">${o}</option>`,s=`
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
  `}function Bm(n){const e=n.notifications||{primary:{},secondary:{}},t=e.primary||{},i=e.secondary||{},a=(s,r,o,l)=>`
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
  `}function km(n){var l,c,d,h;n.querySelectorAll("[data-theme]").forEach(u=>{u.addEventListener("click",()=>{Np(u.dataset.theme),n.querySelectorAll("[data-theme]").forEach(g=>g.classList.toggle("is-active",g===u));const f=n.querySelector("[data-tema-actual]");f&&(f.textContent=u.querySelector("strong").textContent),re("Tema actualizado.","ok")})}),n.querySelectorAll("[data-pal]").forEach(u=>{u.addEventListener("click",()=>{const f=u.dataset.pal;Uc({preset:f,accent:Bt[f].accent,accent2:Bt[f].accent2}),Li(n),re(`Paleta "${Bt[f].nombre}" aplicada.`,"ok")})});const e=n.querySelector("[data-pal-a]"),t=n.querySelector("[data-pal-b]"),i=n.querySelector("[data-pal-a-hex]"),a=n.querySelector("[data-pal-b-hex]");[e,t].forEach(u=>{u&&(u.addEventListener("input",()=>{$u(e.value,t.value),i.textContent=e.value.toUpperCase(),a.textContent=t.value.toUpperCase()}),u.addEventListener("change",()=>{Uc({preset:"custom",accent:e.value,accent2:t.value}),Li(n),re("Paleta personalizada guardada.","ok")}))}),(l=n.querySelector("[data-pal-restore]"))==null||l.addEventListener("click",()=>{Dp(),Li(n),re("Paleta restablecida a la de NurseCore.","info")});const s=n.querySelector("#cfg-font-size"),r=n.querySelector("[data-font-size-value]");s==null||s.addEventListener("input",()=>{const u=Number(s.value)||100;r&&(r.textContent=u+"%"),Bi({...Pn(),fontScale:u}),gi()}),(c=n.querySelector("#cfg-font-family"))==null||c.addEventListener("change",u=>{Bi({...Pn(),fontFamily:u.target.value}),gi(),re("Tipo de fuente actualizado.","ok")}),(d=n.querySelector("[data-export]"))==null||d.addEventListener("click",()=>{const u=ip(),f=new Blob([JSON.stringify(u,null,2)],{type:"application/json"}),g=URL.createObjectURL(f),x=document.createElement("a");x.href=g,x.download=`nursecore-respaldo-${new Date().toISOString().slice(0,10)}.json`,document.body.appendChild(x),x.click(),x.remove(),URL.revokeObjectURL(g),re("Respaldo descargado.","ok")});const o=n.querySelector("[data-import]");o==null||o.addEventListener("change",async()=>{const u=o.files&&o.files[0];if(u)try{const f=await u.text(),g=JSON.parse(f),x=await ap(g);await Sp(),re(`Respaldo restaurado (${x} secciones).`,"ok"),Li(n)}catch{re("El archivo de respaldo no es válido.","error")}finally{o.value=""}}),(h=n.querySelector("[data-import-clear]"))==null||h.addEventListener("click",async()=>{const u=Nn()?"Esto borrará todos tus datos en el servidor y en este navegador, y no se puede deshacer. ¿Continuar?":"Esto borrará todos tus datos en este navegador y no se puede deshacer. ¿Continuar?";window.confirm(u)&&(await xp(),sp(),window.location.hash="/login",window.location.reload())})}function zm(n){var e;(e=n.querySelector("[data-clear-history]"))==null||e.addEventListener("click",()=>{Uf(),re("Historial de búsquedas limpiado.","info"),Li(n)})}function Hm(n){var e;(e=n.querySelector("[data-save-langs]"))==null||e.addEventListener("click",()=>{var s,r,o;const t=((s=n.querySelector("#cfg-lang-app"))==null?void 0:s.value)||"es",i=((r=n.querySelector("#cfg-lang-chat"))==null?void 0:r.value)||"es",a=((o=n.querySelector("#cfg-lang-notif"))==null?void 0:o.value)||"es";Bi({...Pn(),langApp:t,lang:t,langChat:i,langNotif:a}),gi(),re("Idiomas guardados. (Idioma de chat IA y notificaciones quedan listos para módulos que los consuman.)","ok")})}function Vm(n){var e,t;(e=n.querySelector("[data-save-notifs]"))==null||e.addEventListener("click",()=>{var i,a,s,r,o,l,c;Bi({...Pn(),notifications:{primary:{enabled:!!((i=n.querySelector("#n-p-enabled"))!=null&&i.checked),recordatorios:!!((a=n.querySelector("#n-p-recordatorios"))!=null&&a.checked),actualizaciones:!!((s=n.querySelector("#n-p-actualizaciones"))!=null&&s.checked),cuenta:!!((r=n.querySelector("#n-p-cuenta"))!=null&&r.checked)},secondary:{enabled:!!((o=n.querySelector("#n-s-enabled"))!=null&&o.checked),promociones:!!((l=n.querySelector("#n-s-promociones"))!=null&&l.checked),consejos:!!((c=n.querySelector("#n-s-consejos"))!=null&&c.checked)}}}),re("Preferencias de notificaciones guardadas.","ok")}),(t=n.querySelector("#cfg-logout"))==null||t.addEventListener("click",()=>{Xl(),re("Sesión cerrada. ¡Hasta pronto!","info"),window.location.hash="/login"})}const Vr=Object.freeze(Object.defineProperty({__proto__:null,render:Li},Symbol.toStringTag,{value:"Module"}));function Gm(n){const e=Ct();if(!e)return;const t=dn(),i=rs(),a=Kn(),s=Du(),r=ki().filter(c=>c.type==="manual").length,o=Qf(),l=Ta();n.innerHTML=`
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Panel académico</span>
        <h1>Hola, ${L(e.nombre.split(" ")[0])}</h1>
        <p>Tu progreso y agenda, en un vistazo.</p>
      </div>
      <a href="#/casos" class="btn btn--warm">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        Nueva simulación
      </a>
    </div>

    <div class="stu-kpis">
      <a href="#/casos" class="stu-kpi">
        <strong data-count="${i.length}">0</strong>
        <span>Casos clínicos</span>
      </a>
      <a href="#/practicas" class="stu-kpi">
        <strong data-count="${a.length}">0</strong>
        <span>Prácticas</span>
        <em>${l} h</em>
      </a>
      <a href="#/biblioteca" class="stu-kpi">
        <strong data-count="${r}">0</strong>
        <span>Guías y biblioteca</span>
      </a>
      <a href="#/perfil" class="stu-kpi">
        <strong data-count="${s.length}">0</strong>
        <span>Evaluaciones</span>
        <em>${o==null?"Sin notas":`Prom. ${o.toFixed(1)}`}</em>
      </a>
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        ${Yu({title:"Mi Agenda Académica",addLabel:"+ Agregar evento"})}
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Simulaciones Clínicas</h2></div>
          <p class="muted">Practica el razonamiento diagnóstico con tus casos o del repositorio.</p>
          <a href="#/casos" class="btn btn--warm btn--block">Nueva simulación</a>
          <p class="stu-hint">Próximamente: simulaciones en vivo con IA.</p>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Información Académica</h2></div>
          <dl class="stu-academic">
            <dt>Identificador</dt>
            <dd>${t.codigo?L(t.codigo):"-"}</dd>
            <dt>Universidad</dt>
            <dd>${t.universidad?L(t.universidad):"-"}</dd>
            <dt>Semestre</dt>
            <dd>${t.semestre?L(t.semestre):"-"}</dd>
          </dl>
          <a href="#/perfil" class="stu-inline-link">Completar mi perfil →</a>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Accesos rápidos</h2></div>
          <div class="stu-links">
            <a href="#/calculadora">Calculadora de dosis e IMC</a>
            <a href="#/biblioteca">Biblioteca y farmacología</a>
            <a href="#/practicas">Prácticas y cronómetro de estudio</a>
            <a href="#/flashcards">Flashcards de estudio</a>
            <a href="#/estado-animo">State of mind</a>
          </div>
        </div>
      </aside>
    </div>
  `,Zu(n)}const $m=Object.freeze(Object.defineProperty({__proto__:null,render:Gm},Symbol.toStringTag,{value:"Module"})),Wc=Object.freeze(Object.defineProperty({__proto__:null,render:Ju},Symbol.toStringTag,{value:"Module"}));/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Kl="185",Sa={ROTATE:0,DOLLY:1,PAN:2},pa={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},qm=0,Xc=1,Wm=2,tr=1,Xm=2,Ka=3,vi=0,qt=1,Mn=2,$n=0,Ma=1,jc=2,Yc=3,Zc=4,jm=5,wi=100,Ym=101,Zm=102,Km=103,Jm=104,Qm=200,eg=201,tg=202,ng=203,Oo=204,Bo=205,ig=206,ag=207,sg=208,rg=209,og=210,lg=211,cg=212,dg=213,ug=214,ko=0,zo=1,Ho=2,Ra=3,Vo=4,Go=5,$o=6,qo=7,rh=0,hg=1,fg=2,Tn=0,oh=1,lh=2,ch=3,dh=4,uh=5,hh=6,fh=7,ph=300,zi=301,Pa=302,Gr=303,$r=304,Pr=306,Wo=1e3,Gn=1001,Xo=1002,Nt=1003,pg=1004,Cs=1005,kt=1006,qr=1007,Di=1008,Qt=1009,mh=1010,gh=1011,os=1012,Jl=1013,Ln=1014,En=1015,Xn=1016,Ql=1017,ec=1018,ls=1020,vh=35902,_h=35899,bh=1021,yh=1022,mn=1023,jn=1026,Ii=1027,xh=1028,tc=1029,Hi=1030,nc=1031,ic=1033,nr=33776,ir=33777,ar=33778,sr=33779,jo=35840,Yo=35841,Zo=35842,Ko=35843,Jo=36196,Qo=37492,el=37496,tl=37488,nl=37489,pr=37490,il=37491,al=37808,sl=37809,rl=37810,ol=37811,ll=37812,cl=37813,dl=37814,ul=37815,hl=37816,fl=37817,pl=37818,ml=37819,gl=37820,vl=37821,_l=36492,bl=36494,yl=36495,xl=36283,Sl=36284,mr=36285,Ml=36286,mg=3200,El=0,gg=1,ui="",rn="srgb",gr="srgb-linear",vr="linear",rt="srgb",Zi=7680,Kc=519,vg=512,_g=513,bg=514,ac=515,yg=516,xg=517,sc=518,Sg=519,Jc=35044,Qc="300 es",An=2e3,cs=2001;function Mg(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function _r(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Eg(){const n=_r("canvas");return n.style.display="block",n}const ed={};function td(...n){const e="THREE."+n.shift();console.log(e,...n)}function Sh(n){const e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){const t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function ke(...n){n=Sh(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Je(...n){n=Sh(n);const e="THREE."+n.shift();{const t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Ea(...n){const e=n.join(" ");e in ed||(ed[e]=!0,ke(...n))}function Ag(n,e,t){return new Promise(function(i,a){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:a();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}const Tg={[ko]:zo,[Ho]:$o,[Vo]:qo,[Ra]:Go,[zo]:ko,[$o]:Ho,[qo]:Vo,[Go]:Ra};class yi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){const i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){const i=this._listeners;if(i===void 0)return;const a=i[e];if(a!==void 0){const s=a.indexOf(t);s!==-1&&a.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const i=t[e.type];if(i!==void 0){e.target=this;const a=i.slice(0);for(let s=0,r=a.length;s<r;s++)a[s].call(this,e);e.target=null}}}const Ft=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],rr=Math.PI/180,Al=180/Math.PI;function Ba(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ft[n&255]+Ft[n>>8&255]+Ft[n>>16&255]+Ft[n>>24&255]+"-"+Ft[e&255]+Ft[e>>8&255]+"-"+Ft[e>>16&15|64]+Ft[e>>24&255]+"-"+Ft[t&63|128]+Ft[t>>8&255]+"-"+Ft[t>>16&255]+Ft[t>>24&255]+Ft[i&255]+Ft[i>>8&255]+Ft[i>>16&255]+Ft[i>>24&255]).toLowerCase()}function je(n,e,t){return Math.max(e,Math.min(t,n))}function wg(n,e){return(n%e+e)%e}function Wr(n,e,t){return(1-t)*n+t*e}function Ga(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Gt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}const Cg={DEG2RAD:rr},yc=class yc{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,a=e.elements;return this.x=a[0]*t+a[3]*i+a[6],this.y=a[1]*t+a[4]*i+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),a=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*i-r*a+e.x,this.y=s*a+r*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};yc.prototype.isVector2=!0;let se=yc;class _i{constructor(e=0,t=0,i=0,a=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=a}static slerpFlat(e,t,i,a,s,r,o){let l=i[a+0],c=i[a+1],d=i[a+2],h=i[a+3],u=s[r+0],f=s[r+1],g=s[r+2],x=s[r+3];if(h!==x||l!==u||c!==f||d!==g){let m=l*u+c*f+d*g+h*x;m<0&&(u=-u,f=-f,g=-g,x=-x,m=-m);let p=1-o;if(m<.9995){const w=Math.acos(m),E=Math.sin(w);p=Math.sin(p*w)/E,o=Math.sin(o*w)/E,l=l*p+u*o,c=c*p+f*o,d=d*p+g*o,h=h*p+x*o}else{l=l*p+u*o,c=c*p+f*o,d=d*p+g*o,h=h*p+x*o;const w=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=w,c*=w,d*=w,h*=w}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,a,s,r){const o=i[a],l=i[a+1],c=i[a+2],d=i[a+3],h=s[r],u=s[r+1],f=s[r+2],g=s[r+3];return e[t]=o*g+d*h+l*f-c*u,e[t+1]=l*g+d*u+c*h-o*f,e[t+2]=c*g+d*f+o*u-l*h,e[t+3]=d*g-o*h-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,a){return this._x=e,this._y=t,this._z=i,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,a=e._y,s=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(a/2),h=o(s/2),u=l(i/2),f=l(a/2),g=l(s/2);switch(r){case"XYZ":this._x=u*d*h+c*f*g,this._y=c*f*h-u*d*g,this._z=c*d*g+u*f*h,this._w=c*d*h-u*f*g;break;case"YXZ":this._x=u*d*h+c*f*g,this._y=c*f*h-u*d*g,this._z=c*d*g-u*f*h,this._w=c*d*h+u*f*g;break;case"ZXY":this._x=u*d*h-c*f*g,this._y=c*f*h+u*d*g,this._z=c*d*g+u*f*h,this._w=c*d*h-u*f*g;break;case"ZYX":this._x=u*d*h-c*f*g,this._y=c*f*h+u*d*g,this._z=c*d*g-u*f*h,this._w=c*d*h+u*f*g;break;case"YZX":this._x=u*d*h+c*f*g,this._y=c*f*h+u*d*g,this._z=c*d*g-u*f*h,this._w=c*d*h-u*f*g;break;case"XZY":this._x=u*d*h-c*f*g,this._y=c*f*h-u*d*g,this._z=c*d*g+u*f*h,this._w=c*d*h+u*f*g;break;default:ke("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,a=Math.sin(i);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],a=t[4],s=t[8],r=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],u=i+o+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-l)*f,this._y=(s-c)*f,this._z=(r-a)*f}else if(i>o&&i>h){const f=2*Math.sqrt(1+i-o-h);this._w=(d-l)/f,this._x=.25*f,this._y=(a+r)/f,this._z=(s+c)/f}else if(o>h){const f=2*Math.sqrt(1+o-i-h);this._w=(s-c)/f,this._x=(a+r)/f,this._y=.25*f,this._z=(l+d)/f}else{const f=2*Math.sqrt(1+h-i-o);this._w=(r-a)/f,this._x=(s+c)/f,this._y=(l+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const a=Math.min(1,t/i);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,a=e._y,s=e._z,r=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+r*o+a*c-s*l,this._y=a*d+r*l+s*o-i*c,this._z=s*d+r*c+i*l-a*o,this._w=r*d-i*o-a*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,a=e._y,s=e._z,r=e._w,o=this.dot(e);o<0&&(i=-i,a=-a,s=-s,r=-r,o=-o);let l=1-t;if(o<.9995){const c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+a*t,this._z=this._z*l+s*t,this._w=this._w*l+r*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+a*t,this._z=this._z*l+s*t,this._w=this._w*l+r*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),a=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(a*Math.sin(e),a*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const xc=class xc{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(nd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(nd.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*a,this.y=s[1]*t+s[4]*i+s[7]*a,this.z=s[2]*t+s[5]*i+s[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,a=this.z,s=e.elements,r=1/(s[3]*t+s[7]*i+s[11]*a+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*a+s[12])*r,this.y=(s[1]*t+s[5]*i+s[9]*a+s[13])*r,this.z=(s[2]*t+s[6]*i+s[10]*a+s[14])*r,this}applyQuaternion(e){const t=this.x,i=this.y,a=this.z,s=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*a-o*i),d=2*(o*t-s*a),h=2*(s*i-r*t);return this.x=t+l*c+r*h-o*d,this.y=i+l*d+o*c-s*h,this.z=a+l*h+s*d-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,a=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*a,this.y=s[1]*t+s[5]*i+s[9]*a,this.z=s[2]*t+s[6]*i+s[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,a=e.y,s=e.z,r=t.x,o=t.y,l=t.z;return this.x=a*l-s*o,this.y=s*r-i*l,this.z=i*o-a*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Xr.copy(this).projectOnVector(e),this.sub(Xr)}reflect(e){return this.sub(Xr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(je(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,a=this.z-e.z;return t*t+i*i+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const a=Math.sin(t)*e;return this.x=a*Math.sin(i),this.y=Math.cos(t)*e,this.z=a*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=a,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};xc.prototype.isVector3=!0;let N=xc;const Xr=new N,nd=new _i,Sc=class Sc{constructor(e,t,i,a,s,r,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,l,c)}set(e,t,i,a,s,r,o,l,c){const d=this.elements;return d[0]=e,d[1]=a,d[2]=o,d[3]=t,d[4]=s,d[5]=l,d[6]=i,d[7]=r,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],u=i[2],f=i[5],g=i[8],x=a[0],m=a[3],p=a[6],w=a[1],E=a[4],b=a[7],M=a[2],A=a[5],P=a[8];return s[0]=r*x+o*w+l*M,s[3]=r*m+o*E+l*A,s[6]=r*p+o*b+l*P,s[1]=c*x+d*w+h*M,s[4]=c*m+d*E+h*A,s[7]=c*p+d*b+h*P,s[2]=u*x+f*w+g*M,s[5]=u*m+f*E+g*A,s[8]=u*p+f*b+g*P,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*r*d-t*o*c-i*s*d+i*o*l+a*s*c-a*r*l}invert(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*r-o*c,u=o*l-d*s,f=c*s-r*l,g=t*h+i*u+a*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/g;return e[0]=h*x,e[1]=(a*c-d*i)*x,e[2]=(o*i-a*r)*x,e[3]=u*x,e[4]=(d*t-a*l)*x,e[5]=(a*s-o*t)*x,e[6]=f*x,e[7]=(i*l-c*t)*x,e[8]=(r*t-i*s)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,a,s,r,o){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*r+c*o)+r+e,-a*c,a*l,-a*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return Ea("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(jr.makeScale(e,t)),this}rotate(e){return Ea("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(jr.makeRotation(-e)),this}translate(e,t){return Ea("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(jr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let a=0;a<9;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Sc.prototype.isMatrix3=!0;let $e=Sc;const jr=new $e,id=new $e().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ad=new $e().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Rg(){const n={enabled:!0,workingColorSpace:gr,spaces:{},convert:function(a,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===rt&&(a.r=qn(a.r),a.g=qn(a.g),a.b=qn(a.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(a.applyMatrix3(this.spaces[s].toXYZ),a.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===rt&&(a.r=Aa(a.r),a.g=Aa(a.g),a.b=Aa(a.b))),a},workingToColorSpace:function(a,s){return this.convert(a,this.workingColorSpace,s)},colorSpaceToWorking:function(a,s){return this.convert(a,s,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===ui?vr:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,s=this.workingColorSpace){return a.fromArray(this.spaces[s].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,s,r){return a.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,s){return Ea("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(a,s)},toWorkingColorSpace:function(a,s){return Ea("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(a,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[gr]:{primaries:e,whitePoint:i,transfer:vr,toXYZ:id,fromXYZ:ad,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:e,whitePoint:i,transfer:rt,toXYZ:id,fromXYZ:ad,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),n}const Qe=Rg();function qn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Aa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ki;class Pg{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Ki===void 0&&(Ki=_r("canvas")),Ki.width=e.width,Ki.height=e.height;const a=Ki.getContext("2d");e instanceof ImageData?a.putImageData(e,0,0):a.drawImage(e,0,0,e.width,e.height),i=Ki}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=_r("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const a=i.getImageData(0,0,e.width,e.height),s=a.data;for(let r=0;r<s.length;r++)s[r]=qn(s[r]/255)*255;return i.putImageData(a,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(qn(t[i]/255)*255):t[i]=qn(t[i]);return{data:t,width:e.width,height:e.height}}else return ke("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Lg=0;class rc{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Lg++}),this.uuid=Ba(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},a=this.data;if(a!==null){let s;if(Array.isArray(a)){s=[];for(let r=0,o=a.length;r<o;r++)a[r].isDataTexture?s.push(Yr(a[r].image)):s.push(Yr(a[r]))}else s=Yr(a);i.url=s}return t||(e.images[this.uuid]=i),i}}function Yr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Pg.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ke("Texture: Unable to serialize Texture."),{})}let Dg=0;const Zr=new N;class Vt extends yi{constructor(e=Vt.DEFAULT_IMAGE,t=Vt.DEFAULT_MAPPING,i=Gn,a=Gn,s=kt,r=Di,o=mn,l=Qt,c=Vt.DEFAULT_ANISOTROPY,d=ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dg++}),this.uuid=Ba(),this.name="",this.source=new rc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new se(0,0),this.repeat=new se(1,1),this.center=new se(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $e,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Zr).x}get height(){return this.source.getSize(Zr).y}get depth(){return this.source.getSize(Zr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const i=e[t];if(i===void 0){ke(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const a=this[t];if(a===void 0){ke(`Texture.setValues(): property '${t}' does not exist.`);continue}a&&i&&a.isVector2&&i.isVector2||a&&i&&a.isVector3&&i.isVector3||a&&i&&a.isMatrix3&&i.isMatrix3?a.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ph)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Wo:e.x=e.x-Math.floor(e.x);break;case Gn:e.x=e.x<0?0:1;break;case Xo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Wo:e.y=e.y-Math.floor(e.y);break;case Gn:e.y=e.y<0?0:1;break;case Xo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Vt.DEFAULT_IMAGE=null;Vt.DEFAULT_MAPPING=ph;Vt.DEFAULT_ANISOTROPY=1;const Mc=class Mc{constructor(e=0,t=0,i=0,a=1){this.x=e,this.y=t,this.z=i,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,a){return this.x=e,this.y=t,this.z=i,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,a=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*a+r[12]*s,this.y=r[1]*t+r[5]*i+r[9]*a+r[13]*s,this.z=r[2]*t+r[6]*i+r[10]*a+r[14]*s,this.w=r[3]*t+r[7]*i+r[11]*a+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,a,s;const l=e.elements,c=l[0],d=l[4],h=l[8],u=l[1],f=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const E=(c+1)/2,b=(f+1)/2,M=(p+1)/2,A=(d+u)/4,P=(h+x)/4,_=(g+m)/4;return E>b&&E>M?E<.01?(i=0,a=.707106781,s=.707106781):(i=Math.sqrt(E),a=A/i,s=P/i):b>M?b<.01?(i=.707106781,a=0,s=.707106781):(a=Math.sqrt(b),i=A/a,s=_/a):M<.01?(i=.707106781,a=.707106781,s=0):(s=Math.sqrt(M),i=P/s,a=_/s),this.set(i,a,s,t),this}let w=Math.sqrt((m-g)*(m-g)+(h-x)*(h-x)+(u-d)*(u-d));return Math.abs(w)<.001&&(w=1),this.x=(m-g)/w,this.y=(h-x)/w,this.z=(u-d)/w,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(je(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Mc.prototype.isVector4=!0;let _t=Mc;class Ig extends yi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t),this.textures=[];const a={width:e,height:t,depth:i.depth},s=new Vt(a),r=i.count;for(let o=0;o<r;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){const t={minFilter:kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let a=0,s=this.textures.length;a<s;a++)this.textures[a].image.width=e,this.textures[a].image.height=t,this.textures[a].image.depth=i,this.textures[a].isData3DTexture!==!0&&(this.textures[a].isArrayTexture=this.textures[a].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const a=Object.assign({},e.textures[t].image);this.textures[t].source=new rc(a)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class wn extends Ig{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Mh extends Vt{constructor(e=null,t=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Ng extends Vt{constructor(e=null,t=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:a},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Ar=class Ar{constructor(e,t,i,a,s,r,o,l,c,d,h,u,f,g,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,a,s,r,o,l,c,d,h,u,f,g,x,m)}set(e,t,i,a,s,r,o,l,c,d,h,u,f,g,x,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=a,p[1]=s,p[5]=r,p[9]=o,p[13]=l,p[2]=c,p[6]=d,p[10]=h,p[14]=u,p[3]=f,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ar().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();const t=this.elements,i=e.elements,a=1/Ji.setFromMatrixColumn(e,0).length(),s=1/Ji.setFromMatrixColumn(e,1).length(),r=1/Ji.setFromMatrixColumn(e,2).length();return t[0]=i[0]*a,t[1]=i[1]*a,t[2]=i[2]*a,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*r,t[9]=i[9]*r,t[10]=i[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,a=e.y,s=e.z,r=Math.cos(i),o=Math.sin(i),l=Math.cos(a),c=Math.sin(a),d=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const u=r*d,f=r*h,g=o*d,x=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=f+g*c,t[5]=u-x*c,t[9]=-o*l,t[2]=x-u*c,t[6]=g+f*c,t[10]=r*l}else if(e.order==="YXZ"){const u=l*d,f=l*h,g=c*d,x=c*h;t[0]=u+x*o,t[4]=g*o-f,t[8]=r*c,t[1]=r*h,t[5]=r*d,t[9]=-o,t[2]=f*o-g,t[6]=x+u*o,t[10]=r*l}else if(e.order==="ZXY"){const u=l*d,f=l*h,g=c*d,x=c*h;t[0]=u-x*o,t[4]=-r*h,t[8]=g+f*o,t[1]=f+g*o,t[5]=r*d,t[9]=x-u*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){const u=r*d,f=r*h,g=o*d,x=o*h;t[0]=l*d,t[4]=g*c-f,t[8]=u*c+x,t[1]=l*h,t[5]=x*c+u,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){const u=r*l,f=r*c,g=o*l,x=o*c;t[0]=l*d,t[4]=x-u*h,t[8]=g*h+f,t[1]=h,t[5]=r*d,t[9]=-o*d,t[2]=-c*d,t[6]=f*h+g,t[10]=u-x*h}else if(e.order==="XZY"){const u=r*l,f=r*c,g=o*l,x=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=u*h+x,t[5]=r*d,t[9]=f*h-g,t[2]=g*h-f,t[6]=o*d,t[10]=x*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ug,e,Fg)}lookAt(e,t,i){const a=this.elements;return Kt.subVectors(e,t),Kt.lengthSq()===0&&(Kt.z=1),Kt.normalize(),ni.crossVectors(i,Kt),ni.lengthSq()===0&&(Math.abs(i.z)===1?Kt.x+=1e-4:Kt.z+=1e-4,Kt.normalize(),ni.crossVectors(i,Kt)),ni.normalize(),Rs.crossVectors(Kt,ni),a[0]=ni.x,a[4]=Rs.x,a[8]=Kt.x,a[1]=ni.y,a[5]=Rs.y,a[9]=Kt.y,a[2]=ni.z,a[6]=Rs.z,a[10]=Kt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,a=t.elements,s=this.elements,r=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],u=i[9],f=i[13],g=i[2],x=i[6],m=i[10],p=i[14],w=i[3],E=i[7],b=i[11],M=i[15],A=a[0],P=a[4],_=a[8],S=a[12],R=a[1],C=a[5],D=a[9],O=a[13],$=a[2],U=a[6],W=a[10],z=a[14],Y=a[3],Q=a[7],ce=a[11],le=a[15];return s[0]=r*A+o*R+l*$+c*Y,s[4]=r*P+o*C+l*U+c*Q,s[8]=r*_+o*D+l*W+c*ce,s[12]=r*S+o*O+l*z+c*le,s[1]=d*A+h*R+u*$+f*Y,s[5]=d*P+h*C+u*U+f*Q,s[9]=d*_+h*D+u*W+f*ce,s[13]=d*S+h*O+u*z+f*le,s[2]=g*A+x*R+m*$+p*Y,s[6]=g*P+x*C+m*U+p*Q,s[10]=g*_+x*D+m*W+p*ce,s[14]=g*S+x*O+m*z+p*le,s[3]=w*A+E*R+b*$+M*Y,s[7]=w*P+E*C+b*U+M*Q,s[11]=w*_+E*D+b*W+M*ce,s[15]=w*S+E*O+b*z+M*le,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],a=e[8],s=e[12],r=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],u=e[10],f=e[14],g=e[3],x=e[7],m=e[11],p=e[15],w=l*f-c*u,E=o*f-c*h,b=o*u-l*h,M=r*f-c*d,A=r*u-l*d,P=r*h-o*d;return t*(x*w-m*E+p*b)-i*(g*w-m*M+p*A)+a*(g*E-x*M+p*P)-s*(g*b-x*A+m*P)}determinantAffine(){const e=this.elements,t=e[0],i=e[4],a=e[8],s=e[1],r=e[5],o=e[9],l=e[2],c=e[6],d=e[10];return t*(r*d-o*c)-i*(s*d-o*l)+a*(s*c-r*l)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=t,a[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],a=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],u=e[10],f=e[11],g=e[12],x=e[13],m=e[14],p=e[15],w=t*o-i*r,E=t*l-a*r,b=t*c-s*r,M=i*l-a*o,A=i*c-s*o,P=a*c-s*l,_=d*x-h*g,S=d*m-u*g,R=d*p-f*g,C=h*m-u*x,D=h*p-f*x,O=u*p-f*m,$=w*O-E*D+b*C+M*R-A*S+P*_;if($===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const U=1/$;return e[0]=(o*O-l*D+c*C)*U,e[1]=(a*D-i*O-s*C)*U,e[2]=(x*P-m*A+p*M)*U,e[3]=(u*A-h*P-f*M)*U,e[4]=(l*R-r*O-c*S)*U,e[5]=(t*O-a*R+s*S)*U,e[6]=(m*b-g*P-p*E)*U,e[7]=(d*P-u*b+f*E)*U,e[8]=(r*D-o*R+c*_)*U,e[9]=(i*R-t*D-s*_)*U,e[10]=(g*A-x*b+p*w)*U,e[11]=(h*b-d*A-f*w)*U,e[12]=(o*S-r*C-l*_)*U,e[13]=(t*C-i*S+a*_)*U,e[14]=(x*E-g*M-m*w)*U,e[15]=(d*M-h*E+u*w)*U,this}scale(e){const t=this.elements,i=e.x,a=e.y,s=e.z;return t[0]*=i,t[4]*=a,t[8]*=s,t[1]*=i,t[5]*=a,t[9]*=s,t[2]*=i,t[6]*=a,t[10]*=s,t[3]*=i,t[7]*=a,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,a))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),a=Math.sin(t),s=1-i,r=e.x,o=e.y,l=e.z,c=s*r,d=s*o;return this.set(c*r+i,c*o-a*l,c*l+a*o,0,c*o+a*l,d*o+i,d*l-a*r,0,c*l-a*o,d*l+a*r,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,a,s,r){return this.set(1,i,s,0,e,1,r,0,t,a,1,0,0,0,0,1),this}compose(e,t,i){const a=this.elements,s=t._x,r=t._y,o=t._z,l=t._w,c=s+s,d=r+r,h=o+o,u=s*c,f=s*d,g=s*h,x=r*d,m=r*h,p=o*h,w=l*c,E=l*d,b=l*h,M=i.x,A=i.y,P=i.z;return a[0]=(1-(x+p))*M,a[1]=(f+b)*M,a[2]=(g-E)*M,a[3]=0,a[4]=(f-b)*A,a[5]=(1-(u+p))*A,a[6]=(m+w)*A,a[7]=0,a[8]=(g+E)*P,a[9]=(m-w)*P,a[10]=(1-(u+x))*P,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,t,i){const a=this.elements;e.x=a[12],e.y=a[13],e.z=a[14];const s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let r=Ji.set(a[0],a[1],a[2]).length();const o=Ji.set(a[4],a[5],a[6]).length(),l=Ji.set(a[8],a[9],a[10]).length();s<0&&(r=-r),un.copy(this);const c=1/r,d=1/o,h=1/l;return un.elements[0]*=c,un.elements[1]*=c,un.elements[2]*=c,un.elements[4]*=d,un.elements[5]*=d,un.elements[6]*=d,un.elements[8]*=h,un.elements[9]*=h,un.elements[10]*=h,t.setFromRotationMatrix(un),i.x=r,i.y=o,i.z=l,this}makePerspective(e,t,i,a,s,r,o=An,l=!1){const c=this.elements,d=2*s/(t-e),h=2*s/(i-a),u=(t+e)/(t-e),f=(i+a)/(i-a);let g,x;if(l)g=s/(r-s),x=r*s/(r-s);else if(o===An)g=-(r+s)/(r-s),x=-2*r*s/(r-s);else if(o===cs)g=-r/(r-s),x=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,a,s,r,o=An,l=!1){const c=this.elements,d=2/(t-e),h=2/(i-a),u=-(t+e)/(t-e),f=-(i+a)/(i-a);let g,x;if(l)g=1/(r-s),x=r/(r-s);else if(o===An)g=-2/(r-s),x=-(r+s)/(r-s);else if(o===cs)g=-1/(r-s),x=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let a=0;a<16;a++)if(t[a]!==i[a])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Ar.prototype.isMatrix4=!0;let vt=Ar;const Ji=new N,un=new vt,Ug=new N(0,0,0),Fg=new N(1,1,1),ni=new N,Rs=new N,Kt=new N,sd=new vt,rd=new _i;class bi{constructor(e=0,t=0,i=0,a=bi.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,a=this._order){return this._x=e,this._y=t,this._z=i,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const a=e.elements,s=a[0],r=a[4],o=a[8],l=a[1],c=a[5],d=a[9],h=a[2],u=a[6],f=a[10];switch(t){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-je(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-d,f),this._y=0);break;default:ke("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return sd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sd,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return rd.setFromEuler(this),this.setFromQuaternion(rd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}bi.DEFAULT_ORDER="XYZ";class oc{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Og=0;const od=new N,Qi=new _i,Fn=new vt,Ps=new N,$a=new N,Bg=new N,kg=new _i,ld=new N(1,0,0),cd=new N(0,1,0),dd=new N(0,0,1),ud={type:"added"},zg={type:"removed"},ea={type:"childadded",child:null},Kr={type:"childremoved",child:null};class zt extends yi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Og++}),this.uuid=Ba(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=zt.DEFAULT_UP.clone();const e=new N,t=new bi,i=new _i,a=new N(1,1,1);function s(){i.setFromEuler(t,!1)}function r(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new vt},normalMatrix:{value:new $e}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=zt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new oc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.premultiply(Qi),this}rotateX(e){return this.rotateOnAxis(ld,e)}rotateY(e){return this.rotateOnAxis(cd,e)}rotateZ(e){return this.rotateOnAxis(dd,e)}translateOnAxis(e,t){return od.copy(e).applyQuaternion(this.quaternion),this.position.add(od.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ld,e)}translateY(e){return this.translateOnAxis(cd,e)}translateZ(e){return this.translateOnAxis(dd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Fn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Ps.copy(e):Ps.set(e,t,i);const a=this.parent;this.updateWorldMatrix(!0,!1),$a.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fn.lookAt($a,Ps,this.up):Fn.lookAt(Ps,$a,this.up),this.quaternion.setFromRotationMatrix(Fn),a&&(Fn.extractRotation(a.matrixWorld),Qi.setFromRotationMatrix(Fn),this.quaternion.premultiply(Qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Je("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ud),ea.child=e,this.dispatchEvent(ea),ea.child=null):Je("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(zg),Kr.child=e,this.dispatchEvent(Kr),Kr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Fn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Fn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Fn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ud),ea.child=e,this.dispatchEvent(ea),ea.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,a=this.children.length;i<a;i++){const r=this.children[i].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const a=this.children;for(let s=0,r=a.length;s<r;s++)a[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($a,e,Bg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($a,kg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const e=this.pivot;if(e!==null){const t=e.x,i=e.y,a=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*a,s[13]+=i-s[1]*t-s[5]*i-s[9]*a,s[14]+=a-s[2]*t-s[6]*i-s[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,a=t.length;i<a;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){const a=this.parent;if(e===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,i)}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const a={};a.uuid=this.uuid,a.type=this.type,this.name!==""&&(a.name=this.name),this.castShadow===!0&&(a.castShadow=!0),this.receiveShadow===!0&&(a.receiveShadow=!0),this.visible===!1&&(a.visible=!1),this.frustumCulled===!1&&(a.frustumCulled=!1),this.renderOrder!==0&&(a.renderOrder=this.renderOrder),this.static!==!1&&(a.static=this.static),Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(a.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(o=>({...o})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const h=l[c];s(e.shapes,h)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));a.material=o}else a.material=s(e.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];a.animations.push(s(e.animations,l))}}if(t){const o=r(e.geometries),l=r(e.materials),c=r(e.textures),d=r(e.images),h=r(e.shapes),u=r(e.skeletons),f=r(e.animations),g=r(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=a,i;function r(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const a=e.children[i];this.add(a.clone())}return this}}zt.DEFAULT_UP=new N(0,1,0);zt.DEFAULT_MATRIX_AUTO_UPDATE=!0;zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class ma extends zt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Hg={type:"move"};class Jr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ma,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ma,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ma,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let a=null,s=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){r=!0;for(const x of e.hand.values()){const m=t.getJointPose(x,i),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,g=.005;c.inputState.pinching&&u>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(a=t.getPose(e.targetRaySpace,i),a===null&&s!==null&&(a=s),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Hg)))}return o!==null&&(o.visible=a!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new ma;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}const Eh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},Ls={h:0,s:0,l:0};function Qr(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class at{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.colorSpaceToWorking(this,t),this}setRGB(e,t,i,a=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=i,Qe.colorSpaceToWorking(this,a),this}setHSL(e,t,i,a=Qe.workingColorSpace){if(e=wg(e,1),t=je(t,0,1),i=je(i,0,1),t===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+t):i+t-i*t,r=2*i-s;this.r=Qr(r,s,e+1/3),this.g=Qr(r,s,e),this.b=Qr(r,s,e-1/3)}return Qe.colorSpaceToWorking(this,a),this}setStyle(e,t=rn){function i(s){s!==void 0&&parseFloat(s)<1&&ke("Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const r=a[1],o=a[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:ke("Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=a[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);ke("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rn){const i=Eh[e.toLowerCase()];return i!==void 0?this.setHex(i,t):ke("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qn(e.r),this.g=qn(e.g),this.b=qn(e.b),this}copyLinearToSRGB(e){return this.r=Aa(e.r),this.g=Aa(e.g),this.b=Aa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rn){return Qe.workingToColorSpace(Ot.copy(this),e),Math.round(je(Ot.r*255,0,255))*65536+Math.round(je(Ot.g*255,0,255))*256+Math.round(je(Ot.b*255,0,255))}getHexString(e=rn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.workingToColorSpace(Ot.copy(this),t);const i=Ot.r,a=Ot.g,s=Ot.b,r=Math.max(i,a,s),o=Math.min(i,a,s);let l,c;const d=(o+r)/2;if(o===r)l=0,c=0;else{const h=r-o;switch(c=d<=.5?h/(r+o):h/(2-r-o),r){case i:l=(a-s)/h+(a<s?6:0);break;case a:l=(s-i)/h+2;break;case s:l=(i-a)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Qe.workingColorSpace){return Qe.workingToColorSpace(Ot.copy(this),t),e.r=Ot.r,e.g=Ot.g,e.b=Ot.b,e}getStyle(e=rn){Qe.workingToColorSpace(Ot.copy(this),e);const t=Ot.r,i=Ot.g,a=Ot.b;return e!==rn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(a*255)})`}offsetHSL(e,t,i){return this.getHSL(ii),this.setHSL(ii.h+e,ii.s+t,ii.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ii),e.getHSL(Ls);const i=Wr(ii.h,Ls.h,t),a=Wr(ii.s,Ls.s,t),s=Wr(ii.l,Ls.l,t);return this.setHSL(i,a,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,a=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*a,this.g=s[1]*t+s[4]*i+s[7]*a,this.b=s[2]*t+s[5]*i+s[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ot=new at;at.NAMES=Eh;class Vg extends zt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new bi,this.environmentIntensity=1,this.environmentRotation=new bi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}const hn=new N,On=new N,eo=new N,Bn=new N,ta=new N,na=new N,hd=new N,to=new N,no=new N,io=new N,ao=new _t,so=new _t,ro=new _t;class pn{constructor(e=new N,t=new N,i=new N){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,a){a.subVectors(i,t),hn.subVectors(e,t),a.cross(hn);const s=a.lengthSq();return s>0?a.multiplyScalar(1/Math.sqrt(s)):a.set(0,0,0)}static getBarycoord(e,t,i,a,s){hn.subVectors(a,t),On.subVectors(i,t),eo.subVectors(e,t);const r=hn.dot(hn),o=hn.dot(On),l=hn.dot(eo),c=On.dot(On),d=On.dot(eo),h=r*c-o*o;if(h===0)return s.set(0,0,0),null;const u=1/h,f=(c*l-o*d)*u,g=(r*d-o*l)*u;return s.set(1-f-g,g,f)}static containsPoint(e,t,i,a){return this.getBarycoord(e,t,i,a,Bn)===null?!1:Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(e,t,i,a,s,r,o,l){return this.getBarycoord(e,t,i,a,Bn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Bn.x),l.addScaledVector(r,Bn.y),l.addScaledVector(o,Bn.z),l)}static getInterpolatedAttribute(e,t,i,a,s,r){return ao.setScalar(0),so.setScalar(0),ro.setScalar(0),ao.fromBufferAttribute(e,t),so.fromBufferAttribute(e,i),ro.fromBufferAttribute(e,a),r.setScalar(0),r.addScaledVector(ao,s.x),r.addScaledVector(so,s.y),r.addScaledVector(ro,s.z),r}static isFrontFacing(e,t,i,a){return hn.subVectors(i,t),On.subVectors(e,t),hn.cross(On).dot(a)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,a){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[a]),this}setFromAttributeAndIndices(e,t,i,a){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,a),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return hn.subVectors(this.c,this.b),On.subVectors(this.a,this.b),hn.cross(On).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return pn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return pn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,a,s){return pn.getInterpolation(e,this.a,this.b,this.c,t,i,a,s)}containsPoint(e){return pn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return pn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,a=this.b,s=this.c;let r,o;ta.subVectors(a,i),na.subVectors(s,i),to.subVectors(e,i);const l=ta.dot(to),c=na.dot(to);if(l<=0&&c<=0)return t.copy(i);no.subVectors(e,a);const d=ta.dot(no),h=na.dot(no);if(d>=0&&h<=d)return t.copy(a);const u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return r=l/(l-d),t.copy(i).addScaledVector(ta,r);io.subVectors(e,s);const f=ta.dot(io),g=na.dot(io);if(g>=0&&f<=g)return t.copy(s);const x=f*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(na,o);const m=d*g-f*h;if(m<=0&&h-d>=0&&f-g>=0)return hd.subVectors(s,a),o=(h-d)/(h-d+(f-g)),t.copy(a).addScaledVector(hd,o);const p=1/(m+x+u);return r=x*p,o=u*p,t.copy(i).addScaledVector(ta,r).addScaledVector(na,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class xs{constructor(e=new N(1/0,1/0,1/0),t=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(fn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(fn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=fn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,fn):fn.fromBufferAttribute(s,r),fn.applyMatrix4(e.matrixWorld),this.expandByPoint(fn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ds.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ds.copy(i.boundingBox)),Ds.applyMatrix4(e.matrixWorld),this.union(Ds)}const a=e.children;for(let s=0,r=a.length;s<r;s++)this.expandByObject(a[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,fn),fn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qa),Is.subVectors(this.max,qa),ia.subVectors(e.a,qa),aa.subVectors(e.b,qa),sa.subVectors(e.c,qa),ai.subVectors(aa,ia),si.subVectors(sa,aa),Mi.subVectors(ia,sa);let t=[0,-ai.z,ai.y,0,-si.z,si.y,0,-Mi.z,Mi.y,ai.z,0,-ai.x,si.z,0,-si.x,Mi.z,0,-Mi.x,-ai.y,ai.x,0,-si.y,si.x,0,-Mi.y,Mi.x,0];return!oo(t,ia,aa,sa,Is)||(t=[1,0,0,0,1,0,0,0,1],!oo(t,ia,aa,sa,Is))?!1:(Ns.crossVectors(ai,si),t=[Ns.x,Ns.y,Ns.z],oo(t,ia,aa,sa,Is))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,fn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(fn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(kn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const kn=[new N,new N,new N,new N,new N,new N,new N,new N],fn=new N,Ds=new xs,ia=new N,aa=new N,sa=new N,ai=new N,si=new N,Mi=new N,qa=new N,Is=new N,Ns=new N,Ei=new N;function oo(n,e,t,i,a){for(let s=0,r=n.length-3;s<=r;s+=3){Ei.fromArray(n,s);const o=a.x*Math.abs(Ei.x)+a.y*Math.abs(Ei.y)+a.z*Math.abs(Ei.z),l=e.dot(Ei),c=t.dot(Ei),d=i.dot(Ei);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const At=new N,Us=new se;let Gg=0;class Cn extends yi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Gg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Jc,this.updateRanges=[],this.gpuType=En,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let a=0,s=this.itemSize;a<s;a++)this.array[e+a]=t.array[i+a];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Us.fromBufferAttribute(this,t),Us.applyMatrix3(e),this.setXY(t,Us.x,Us.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.applyMatrix3(e),this.setXYZ(t,At.x,At.y,At.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.applyMatrix4(e),this.setXYZ(t,At.x,At.y,At.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.applyNormalMatrix(e),this.setXYZ(t,At.x,At.y,At.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)At.fromBufferAttribute(this,t),At.transformDirection(e),this.setXYZ(t,At.x,At.y,At.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Ga(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Gt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ga(t,this.array)),t}setX(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ga(t,this.array)),t}setY(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ga(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ga(t,this.array)),t}setW(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),i=Gt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,a){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),i=Gt(i,this.array),a=Gt(a,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this}setXYZW(e,t,i,a,s){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),i=Gt(i,this.array),a=Gt(a,this.array),s=Gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=a,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Jc&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}}class Ah extends Cn{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Th extends Cn{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class yt extends Cn{constructor(e,t,i){super(new Float32Array(e),t,i)}}const $g=new xs,Wa=new N,lo=new N;class lc{constructor(e=new N,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):$g.setFromPoints(e).getCenter(i);let a=0;for(let s=0,r=e.length;s<r;s++)a=Math.max(a,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(a),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Wa.subVectors(e,this.center);const t=Wa.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),a=(i-this.radius)*.5;this.center.addScaledVector(Wa,a/i),this.radius+=a}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(lo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Wa.copy(e.center).add(lo)),this.expandByPoint(Wa.copy(e.center).sub(lo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}let qg=0;const an=new vt,co=new zt,ra=new N,Jt=new xs,Xa=new xs,Lt=new N;class Xt extends yi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qg++}),this.uuid=Ba(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Mg(e)?Th:Ah)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new $e().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}const a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return an.makeRotationFromQuaternion(e),this.applyMatrix4(an),this}rotateX(e){return an.makeRotationX(e),this.applyMatrix4(an),this}rotateY(e){return an.makeRotationY(e),this.applyMatrix4(an),this}rotateZ(e){return an.makeRotationZ(e),this.applyMatrix4(an),this}translate(e,t,i){return an.makeTranslation(e,t,i),this.applyMatrix4(an),this}scale(e,t,i){return an.makeScale(e,t,i),this.applyMatrix4(an),this}lookAt(e){return co.lookAt(e),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ra).negate(),this.translate(ra.x,ra.y,ra.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const i=[];for(let a=0,s=e.length;a<s;a++){const r=e[a];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new yt(i,3))}else{const i=Math.min(e.length,t.count);for(let a=0;a<i;a++){const s=e[a];t.setXYZ(a,s.x,s.y,s.z||0)}e.length>t.count&&ke("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Je("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,a=t.length;i<a;i++){const s=t[i];Jt.setFromBufferAttribute(s),this.morphTargetsRelative?(Lt.addVectors(this.boundingBox.min,Jt.min),this.boundingBox.expandByPoint(Lt),Lt.addVectors(this.boundingBox.max,Jt.max),this.boundingBox.expandByPoint(Lt)):(this.boundingBox.expandByPoint(Jt.min),this.boundingBox.expandByPoint(Jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Je('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new lc);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Je("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(e){const i=this.boundingSphere.center;if(Jt.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){const o=t[s];Xa.setFromBufferAttribute(o),this.morphTargetsRelative?(Lt.addVectors(Jt.min,Xa.min),Jt.expandByPoint(Lt),Lt.addVectors(Jt.max,Xa.max),Jt.expandByPoint(Lt)):(Jt.expandByPoint(Xa.min),Jt.expandByPoint(Xa.max))}Jt.getCenter(i);let a=0;for(let s=0,r=e.count;s<r;s++)Lt.fromBufferAttribute(e,s),a=Math.max(a,i.distanceToSquared(Lt));if(t)for(let s=0,r=t.length;s<r;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Lt.fromBufferAttribute(o,c),l&&(ra.fromBufferAttribute(e,c),Lt.add(ra)),a=Math.max(a,i.distanceToSquared(Lt))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&Je('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Je("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.position,a=t.normal,s=t.uv;let r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new Cn(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));const o=[],l=[];for(let _=0;_<i.count;_++)o[_]=new N,l[_]=new N;const c=new N,d=new N,h=new N,u=new se,f=new se,g=new se,x=new N,m=new N;function p(_,S,R){c.fromBufferAttribute(i,_),d.fromBufferAttribute(i,S),h.fromBufferAttribute(i,R),u.fromBufferAttribute(s,_),f.fromBufferAttribute(s,S),g.fromBufferAttribute(s,R),d.sub(c),h.sub(c),f.sub(u),g.sub(u);const C=1/(f.x*g.y-g.x*f.y);isFinite(C)&&(x.copy(d).multiplyScalar(g.y).addScaledVector(h,-f.y).multiplyScalar(C),m.copy(h).multiplyScalar(f.x).addScaledVector(d,-g.x).multiplyScalar(C),o[_].add(x),o[S].add(x),o[R].add(x),l[_].add(m),l[S].add(m),l[R].add(m))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let _=0,S=w.length;_<S;++_){const R=w[_],C=R.start,D=R.count;for(let O=C,$=C+D;O<$;O+=3)p(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const E=new N,b=new N,M=new N,A=new N;function P(_){M.fromBufferAttribute(a,_),A.copy(M);const S=o[_];E.copy(S),E.sub(M.multiplyScalar(M.dot(S))).normalize(),b.crossVectors(A,S);const C=b.dot(l[_])<0?-1:1;r.setXYZW(_,E.x,E.y,E.z,C)}for(let _=0,S=w.length;_<S;++_){const R=w[_],C=R.start,D=R.count;for(let O=C,$=C+D;O<$;O+=3)P(e.getX(O+0)),P(e.getX(O+1)),P(e.getX(O+2))}this._transformed=!0}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Cn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);const a=new N,s=new N,r=new N,o=new N,l=new N,c=new N,d=new N,h=new N;if(e)for(let u=0,f=e.count;u<f;u+=3){const g=e.getX(u+0),x=e.getX(u+1),m=e.getX(u+2);a.fromBufferAttribute(t,g),s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,m),d.subVectors(r,s),h.subVectors(a,s),d.cross(h),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(d),l.add(d),c.add(d),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)a.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),d.subVectors(r,s),h.subVectors(a,s),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Lt.fromBufferAttribute(e,t),Lt.normalize(),e.setXYZ(t,Lt.x,Lt.y,Lt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,h=o.normalized,u=new c.constructor(l.length*d);let f=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*d;for(let p=0;p<d;p++)u[g++]=c[f++]}return new Cn(u,d,h)}if(this.index===null)return ke("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Xt,i=this.index.array,a=this.attributes;for(const o in a){const l=a[o],c=e(l,i);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let d=0,h=c.length;d<h;d++){const u=c[d],f=e(u,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const l in i){const c=i[l];e.data.attributes[l]=c.toJSON(e.data)}const a={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){const f=c[h];d.push(f.toJSON(e.data))}d.length>0&&(a[l]=d,s=!0)}s&&(e.data.morphAttributes=a,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone());const a=e.attributes;for(const c in a){const d=a[c];this.setAttribute(c,d.clone(t))}const s=e.morphAttributes;for(const c in s){const d=[],h=s[c];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let c=0,d=r.length;c<d;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}let Wg=0;class Ss extends yi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wg++}),this.uuid=Ba(),this.name="",this.type="Material",this.blending=Ma,this.side=vi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Oo,this.blendDst=Bo,this.blendEquation=wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new at(0,0,0),this.blendAlpha=0,this.depthFunc=Ra,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Kc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Zi,this.stencilZFail=Zi,this.stencilZPass=Zi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){ke(`Material: parameter '${t}' has value of undefined.`);continue}const a=this[t];if(a===void 0){ke(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}a&&a.isColor?a.set(i):a&&a.isVector2&&i&&i.isVector2||a&&a.isEuler&&i&&i.isEuler||a&&a.isVector3&&i&&i.isVector3?a.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ma&&(i.blending=this.blending),this.side!==vi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Oo&&(i.blendSrc=this.blendSrc),this.blendDst!==Bo&&(i.blendDst=this.blendDst),this.blendEquation!==wi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ra&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Kc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Zi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Zi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Zi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function a(s){const r=[];for(const o in s){const l=s[o];delete l.metadata,r.push(l)}return r}if(t){const s=a(e.textures),r=a(e.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new at().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new se().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new se().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const a=t.length;i=new Array(a);for(let s=0;s!==a;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const zn=new N,uo=new N,Fs=new N,ri=new N,ho=new N,Os=new N,fo=new N;class cc{constructor(e=new N,t=new N(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,zn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=zn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(zn.copy(this.origin).addScaledVector(this.direction,t),zn.distanceToSquared(e))}distanceSqToSegment(e,t,i,a){uo.copy(e).add(t).multiplyScalar(.5),Fs.copy(t).sub(e).normalize(),ri.copy(this.origin).sub(uo);const s=e.distanceTo(t)*.5,r=-this.direction.dot(Fs),o=ri.dot(this.direction),l=-ri.dot(Fs),c=ri.lengthSq(),d=Math.abs(1-r*r);let h,u,f,g;if(d>0)if(h=r*l-o,u=r*o-l,g=s*d,h>=0)if(u>=-g)if(u<=g){const x=1/d;h*=x,u*=x,f=h*(h+r*u+2*o)+u*(r*h+u+2*l)+c}else u=s,h=Math.max(0,-(r*u+o)),f=-h*h+u*(u+2*l)+c;else u=-s,h=Math.max(0,-(r*u+o)),f=-h*h+u*(u+2*l)+c;else u<=-g?(h=Math.max(0,-(-r*s+o)),u=h>0?-s:Math.min(Math.max(-s,-l),s),f=-h*h+u*(u+2*l)+c):u<=g?(h=0,u=Math.min(Math.max(-s,-l),s),f=u*(u+2*l)+c):(h=Math.max(0,-(r*s+o)),u=h>0?s:Math.min(Math.max(-s,-l),s),f=-h*h+u*(u+2*l)+c);else u=r>0?-s:s,h=Math.max(0,-(r*u+o)),f=-h*h+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),a&&a.copy(uo).addScaledVector(Fs,u),f}intersectSphere(e,t){zn.subVectors(e.center,this.origin);const i=zn.dot(this.direction),a=zn.dot(zn)-i*i,s=e.radius*e.radius;if(a>s)return null;const r=Math.sqrt(s-a),o=i-r,l=i+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,a,s,r,o,l;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,a=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,a=(e.min.x-u.x)*c),d>=0?(s=(e.min.y-u.y)*d,r=(e.max.y-u.y)*d):(s=(e.max.y-u.y)*d,r=(e.min.y-u.y)*d),i>r||s>a||((s>i||isNaN(i))&&(i=s),(r<a||isNaN(a))&&(a=r),h>=0?(o=(e.min.z-u.z)*h,l=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,l=(e.min.z-u.z)*h),i>l||o>a)||((o>i||i!==i)&&(i=o),(l<a||a!==a)&&(a=l),a<0)?null:this.at(i>=0?i:a,t)}intersectsBox(e){return this.intersectBox(e,zn)!==null}intersectTriangle(e,t,i,a,s){ho.subVectors(t,e),Os.subVectors(i,e),fo.crossVectors(ho,Os);let r=this.direction.dot(fo),o;if(r>0){if(a)return null;o=1}else if(r<0)o=-1,r=-r;else return null;ri.subVectors(this.origin,e);const l=o*this.direction.dot(Os.crossVectors(ri,Os));if(l<0)return null;const c=o*this.direction.dot(ho.cross(ri));if(c<0||l+c>r)return null;const d=-o*ri.dot(fo);return d<0?null:this.at(d/r,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class wh extends Ss{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new at(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bi,this.combine=rh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const fd=new vt,Ai=new cc,Bs=new lc,pd=new N,ks=new N,zs=new N,Hs=new N,po=new N,Vs=new N,md=new N,Gs=new N;class gt extends zt{constructor(e=new Xt,t=new wh){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const a=t[i[0]];if(a!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=a.length;s<r;s++){const o=a[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const i=this.geometry,a=i.attributes.position,s=i.morphAttributes.position,r=i.morphTargetsRelative;t.fromBufferAttribute(a,e);const o=this.morphTargetInfluences;if(s&&o){Vs.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const d=o[l],h=s[l];d!==0&&(po.fromBufferAttribute(h,e),r?Vs.addScaledVector(po,d):Vs.addScaledVector(po.sub(t),d))}t.add(Vs)}return t}raycast(e,t){const i=this.geometry,a=this.material,s=this.matrixWorld;a!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Bs.copy(i.boundingSphere),Bs.applyMatrix4(s),Ai.copy(e.ray).recast(e.near),!(Bs.containsPoint(Ai.origin)===!1&&(Ai.intersectSphere(Bs,pd)===null||Ai.origin.distanceToSquared(pd)>(e.far-e.near)**2))&&(fd.copy(s).invert(),Ai.copy(e.ray).applyMatrix4(fd),!(i.boundingBox!==null&&Ai.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ai)))}_computeIntersections(e,t,i){let a;const s=this.geometry,r=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,d=s.attributes.uv1,h=s.attributes.normal,u=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(r))for(let g=0,x=u.length;g<x;g++){const m=u[g],p=r[m.materialIndex],w=Math.max(m.start,f.start),E=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let b=w,M=E;b<M;b+=3){const A=o.getX(b),P=o.getX(b+1),_=o.getX(b+2);a=$s(this,p,e,i,c,d,h,A,P,_),a&&(a.faceIndex=Math.floor(b/3),a.face.materialIndex=m.materialIndex,t.push(a))}}else{const g=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){const w=o.getX(m),E=o.getX(m+1),b=o.getX(m+2);a=$s(this,r,e,i,c,d,h,w,E,b),a&&(a.faceIndex=Math.floor(m/3),t.push(a))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,x=u.length;g<x;g++){const m=u[g],p=r[m.materialIndex],w=Math.max(m.start,f.start),E=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let b=w,M=E;b<M;b+=3){const A=b,P=b+1,_=b+2;a=$s(this,p,e,i,c,d,h,A,P,_),a&&(a.faceIndex=Math.floor(b/3),a.face.materialIndex=m.materialIndex,t.push(a))}}else{const g=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){const w=m,E=m+1,b=m+2;a=$s(this,r,e,i,c,d,h,w,E,b),a&&(a.faceIndex=Math.floor(m/3),t.push(a))}}}}function Xg(n,e,t,i,a,s,r,o){let l;if(e.side===qt?l=i.intersectTriangle(r,s,a,!0,o):l=i.intersectTriangle(a,s,r,e.side===vi,o),l===null)return null;Gs.copy(o),Gs.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Gs);return c<t.near||c>t.far?null:{distance:c,point:Gs.clone(),object:n}}function $s(n,e,t,i,a,s,r,o,l,c){n.getVertexPosition(o,ks),n.getVertexPosition(l,zs),n.getVertexPosition(c,Hs);const d=Xg(n,e,t,i,ks,zs,Hs,md);if(d){const h=new N;pn.getBarycoord(md,ks,zs,Hs,h),a&&(d.uv=pn.getInterpolatedAttribute(a,o,l,c,h,new se)),s&&(d.uv1=pn.getInterpolatedAttribute(s,o,l,c,h,new se)),r&&(d.normal=pn.getInterpolatedAttribute(r,o,l,c,h,new N),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new N,materialIndex:0};pn.getNormal(ks,zs,Hs,u.normal),d.face=u,d.barycoord=h}return d}class jg extends Vt{constructor(e=null,t=1,i=1,a,s,r,o,l,c=Nt,d=Nt,h,u){super(null,r,o,l,c,d,a,s,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const mo=new N,Yg=new N,Zg=new $e;class di{constructor(e=new N(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,a){return this.normal.set(e,t,i),this.constant=a,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const a=mo.subVectors(i,t).cross(Yg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(a,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){const a=e.delta(mo),s=this.normal.dot(a);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(r<0||r>1)?null:t.copy(e.start).addScaledVector(a,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||Zg.getNormalMatrix(e),a=this.coplanarPoint(mo).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-a.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Ti=new lc,Kg=new se(.5,.5),qs=new N;class dc{constructor(e=new di,t=new di,i=new di,a=new di,s=new di,r=new di){this.planes=[e,t,i,a,s,r]}set(e,t,i,a,s,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(a),o[4].copy(s),o[5].copy(r),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=An,i=!1){const a=this.planes,s=e.elements,r=s[0],o=s[1],l=s[2],c=s[3],d=s[4],h=s[5],u=s[6],f=s[7],g=s[8],x=s[9],m=s[10],p=s[11],w=s[12],E=s[13],b=s[14],M=s[15];if(a[0].setComponents(c-r,f-d,p-g,M-w).normalize(),a[1].setComponents(c+r,f+d,p+g,M+w).normalize(),a[2].setComponents(c+o,f+h,p+x,M+E).normalize(),a[3].setComponents(c-o,f-h,p-x,M-E).normalize(),i)a[4].setComponents(l,u,m,b).normalize(),a[5].setComponents(c-l,f-u,p-m,M-b).normalize();else if(a[4].setComponents(c-l,f-u,p-m,M-b).normalize(),t===An)a[5].setComponents(c+l,f+u,p+m,M+b).normalize();else if(t===cs)a[5].setComponents(l,u,m,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ti.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ti.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ti)}intersectsSprite(e){Ti.center.set(0,0,0);const t=Kg.distanceTo(e.center);return Ti.radius=.7071067811865476+t,Ti.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ti)}intersectsSphere(e){const t=this.planes,i=e.center,a=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<a)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const a=t[i];if(qs.x=a.normal.x>0?e.max.x:e.min.x,qs.y=a.normal.y>0?e.max.y:e.min.y,qs.z=a.normal.z>0?e.max.z:e.min.z,a.distanceToPoint(qs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ch extends Vt{constructor(e=[],t=zi,i,a,s,r,o,l,c,d){super(e,t,i,a,s,r,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class La extends Vt{constructor(e,t,i=Ln,a,s,r,o=Nt,l=Nt,c,d=jn,h=1){if(d!==jn&&d!==Ii)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:h};super(u,a,s,r,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new rc(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Jg extends La{constructor(e,t=Ln,i=zi,a,s,r=Nt,o=Nt,l,c=jn){const d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,a,s,r,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class Rh extends Vt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ms extends Xt{constructor(e=1,t=1,i=1,a=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:a,heightSegments:s,depthSegments:r};const o=this;a=Math.floor(a),s=Math.floor(s),r=Math.floor(r);const l=[],c=[],d=[],h=[];let u=0,f=0;g("z","y","x",-1,-1,i,t,e,r,s,0),g("z","y","x",1,-1,i,t,-e,r,s,1),g("x","z","y",1,1,e,i,t,a,r,2),g("x","z","y",1,-1,e,i,-t,a,r,3),g("x","y","z",1,-1,e,t,i,a,s,4),g("x","y","z",-1,-1,e,t,-i,a,s,5),this.setIndex(l),this.setAttribute("position",new yt(c,3)),this.setAttribute("normal",new yt(d,3)),this.setAttribute("uv",new yt(h,2));function g(x,m,p,w,E,b,M,A,P,_,S){const R=b/P,C=M/_,D=b/2,O=M/2,$=A/2,U=P+1,W=_+1;let z=0,Y=0;const Q=new N;for(let ce=0;ce<W;ce++){const le=ce*C-O;for(let Me=0;Me<U;Me++){const Ye=Me*R-D;Q[x]=Ye*w,Q[m]=le*E,Q[p]=$,c.push(Q.x,Q.y,Q.z),Q[x]=0,Q[m]=0,Q[p]=A>0?1:-1,d.push(Q.x,Q.y,Q.z),h.push(Me/P),h.push(1-ce/_),z+=1}}for(let ce=0;ce<_;ce++)for(let le=0;le<P;le++){const Me=u+le+U*ce,Ye=u+le+U*(ce+1),ut=u+(le+1)+U*(ce+1),et=u+(le+1)+U*ce;l.push(Me,Ye,et),l.push(Ye,ut,et),Y+=6}o.addGroup(f,Y,S),f+=Y,u+=z}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ms(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class br extends Xt{constructor(e=1,t=1,i=4,a=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:a,heightSegments:s},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),a=Math.max(3,Math.floor(a)),s=Math.max(1,Math.floor(s));const r=[],o=[],l=[],c=[],d=t/2,h=Math.PI/2*e,u=t,f=2*h+u,g=i*2+s,x=a+1,m=new N,p=new N;for(let w=0;w<=g;w++){let E=0,b=0,M=0,A=0;if(w<=i){const S=w/i,R=S*Math.PI/2;b=-d-e*Math.cos(R),M=e*Math.sin(R),A=-e*Math.cos(R),E=S*h}else if(w<=i+s){const S=(w-i)/s;b=-d+S*t,M=e,A=0,E=h+S*u}else{const S=(w-i-s)/i,R=S*Math.PI/2;b=d+e*Math.sin(R),M=e*Math.cos(R),A=e*Math.sin(R),E=h+u+S*h}const P=Math.max(0,Math.min(1,E/f));let _=0;w===0?_=.5/a:w===g&&(_=-.5/a);for(let S=0;S<=a;S++){const R=S/a,C=R*Math.PI*2,D=Math.sin(C),O=Math.cos(C);p.x=-M*O,p.y=b,p.z=M*D,o.push(p.x,p.y,p.z),m.set(-M*O,A,M*D),m.normalize(),l.push(m.x,m.y,m.z),c.push(R+_,P)}if(w>0){const S=(w-1)*x;for(let R=0;R<a;R++){const C=S+R,D=S+R+1,O=w*x+R,$=w*x+R+1;r.push(C,D,O),r.push(D,$,O)}}}this.setIndex(r),this.setAttribute("position",new yt(o,3)),this.setAttribute("normal",new yt(l,3)),this.setAttribute("uv",new yt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new br(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class ds extends Xt{constructor(e=1,t=1,i=1,a=32,s=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:a,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:l};const c=this;a=Math.floor(a),s=Math.floor(s);const d=[],h=[],u=[],f=[];let g=0;const x=[],m=i/2;let p=0;w(),r===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(d),this.setAttribute("position",new yt(h,3)),this.setAttribute("normal",new yt(u,3)),this.setAttribute("uv",new yt(f,2));function w(){const b=new N,M=new N;let A=0;const P=(t-e)/i;for(let _=0;_<=s;_++){const S=[],R=_/s,C=R*(t-e)+e;for(let D=0;D<=a;D++){const O=D/a,$=O*l+o,U=Math.sin($),W=Math.cos($);M.x=C*U,M.y=-R*i+m,M.z=C*W,h.push(M.x,M.y,M.z),b.set(U,P,W).normalize(),u.push(b.x,b.y,b.z),f.push(O,1-R),S.push(g++)}x.push(S)}for(let _=0;_<a;_++)for(let S=0;S<s;S++){const R=x[S][_],C=x[S+1][_],D=x[S+1][_+1],O=x[S][_+1];(e>0||S!==0)&&(d.push(R,C,O),A+=3),(t>0||S!==s-1)&&(d.push(C,D,O),A+=3)}c.addGroup(p,A,0),p+=A}function E(b){const M=g,A=new se,P=new N;let _=0;const S=b===!0?e:t,R=b===!0?1:-1;for(let D=1;D<=a;D++)h.push(0,m*R,0),u.push(0,R,0),f.push(.5,.5),g++;const C=g;for(let D=0;D<=a;D++){const $=D/a*l+o,U=Math.cos($),W=Math.sin($);P.x=S*W,P.y=m*R,P.z=S*U,h.push(P.x,P.y,P.z),u.push(0,R,0),A.x=U*.5+.5,A.y=W*.5*R+.5,f.push(A.x,A.y),g++}for(let D=0;D<a;D++){const O=M+D,$=C+D;b===!0?d.push($,$+1,O):d.push($+1,$,O),_+=3}c.addGroup(p,_,b===!0?1:2),p+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ds(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Un{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ke("Curve: .getPoint() not implemented.")}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,a=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)i=this.getPoint(r/e),s+=i.distanceTo(a),t.push(s),a=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const i=this.getLengths();let a=0;const s=i.length;let r;t?r=t:r=e*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(a=Math.floor(o+(l-o)/2),c=i[a]-r,c<0)o=a+1;else if(c>0)l=a-1;else{l=a;break}if(a=l,i[a]===r)return a/(s-1);const d=i[a],u=i[a+1]-d,f=(r-d)/u;return(a+f)/(s-1)}getTangent(e,t){let a=e-1e-4,s=e+1e-4;a<0&&(a=0),s>1&&(s=1);const r=this.getPoint(a),o=this.getPoint(s),l=t||(r.isVector2?new se:new N);return l.copy(o).sub(r).normalize(),l}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){const i=new N,a=[],s=[],r=[],o=new N,l=new vt;for(let f=0;f<=e;f++){const g=f/e;a[f]=this.getTangentAt(g,new N)}s[0]=new N,r[0]=new N;let c=Number.MAX_VALUE;const d=Math.abs(a[0].x),h=Math.abs(a[0].y),u=Math.abs(a[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),u<=c&&i.set(0,0,1),o.crossVectors(a[0],i).normalize(),s[0].crossVectors(a[0],o),r[0].crossVectors(a[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),r[f]=r[f-1].clone(),o.crossVectors(a[f-1],a[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(je(a[f-1].dot(a[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(o,g))}r[f].crossVectors(a[f],s[f])}if(t===!0){let f=Math.acos(je(s[0].dot(s[e]),-1,1));f/=e,a[0].dot(o.crossVectors(s[0],s[e]))>0&&(f=-f);for(let g=1;g<=e;g++)s[g].applyMatrix4(l.makeRotationAxis(a[g],f*g)),r[g].crossVectors(a[g],s[g])}return{tangents:a,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class uc extends Un{constructor(e=0,t=0,i=1,a=1,s=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=a,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new se){const i=t,a=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=a;for(;s>a;)s-=a;s<Number.EPSILON&&(r?s=0:s=a),this.aClockwise===!0&&!r&&(s===a?s=-a:s=s-a);const o=this.aStartAngle+e*s;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*d-f*h+this.aX,c=u*h+f*d+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Qg extends uc{constructor(e,t,i,a,s,r){super(e,t,i,i,a,s,r),this.isArcCurve=!0,this.type="ArcCurve"}}function hc(){let n=0,e=0,t=0,i=0;function a(s,r,o,l){n=s,e=o,t=-3*s+3*r-2*o-l,i=2*s-2*r+o+l}return{initCatmullRom:function(s,r,o,l,c){a(r,o,c*(o-s),c*(l-r))},initNonuniformCatmullRom:function(s,r,o,l,c,d,h){let u=(r-s)/c-(o-s)/(c+d)+(o-r)/d,f=(o-r)/d-(l-r)/(d+h)+(l-o)/h;u*=d,f*=d,a(r,o,u,f)},calc:function(s){const r=s*s,o=r*s;return n+e*s+t*r+i*o}}}const gd=new N,vd=new N,go=new hc,vo=new hc,_o=new hc;class ev extends Un{constructor(e=[],t=!1,i="centripetal",a=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=a}getPoint(e,t=new N){const i=t,a=this.points,s=a.length,r=(s-(this.closed?0:1))*e;let o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,d;this.closed||o>0?c=a[(o-1)%s]:(vd.subVectors(a[0],a[1]).add(a[0]),c=vd);const h=a[o%s],u=a[(o+1)%s];if(this.closed||o+2<s?d=a[(o+2)%s]:(gd.subVectors(a[s-1],a[s-2]).add(a[s-1]),d=gd),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),go.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,g,x,m),vo.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,g,x,m),_o.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,g,x,m)}else this.curveType==="catmullrom"&&(go.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),vo.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),_o.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return i.set(go.calc(l),vo.calc(l),_o.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(a.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const a=this.points[t];e.points.push(a.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(new N().fromArray(a))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function _d(n,e,t,i,a){const s=(i-e)*.5,r=(a-t)*.5,o=n*n,l=n*o;return(2*t-2*i+s+r)*l+(-3*t+3*i-2*s-r)*o+s*n+t}function tv(n,e){const t=1-n;return t*t*e}function nv(n,e){return 2*(1-n)*n*e}function iv(n,e){return n*n*e}function is(n,e,t,i){return tv(n,e)+nv(n,t)+iv(n,i)}function av(n,e){const t=1-n;return t*t*t*e}function sv(n,e){const t=1-n;return 3*t*t*n*e}function rv(n,e){return 3*(1-n)*n*n*e}function ov(n,e){return n*n*n*e}function as(n,e,t,i,a){return av(n,e)+sv(n,t)+rv(n,i)+ov(n,a)}class Ph extends Un{constructor(e=new se,t=new se,i=new se,a=new se){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=a}getPoint(e,t=new se){const i=t,a=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(as(e,a.x,s.x,r.x,o.x),as(e,a.y,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class lv extends Un{constructor(e=new N,t=new N,i=new N,a=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=a}getPoint(e,t=new N){const i=t,a=this.v0,s=this.v1,r=this.v2,o=this.v3;return i.set(as(e,a.x,s.x,r.x,o.x),as(e,a.y,s.y,r.y,o.y),as(e,a.z,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Lh extends Un{constructor(e=new se,t=new se){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new se){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new se){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class cv extends Un{constructor(e=new N,t=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new N){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new N){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Dh extends Un{constructor(e=new se,t=new se,i=new se){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new se){const i=t,a=this.v0,s=this.v1,r=this.v2;return i.set(is(e,a.x,s.x,r.x),is(e,a.y,s.y,r.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class dv extends Un{constructor(e=new N,t=new N,i=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new N){const i=t,a=this.v0,s=this.v1,r=this.v2;return i.set(is(e,a.x,s.x,r.x),is(e,a.y,s.y,r.y),is(e,a.z,s.z,r.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ih extends Un{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new se){const i=t,a=this.points,s=(a.length-1)*e,r=Math.floor(s),o=s-r,l=a[r===0?r:r-1],c=a[r],d=a[r>a.length-2?a.length-1:r+1],h=a[r>a.length-3?a.length-1:r+2];return i.set(_d(o,l.x,c.x,d.x,h.x),_d(o,l.y,c.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(a.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const a=this.points[t];e.points.push(a.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const a=e.points[t];this.points.push(new se().fromArray(a))}return this}}var Tl=Object.freeze({__proto__:null,ArcCurve:Qg,CatmullRomCurve3:ev,CubicBezierCurve:Ph,CubicBezierCurve3:lv,EllipseCurve:uc,LineCurve:Lh,LineCurve3:cv,QuadraticBezierCurve:Dh,QuadraticBezierCurve3:dv,SplineCurve:Ih});class uv extends Un{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Tl[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),a=this.getCurveLengths();let s=0;for(;s<a.length;){if(a[s]>=i){const r=a[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-r/l;return o.getPointAt(c,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,a=this.curves.length;i<a;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let a=0,s=this.curves;a<s.length;a++){const r=s[a],o=r.isEllipseCurve?e*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?e*r.points.length:e,l=r.getPoints(o);for(let c=0;c<l.length;c++){const d=l[c];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const a=e.curves[t];this.curves.push(a.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const a=this.curves[t];e.curves.push(a.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const a=e.curves[t];this.curves.push(new Tl[a.type]().fromJSON(a))}return this}}class bd extends uv{constructor(e){super(),this.type="Path",this.currentPoint=new se,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new Lh(this.currentPoint.clone(),new se(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,a){const s=new Dh(this.currentPoint.clone(),new se(e,t),new se(i,a));return this.curves.push(s),this.currentPoint.set(i,a),this}bezierCurveTo(e,t,i,a,s,r){const o=new Ph(this.currentPoint.clone(),new se(e,t),new se(i,a),new se(s,r));return this.curves.push(o),this.currentPoint.set(s,r),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new Ih(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,a,s,r){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,a,s,r),this}absarc(e,t,i,a,s,r){return this.absellipse(e,t,i,i,a,s,r),this}ellipse(e,t,i,a,s,r,o,l){const c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,i,a,s,r,o,l),this}absellipse(e,t,i,a,s,r,o,l){const c=new uc(e,t,i,a,s,r,o,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Nh extends bd{constructor(e){super(e),this.uuid=Ba(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,a=this.holes.length;i<a;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const a=e.holes[t];this.holes.push(a.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const a=this.holes[t];e.holes.push(a.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const a=e.holes[t];this.holes.push(new bd().fromJSON(a))}return this}}function hv(n,e,t=2){const i=e&&e.length,a=i?e[0]*t:n.length;let s=Uh(n,0,a,t,!0);const r=[];if(!s||s.next===s.prev)return r;let o,l,c;if(i&&(s=vv(n,e,s,t)),n.length>80*t){o=n[0],l=n[1];let d=o,h=l;for(let u=t;u<a;u+=t){const f=n[u],g=n[u+1];f<o&&(o=f),g<l&&(l=g),f>d&&(d=f),g>h&&(h=g)}c=Math.max(d-o,h-l),c=c!==0?32767/c:0}return us(s,r,t,o,l,c,0),r}function Uh(n,e,t,i,a){let s;if(a===Cv(n,e,t,i)>0)for(let r=e;r<t;r+=i)s=yd(r/i|0,n[r],n[r+1],s);else for(let r=t-i;r>=e;r-=i)s=yd(r/i|0,n[r],n[r+1],s);return s&&Da(s,s.next)&&(fs(s),s=s.next),s}function Vi(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Da(t,t.next)||bt(t.prev,t,t.next)===0)){if(fs(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function us(n,e,t,i,a,s,r){if(!n)return;!r&&s&&Sv(n,i,a,s);let o=n;for(;n.prev!==n.next;){const l=n.prev,c=n.next;if(s?pv(n,i,a,s):fv(n)){e.push(l.i,n.i,c.i),fs(n),n=c.next,o=c.next;continue}if(n=c,n===o){r?r===1?(n=mv(Vi(n),e),us(n,e,t,i,a,s,2)):r===2&&gv(n,e,t,i,a,s):us(Vi(n),e,t,i,a,s,1);break}}}function fv(n){const e=n.prev,t=n,i=n.next;if(bt(e,t,i)>=0)return!1;const a=e.x,s=t.x,r=i.x,o=e.y,l=t.y,c=i.y,d=Math.min(a,s,r),h=Math.min(o,l,c),u=Math.max(a,s,r),f=Math.max(o,l,c);let g=i.next;for(;g!==e;){if(g.x>=d&&g.x<=u&&g.y>=h&&g.y<=f&&Ja(a,o,s,l,r,c,g.x,g.y)&&bt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function pv(n,e,t,i){const a=n.prev,s=n,r=n.next;if(bt(a,s,r)>=0)return!1;const o=a.x,l=s.x,c=r.x,d=a.y,h=s.y,u=r.y,f=Math.min(o,l,c),g=Math.min(d,h,u),x=Math.max(o,l,c),m=Math.max(d,h,u),p=wl(f,g,e,t,i),w=wl(x,m,e,t,i);let E=n.prevZ,b=n.nextZ;for(;E&&E.z>=p&&b&&b.z<=w;){if(E.x>=f&&E.x<=x&&E.y>=g&&E.y<=m&&E!==a&&E!==r&&Ja(o,d,l,h,c,u,E.x,E.y)&&bt(E.prev,E,E.next)>=0||(E=E.prevZ,b.x>=f&&b.x<=x&&b.y>=g&&b.y<=m&&b!==a&&b!==r&&Ja(o,d,l,h,c,u,b.x,b.y)&&bt(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;E&&E.z>=p;){if(E.x>=f&&E.x<=x&&E.y>=g&&E.y<=m&&E!==a&&E!==r&&Ja(o,d,l,h,c,u,E.x,E.y)&&bt(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;b&&b.z<=w;){if(b.x>=f&&b.x<=x&&b.y>=g&&b.y<=m&&b!==a&&b!==r&&Ja(o,d,l,h,c,u,b.x,b.y)&&bt(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function mv(n,e){let t=n;do{const i=t.prev,a=t.next.next;!Da(i,a)&&Oh(i,t,t.next,a)&&hs(i,a)&&hs(a,i)&&(e.push(i.i,t.i,a.i),fs(t),fs(t.next),t=n=a),t=t.next}while(t!==n);return Vi(t)}function gv(n,e,t,i,a,s){let r=n;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&Av(r,o)){let l=Bh(r,o);r=Vi(r,r.next),l=Vi(l,l.next),us(r,e,t,i,a,s,0),us(l,e,t,i,a,s,0);return}o=o.next}r=r.next}while(r!==n)}function vv(n,e,t,i){const a=[];for(let s=0,r=e.length;s<r;s++){const o=e[s]*i,l=s<r-1?e[s+1]*i:n.length,c=Uh(n,o,l,i,!1);c===c.next&&(c.steiner=!0),a.push(Ev(c))}a.sort(_v);for(let s=0;s<a.length;s++)t=bv(a[s],t);return t}function _v(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){const i=(n.next.y-n.y)/(n.next.x-n.x),a=(e.next.y-e.y)/(e.next.x-e.x);t=i-a}return t}function bv(n,e){const t=yv(n,e);if(!t)return e;const i=Bh(t,n);return Vi(i,i.next),Vi(t,t.next)}function yv(n,e){let t=e;const i=n.x,a=n.y;let s=-1/0,r;if(Da(n,t))return t;do{if(Da(n,t.next))return t.next;if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const h=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>s&&(s=h,r=t.x<t.next.x?t:t.next,h===i))return r}t=t.next}while(t!==e);if(!r)return null;const o=r,l=r.x,c=r.y;let d=1/0;t=r;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Fh(a<c?i:s,a,l,c,a<c?s:i,a,t.x,t.y)){const h=Math.abs(a-t.y)/(i-t.x);hs(t,n)&&(h<d||h===d&&(t.x>r.x||t.x===r.x&&xv(r,t)))&&(r=t,d=h)}t=t.next}while(t!==o);return r}function xv(n,e){return bt(n.prev,n,e.prev)<0&&bt(e.next,n,n.next)<0}function Sv(n,e,t,i){let a=n;do a.z===0&&(a.z=wl(a.x,a.y,e,t,i)),a.prevZ=a.prev,a.nextZ=a.next,a=a.next;while(a!==n);a.prevZ.nextZ=null,a.prevZ=null,Mv(a)}function Mv(n){let e,t=1;do{let i=n,a;n=null;let s=null;for(e=0;i;){e++;let r=i,o=0;for(let c=0;c<t&&(o++,r=r.nextZ,!!r);c++);let l=t;for(;o>0||l>0&&r;)o!==0&&(l===0||!r||i.z<=r.z)?(a=i,i=i.nextZ,o--):(a=r,r=r.nextZ,l--),s?s.nextZ=a:n=a,a.prevZ=s,s=a;i=r}s.nextZ=null,t*=2}while(e>1);return n}function wl(n,e,t,i,a){return n=(n-t)*a|0,e=(e-i)*a|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Ev(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Fh(n,e,t,i,a,s,r,o){return(a-r)*(e-o)>=(n-r)*(s-o)&&(n-r)*(i-o)>=(t-r)*(e-o)&&(t-r)*(s-o)>=(a-r)*(i-o)}function Ja(n,e,t,i,a,s,r,o){return!(n===r&&e===o)&&Fh(n,e,t,i,a,s,r,o)}function Av(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Tv(n,e)&&(hs(n,e)&&hs(e,n)&&wv(n,e)&&(bt(n.prev,n,e.prev)||bt(n,e.prev,e))||Da(n,e)&&bt(n.prev,n,n.next)>0&&bt(e.prev,e,e.next)>0)}function bt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Da(n,e){return n.x===e.x&&n.y===e.y}function Oh(n,e,t,i){const a=Xs(bt(n,e,t)),s=Xs(bt(n,e,i)),r=Xs(bt(t,i,n)),o=Xs(bt(t,i,e));return!!(a!==s&&r!==o||a===0&&Ws(n,t,e)||s===0&&Ws(n,i,e)||r===0&&Ws(t,n,i)||o===0&&Ws(t,e,i))}function Ws(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Xs(n){return n>0?1:n<0?-1:0}function Tv(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Oh(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function hs(n,e){return bt(n.prev,n,n.next)<0?bt(n,e,n.next)>=0&&bt(n,n.prev,e)>=0:bt(n,e,n.prev)<0||bt(n,n.next,e)<0}function wv(n,e){let t=n,i=!1;const a=(n.x+e.x)/2,s=(n.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&a<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Bh(n,e){const t=Cl(n.i,n.x,n.y),i=Cl(e.i,e.x,e.y),a=n.next,s=e.prev;return n.next=e,e.prev=n,t.next=a,a.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function yd(n,e,t,i){const a=Cl(n,e,t);return i?(a.next=i.next,a.prev=i,i.next.prev=a,i.next=a):(a.prev=a,a.next=a),a}function fs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Cl(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Cv(n,e,t,i){let a=0;for(let s=e,r=t-i;s<t;s+=i)a+=(n[r]-n[s])*(n[s+1]+n[r+1]),r=s;return a}class Rv{static triangulate(e,t,i=2){return hv(e,t,i)}}class ga{static area(e){const t=e.length;let i=0;for(let a=t-1,s=0;s<t;a=s++)i+=e[a].x*e[s].y-e[s].x*e[a].y;return i*.5}static isClockWise(e){return ga.area(e)<0}static triangulateShape(e,t){const i=[],a=[],s=[];xd(e),Sd(i,e);let r=e.length;t.forEach(xd);for(let l=0;l<t.length;l++)a.push(r),r+=t[l].length,Sd(i,t[l]);const o=Rv.triangulate(i,a);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}}function xd(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Sd(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class fc extends Xt{constructor(e=new Nh([new se(.5,.5),new se(-.5,.5),new se(-.5,-.5),new se(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,a=[],s=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];r(c)}this.setAttribute("position",new yt(a,3)),this.setAttribute("uv",new yt(s,2)),this.computeVertexNormals();function r(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,w=t.UVGenerator!==void 0?t.UVGenerator:Pv;let E,b=!1,M,A,P,_;if(p){E=p.getSpacedPoints(d),b=!0,u=!1;const ee=p.isCatmullRomCurve3?p.closed:!1;M=p.computeFrenetFrames(d,ee),A=new N,P=new N,_=new N}u||(m=0,f=0,g=0,x=0);const S=o.extractPoints(c);let R=S.shape;const C=S.holes;if(!ga.isClockWise(R)){R=R.reverse();for(let ee=0,ie=C.length;ee<ie;ee++){const ne=C[ee];ga.isClockWise(ne)&&(C[ee]=ne.reverse())}}function O(ee){const ne=10000000000000001e-36;let be=ee[0];for(let ge=1;ge<=ee.length;ge++){const Oe=ge%ee.length,Re=ee[Oe],He=Re.x-be.x,Ge=Re.y-be.y,I=He*He+Ge*Ge,ot=Math.max(Math.abs(Re.x),Math.abs(Re.y),Math.abs(be.x),Math.abs(be.y)),Ke=ne*ot*ot;if(I<=Ke){ee.splice(Oe,1),ge--;continue}be=Re}}O(R),C.forEach(O);const $=C.length,U=R;for(let ee=0;ee<$;ee++){const ie=C[ee];R=R.concat(ie)}function W(ee,ie,ne){return ie||Je("ExtrudeGeometry: vec does not exist"),ee.clone().addScaledVector(ie,ne)}const z=R.length;function Y(ee,ie,ne){let be,ge,Oe;const Re=ee.x-ie.x,He=ee.y-ie.y,Ge=ne.x-ee.x,I=ne.y-ee.y,ot=Re*Re+He*He,Ke=Re*I-He*Ge;if(Math.abs(Ke)>Number.EPSILON){const T=Math.sqrt(ot),v=Math.sqrt(Ge*Ge+I*I),k=ie.x-He/T,G=ie.y+Re/T,X=ne.x-I/v,oe=ne.y+Ge/v,de=((X-k)*I-(oe-G)*Ge)/(Re*I-He*Ge);be=k+Re*de-ee.x,ge=G+He*de-ee.y;const j=be*be+ge*ge;if(j<=2)return new se(be,ge);Oe=Math.sqrt(j/2)}else{let T=!1;Re>Number.EPSILON?Ge>Number.EPSILON&&(T=!0):Re<-Number.EPSILON?Ge<-Number.EPSILON&&(T=!0):Math.sign(He)===Math.sign(I)&&(T=!0),T?(be=-He,ge=Re,Oe=Math.sqrt(ot)):(be=Re,ge=He,Oe=Math.sqrt(ot/2))}return new se(be/Oe,ge/Oe)}const Q=[];for(let ee=0,ie=U.length,ne=ie-1,be=ee+1;ee<ie;ee++,ne++,be++)ne===ie&&(ne=0),be===ie&&(be=0),Q[ee]=Y(U[ee],U[ne],U[be]);const ce=[];let le,Me=Q.concat();for(let ee=0,ie=$;ee<ie;ee++){const ne=C[ee];le=[];for(let be=0,ge=ne.length,Oe=ge-1,Re=be+1;be<ge;be++,Oe++,Re++)Oe===ge&&(Oe=0),Re===ge&&(Re=0),le[be]=Y(ne[be],ne[Oe],ne[Re]);ce.push(le),Me=Me.concat(le)}let Ye;if(m===0)Ye=ga.triangulateShape(U,C);else{const ee=[],ie=[];for(let ne=0;ne<m;ne++){const be=ne/m,ge=f*Math.cos(be*Math.PI/2),Oe=g*Math.sin(be*Math.PI/2)+x;for(let Re=0,He=U.length;Re<He;Re++){const Ge=W(U[Re],Q[Re],Oe);De(Ge.x,Ge.y,-ge),be===0&&ee.push(Ge)}for(let Re=0,He=$;Re<He;Re++){const Ge=C[Re];le=ce[Re];const I=[];for(let ot=0,Ke=Ge.length;ot<Ke;ot++){const T=W(Ge[ot],le[ot],Oe);De(T.x,T.y,-ge),be===0&&I.push(T)}be===0&&ie.push(I)}}Ye=ga.triangulateShape(ee,ie)}const ut=Ye.length,et=g+x;for(let ee=0;ee<z;ee++){const ie=u?W(R[ee],Me[ee],et):R[ee];b?(P.copy(M.normals[0]).multiplyScalar(ie.x),A.copy(M.binormals[0]).multiplyScalar(ie.y),_.copy(E[0]).add(P).add(A),De(_.x,_.y,_.z)):De(ie.x,ie.y,0)}for(let ee=1;ee<=d;ee++)for(let ie=0;ie<z;ie++){const ne=u?W(R[ie],Me[ie],et):R[ie];b?(P.copy(M.normals[ee]).multiplyScalar(ne.x),A.copy(M.binormals[ee]).multiplyScalar(ne.y),_.copy(E[ee]).add(P).add(A),De(_.x,_.y,_.z)):De(ne.x,ne.y,h/d*ee)}for(let ee=m-1;ee>=0;ee--){const ie=ee/m,ne=f*Math.cos(ie*Math.PI/2),be=g*Math.sin(ie*Math.PI/2)+x;for(let ge=0,Oe=U.length;ge<Oe;ge++){const Re=W(U[ge],Q[ge],be);De(Re.x,Re.y,h+ne)}for(let ge=0,Oe=C.length;ge<Oe;ge++){const Re=C[ge];le=ce[ge];for(let He=0,Ge=Re.length;He<Ge;He++){const I=W(Re[He],le[He],be);b?De(I.x,I.y+E[d-1].y,E[d-1].x+ne):De(I.x,I.y,h+ne)}}}K(),ue();function K(){const ee=a.length/3;if(u){let ie=0,ne=z*ie;for(let be=0;be<ut;be++){const ge=Ye[be];ze(ge[2]+ne,ge[1]+ne,ge[0]+ne)}ie=d+m*2,ne=z*ie;for(let be=0;be<ut;be++){const ge=Ye[be];ze(ge[0]+ne,ge[1]+ne,ge[2]+ne)}}else{for(let ie=0;ie<ut;ie++){const ne=Ye[ie];ze(ne[2],ne[1],ne[0])}for(let ie=0;ie<ut;ie++){const ne=Ye[ie];ze(ne[0]+z*d,ne[1]+z*d,ne[2]+z*d)}}i.addGroup(ee,a.length/3-ee,0)}function ue(){const ee=a.length/3;let ie=0;ae(U,ie),ie+=U.length;for(let ne=0,be=C.length;ne<be;ne++){const ge=C[ne];ae(ge,ie),ie+=ge.length}i.addGroup(ee,a.length/3-ee,1)}function ae(ee,ie){let ne=ee.length;for(;--ne>=0;){const be=ne;let ge=ne-1;ge<0&&(ge=ee.length-1);for(let Oe=0,Re=d+m*2;Oe<Re;Oe++){const He=z*Oe,Ge=z*(Oe+1),I=ie+be+He,ot=ie+ge+He,Ke=ie+ge+Ge,T=ie+be+Ge;Fe(I,ot,Ke,T)}}}function De(ee,ie,ne){l.push(ee),l.push(ie),l.push(ne)}function ze(ee,ie,ne){st(ee),st(ie),st(ne);const be=a.length/3,ge=w.generateTopUV(i,a,be-3,be-2,be-1);Ve(ge[0]),Ve(ge[1]),Ve(ge[2])}function Fe(ee,ie,ne,be){st(ee),st(ie),st(be),st(ie),st(ne),st(be);const ge=a.length/3,Oe=w.generateSideWallUV(i,a,ge-6,ge-3,ge-2,ge-1);Ve(Oe[0]),Ve(Oe[1]),Ve(Oe[3]),Ve(Oe[1]),Ve(Oe[2]),Ve(Oe[3])}function st(ee){a.push(l[ee*3+0]),a.push(l[ee*3+1]),a.push(l[ee*3+2])}function Ve(ee){s.push(ee.x),s.push(ee.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return Lv(t,i,e)}static fromJSON(e,t){const i=[];for(let s=0,r=e.shapes.length;s<r;s++){const o=t[e.shapes[s]];i.push(o)}const a=e.options.extrudePath;return a!==void 0&&(e.options.extrudePath=new Tl[a.type]().fromJSON(a)),new fc(i,e.options)}}const Pv={generateTopUV:function(n,e,t,i,a){const s=e[t*3],r=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[a*3],d=e[a*3+1];return[new se(s,r),new se(o,l),new se(c,d)]},generateSideWallUV:function(n,e,t,i,a,s){const r=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],d=e[i*3+1],h=e[i*3+2],u=e[a*3],f=e[a*3+1],g=e[a*3+2],x=e[s*3],m=e[s*3+1],p=e[s*3+2];return Math.abs(o-d)<Math.abs(r-c)?[new se(r,1-l),new se(c,1-h),new se(u,1-g),new se(x,1-p)]:[new se(o,1-l),new se(d,1-h),new se(f,1-g),new se(m,1-p)]}};function Lv(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,a=n.length;i<a;i++){const s=n[i];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class pc extends Xt{constructor(e=[new se(0,-.5),new se(.5,0),new se(0,.5)],t=12,i=0,a=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:a},t=Math.floor(t),a=je(a,0,Math.PI*2);const s=[],r=[],o=[],l=[],c=[],d=1/t,h=new N,u=new se,f=new N,g=new N,x=new N;let m=0,p=0;for(let w=0;w<=e.length-1;w++)switch(w){case 0:m=e[w+1].x-e[w].x,p=e[w+1].y-e[w].y,f.x=p*1,f.y=-m,f.z=p*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:l.push(x.x,x.y,x.z);break;default:m=e[w+1].x-e[w].x,p=e[w+1].y-e[w].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(g)}for(let w=0;w<=t;w++){const E=i+w*d*a,b=Math.sin(E),M=Math.cos(E);for(let A=0;A<=e.length-1;A++){h.x=e[A].x*b,h.y=e[A].y,h.z=e[A].x*M,r.push(h.x,h.y,h.z),u.x=w/t,u.y=A/(e.length-1),o.push(u.x,u.y);const P=l[3*A+0]*b,_=l[3*A+1],S=l[3*A+0]*M;c.push(P,_,S)}}for(let w=0;w<t;w++)for(let E=0;E<e.length-1;E++){const b=E+w*e.length,M=b,A=b+e.length,P=b+e.length+1,_=b+1;s.push(M,A,_),s.push(P,_,A)}this.setIndex(s),this.setAttribute("position",new yt(r,3)),this.setAttribute("uv",new yt(o,2)),this.setAttribute("normal",new yt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new pc(e.points,e.segments,e.phiStart,e.phiLength)}}class Lr extends Xt{constructor(e=1,t=1,i=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:a};const s=e/2,r=t/2,o=Math.floor(i),l=Math.floor(a),c=o+1,d=l+1,h=e/o,u=t/l,f=[],g=[],x=[],m=[];for(let p=0;p<d;p++){const w=p*u-r;for(let E=0;E<c;E++){const b=E*h-s;g.push(b,-w,0),x.push(0,0,1),m.push(E/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let w=0;w<o;w++){const E=w+c*p,b=w+c*(p+1),M=w+1+c*(p+1),A=w+1+c*p;f.push(E,b,A),f.push(b,M,A)}this.setIndex(f),this.setAttribute("position",new yt(g,3)),this.setAttribute("normal",new yt(x,3)),this.setAttribute("uv",new yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Lr(e.width,e.height,e.widthSegments,e.heightSegments)}}class ln extends Xt{constructor(e=1,t=32,i=16,a=0,s=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:a,phiLength:s,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const l=Math.min(r+o,Math.PI);let c=0;const d=[],h=new N,u=new N,f=[],g=[],x=[],m=[];for(let p=0;p<=i;p++){const w=[],E=p/i,b=r+E*o,M=e*Math.cos(b),A=Math.sqrt(e*e-M*M);let P=0;p===0&&r===0?P=.5/t:p===i&&l===Math.PI&&(P=-.5/t);for(let _=0;_<=t;_++){const S=_/t,R=a+S*s;h.x=-A*Math.cos(R),h.y=M,h.z=A*Math.sin(R),g.push(h.x,h.y,h.z),u.copy(h).normalize(),x.push(u.x,u.y,u.z),m.push(S+P,1-E),w.push(c++)}d.push(w)}for(let p=0;p<i;p++)for(let w=0;w<t;w++){const E=d[p][w+1],b=d[p][w],M=d[p+1][w],A=d[p+1][w+1];(p!==0||r>0)&&f.push(E,b,A),(p!==i-1||l<Math.PI)&&f.push(b,M,A)}this.setIndex(f),this.setAttribute("position",new yt(g,3)),this.setAttribute("normal",new yt(x,3)),this.setAttribute("uv",new yt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ln(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}function Ia(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const a=n[t][i];if(Md(a))a.isRenderTargetTexture?(ke("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=a.clone();else if(Array.isArray(a))if(Md(a[0])){const s=[];for(let r=0,o=a.length;r<o;r++)s[r]=a[r].clone();e[t][i]=s}else e[t][i]=a.slice();else e[t][i]=a}}return e}function Ht(n){const e={};for(let t=0;t<n.length;t++){const i=Ia(n[t]);for(const a in i)e[a]=i[a]}return e}function Md(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Dv(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function kh(n){const e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}const Iv={clone:Ia,merge:Ht};var Nv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Uv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Dn extends Ss{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nv,this.fragmentShader=Uv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ia(e.uniforms),this.uniformsGroups=Dv(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const a in this.uniforms){const r=this.uniforms[a].value;r&&r.isTexture?t.uniforms[a]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[a]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[a]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[a]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[a]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[a]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[a]={type:"m4",value:r.toArray()}:t.uniforms[a]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const a in this.extensions)this.extensions[a]===!0&&(i[a]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(const i in e.uniforms){const a=e.uniforms[i];switch(this.uniforms[i]={},a.type){case"t":this.uniforms[i].value=t[a.value]||null;break;case"c":this.uniforms[i].value=new at().setHex(a.value);break;case"v2":this.uniforms[i].value=new se().fromArray(a.value);break;case"v3":this.uniforms[i].value=new N().fromArray(a.value);break;case"v4":this.uniforms[i].value=new _t().fromArray(a.value);break;case"m3":this.uniforms[i].value=new $e().fromArray(a.value);break;case"m4":this.uniforms[i].value=new vt().fromArray(a.value);break;default:this.uniforms[i].value=a.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(const i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}}class Fv extends Dn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class zh extends Ss{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new at(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new at(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=El,this.normalScale=new se(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ov extends Ss{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=mg,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Bv extends Ss{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Hh extends zt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new at(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}const bo=new vt,Ed=new N,Ad=new N;class kv{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new se(512,512),this.mapType=Qt,this.map=null,this.mapPass=null,this.matrix=new vt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new dc,this._frameExtents=new se(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;Ed.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ed),Ad.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ad),t.updateMatrixWorld(),bo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bo,t.coordinateSystem,t.reversedDepth),t.coordinateSystem===cs||t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(bo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const js=new N,Ys=new _i,bn=new N;class Vh extends zt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=An,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(js,Ys,bn),bn.x===1&&bn.y===1&&bn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(js,Ys,bn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(js,Ys,bn),bn.x===1&&bn.y===1&&bn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(js,Ys,bn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const oi=new N,Td=new se,wd=new se;class on extends Vh{constructor(e=50,t=1,i=.1,a=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=a,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Al*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(rr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Al*2*Math.atan(Math.tan(rr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(oi.x,oi.y).multiplyScalar(-e/oi.z),oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(oi.x,oi.y).multiplyScalar(-e/oi.z)}getViewSize(e,t){return this.getViewBounds(e,Td,wd),t.subVectors(wd,Td)}setViewOffset(e,t,i,a,s,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(rr*.5*this.fov)/this.zoom,i=2*t,a=this.aspect*i,s=-.5*a;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;s+=r.offsetX*a/l,t-=r.offsetY*i/c,a*=r.width/l,i*=r.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+a,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class mc extends Vh{constructor(e=-1,t=1,i=1,a=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=a,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,a,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=a,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,a=(this.top+this.bottom)/2;let s=i-e,r=i+e,o=a+t,l=a-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,r=s+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class zv extends kv{constructor(){super(new mc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Cd extends Hh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(zt.DEFAULT_UP),this.updateMatrix(),this.target=new zt,this.shadow=new zv}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){const t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}class Hv extends Hh{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const oa=-90,la=1;class Vv extends zt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const a=new on(oa,la,e,t);a.layers=this.layers,this.add(a);const s=new on(oa,la,e,t);s.layers=this.layers,this.add(s);const r=new on(oa,la,e,t);r.layers=this.layers,this.add(r);const o=new on(oa,la,e,t);o.layers=this.layers,this.add(o);const l=new on(oa,la,e,t);l.layers=this.layers,this.add(l);const c=new on(oa,la,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,a,s,r,o,l]=t;for(const c of t)this.remove(c);if(e===An)i.up.set(0,1,0),i.lookAt(1,0,0),a.up.set(0,1,0),a.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===cs)i.up.set(0,-1,0),i.lookAt(-1,0,0),a.up.set(0,-1,0),a.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:a}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,r,o,l,c,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,a),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,a),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,2,a),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,a),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,a),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,a),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(h,u,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Gv extends on{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const Rd=new vt;class $v{constructor(e,t,i=0,a=1/0){this.ray=new cc(e,t),this.near=i,this.far=a,this.camera=null,this.layers=new oc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Je("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Rd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Rd),this}intersectObject(e,t=!0,i=[]){return Rl(e,this,i,t),i.sort(Pd),i}intersectObjects(e,t=!0,i=[]){for(let a=0,s=e.length;a<s;a++)Rl(e[a],this,i,t);return i.sort(Pd),i}}function Pd(n,e){return n.distance-e.distance}function Rl(n,e,t,i){let a=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(a=!1),a===!0&&i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Rl(s[r],e,t,!0)}}class qv{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,ke("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}class Ld{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=je(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(je(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const Ec=class Ec{constructor(e,t,i,a){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,a)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,a){const s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=a,this}};Ec.prototype.isMatrix2=!0;let Dd=Ec;class Wv extends yi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){ke("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}}function Id(n,e,t,i){const a=Xv(i);switch(t){case bh:return n*e;case xh:return n*e/a.components*a.byteLength;case tc:return n*e/a.components*a.byteLength;case Hi:return n*e*2/a.components*a.byteLength;case nc:return n*e*2/a.components*a.byteLength;case yh:return n*e*3/a.components*a.byteLength;case mn:return n*e*4/a.components*a.byteLength;case ic:return n*e*4/a.components*a.byteLength;case nr:case ir:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ar:case sr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Yo:case Ko:return Math.max(n,16)*Math.max(e,8)/4;case jo:case Zo:return Math.max(n,8)*Math.max(e,8)/2;case Jo:case Qo:case tl:case nl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case el:case pr:case il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case al:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case sl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case rl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ol:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case ll:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case cl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case dl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case ul:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case hl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case fl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case pl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case ml:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case gl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case vl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case _l:case bl:case yl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case xl:case Sl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case mr:case Ml:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Xv(n){switch(n){case Qt:case mh:return{byteLength:1,components:1};case os:case gh:case Xn:return{byteLength:2,components:1};case Ql:case ec:return{byteLength:2,components:4};case Ln:case Jl:case En:return{byteLength:4,components:1};case vh:case _h:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Kl}}));typeof window<"u"&&(window.__THREE__?ke("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Kl);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Gh(){let n=null,e=!1,t=null,i=null;function a(s,r){t(s,r),i=n.requestAnimationFrame(a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(a),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function jv(n){const e=new WeakMap;function t(o,l){const c=o.array,d=o.usage,h=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,d),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){const d=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,d);else{h.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<h.length;f++){const g=h[u],x=h[f];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++u,h[u]=x)}h.length=u+1;for(let f=0,g=h.length;f<g;f++){const x=h[f];n.bufferSubData(c,x.start*d.BYTES_PER_ELEMENT,d,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:a,remove:s,update:r}}var Yv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zv=`#ifdef USE_ALPHAHASH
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
#endif`,Kv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Jv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Qv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,e_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,t_=`#ifdef USE_AOMAP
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
#endif`,n_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,i_=`#ifdef USE_BATCHING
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
#endif`,a_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,s_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,r_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,o_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,l_=`#ifdef USE_IRIDESCENCE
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
#endif`,c_=`#ifdef USE_BUMPMAP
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
#endif`,d_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,u_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,h_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,f_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,p_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,m_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,g_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,v_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,__=`#define PI 3.141592653589793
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
} // validated`,b_=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,y_=`vec3 transformedNormal = objectNormal;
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
#endif`,x_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,S_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,M_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,E_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,A_="gl_FragColor = linearToOutputTexel( gl_FragColor );",T_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,w_=`#ifdef USE_ENVMAP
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
#endif`,C_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,R_=`#ifdef USE_ENVMAP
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
#endif`,P_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,L_=`#ifdef USE_ENVMAP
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
#endif`,D_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,I_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,N_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,U_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,F_=`#ifdef USE_GRADIENTMAP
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
}`,O_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,B_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,k_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,z_=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,H_=`#ifdef USE_ENVMAP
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
#endif`,V_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,G_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,q_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,W_=`PhysicalMaterial material;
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
#endif`,X_=`uniform sampler2D dfgLUT;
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
}`,j_=`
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
#endif`,Y_=`#if defined( RE_IndirectDiffuse )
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
#endif`,Z_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,K_=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,J_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Q_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,t0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,n0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,i0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,a0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,s0=`#if defined( USE_POINTS_UV )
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
#endif`,r0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,o0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,l0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,c0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,d0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,u0=`#ifdef USE_MORPHTARGETS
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
#endif`,h0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,p0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,m0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,g0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,v0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,_0=`#ifdef USE_NORMALMAP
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
#endif`,b0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,y0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,x0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,S0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,M0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,E0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,A0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,T0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,w0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,C0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,R0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,P0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,L0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,D0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,I0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,N0=`float getShadowMask() {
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
}`,U0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,F0=`#ifdef USE_SKINNING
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
#endif`,O0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,B0=`#ifdef USE_SKINNING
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
#endif`,k0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,z0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,H0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,V0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,G0=`#ifdef USE_TRANSMISSION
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
#endif`,$0=`#ifdef USE_TRANSMISSION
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
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,W0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,X0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,j0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Y0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Z0=`uniform sampler2D t2D;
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
}`,K0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,J0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Q0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tb=`#include <common>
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
}`,nb=`#if DEPTH_PACKING == 3200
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
}`,ib=`#define DISTANCE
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
}`,ab=`#define DISTANCE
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
}`,sb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,rb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ob=`uniform float scale;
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
}`,lb=`uniform vec3 diffuse;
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
}`,cb=`#include <common>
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
}`,db=`uniform vec3 diffuse;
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
}`,ub=`#define LAMBERT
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
}`,hb=`#define LAMBERT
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
}`,fb=`#define MATCAP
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
}`,pb=`#define MATCAP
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
}`,mb=`#define NORMAL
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
}`,gb=`#define NORMAL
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
}`,vb=`#define PHONG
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
}`,_b=`#define PHONG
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
}`,bb=`#define STANDARD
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
}`,yb=`#define STANDARD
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
}`,xb=`#define TOON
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
}`,Sb=`#define TOON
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
}`,Mb=`uniform float size;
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
}`,Eb=`uniform vec3 diffuse;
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
}`,Ab=`#include <common>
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
}`,Tb=`uniform vec3 color;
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
}`,wb=`uniform float rotation;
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
}`,Cb=`uniform vec3 diffuse;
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
}`,Xe={alphahash_fragment:Yv,alphahash_pars_fragment:Zv,alphamap_fragment:Kv,alphamap_pars_fragment:Jv,alphatest_fragment:Qv,alphatest_pars_fragment:e_,aomap_fragment:t_,aomap_pars_fragment:n_,batching_pars_vertex:i_,batching_vertex:a_,begin_vertex:s_,beginnormal_vertex:r_,bsdfs:o_,iridescence_fragment:l_,bumpmap_pars_fragment:c_,clipping_planes_fragment:d_,clipping_planes_pars_fragment:u_,clipping_planes_pars_vertex:h_,clipping_planes_vertex:f_,color_fragment:p_,color_pars_fragment:m_,color_pars_vertex:g_,color_vertex:v_,common:__,cube_uv_reflection_fragment:b_,defaultnormal_vertex:y_,displacementmap_pars_vertex:x_,displacementmap_vertex:S_,emissivemap_fragment:M_,emissivemap_pars_fragment:E_,colorspace_fragment:A_,colorspace_pars_fragment:T_,envmap_fragment:w_,envmap_common_pars_fragment:C_,envmap_pars_fragment:R_,envmap_pars_vertex:P_,envmap_physical_pars_fragment:H_,envmap_vertex:L_,fog_vertex:D_,fog_pars_vertex:I_,fog_fragment:N_,fog_pars_fragment:U_,gradientmap_pars_fragment:F_,lightmap_pars_fragment:O_,lights_lambert_fragment:B_,lights_lambert_pars_fragment:k_,lights_pars_begin:z_,lights_toon_fragment:V_,lights_toon_pars_fragment:G_,lights_phong_fragment:$_,lights_phong_pars_fragment:q_,lights_physical_fragment:W_,lights_physical_pars_fragment:X_,lights_fragment_begin:j_,lights_fragment_maps:Y_,lights_fragment_end:Z_,lightprobes_pars_fragment:K_,logdepthbuf_fragment:J_,logdepthbuf_pars_fragment:Q_,logdepthbuf_pars_vertex:e0,logdepthbuf_vertex:t0,map_fragment:n0,map_pars_fragment:i0,map_particle_fragment:a0,map_particle_pars_fragment:s0,metalnessmap_fragment:r0,metalnessmap_pars_fragment:o0,morphinstance_vertex:l0,morphcolor_vertex:c0,morphnormal_vertex:d0,morphtarget_pars_vertex:u0,morphtarget_vertex:h0,normal_fragment_begin:f0,normal_fragment_maps:p0,normal_pars_fragment:m0,normal_pars_vertex:g0,normal_vertex:v0,normalmap_pars_fragment:_0,clearcoat_normal_fragment_begin:b0,clearcoat_normal_fragment_maps:y0,clearcoat_pars_fragment:x0,iridescence_pars_fragment:S0,opaque_fragment:M0,packing:E0,premultiplied_alpha_fragment:A0,project_vertex:T0,dithering_fragment:w0,dithering_pars_fragment:C0,roughnessmap_fragment:R0,roughnessmap_pars_fragment:P0,shadowmap_pars_fragment:L0,shadowmap_pars_vertex:D0,shadowmap_vertex:I0,shadowmask_pars_fragment:N0,skinbase_vertex:U0,skinning_pars_vertex:F0,skinning_vertex:O0,skinnormal_vertex:B0,specularmap_fragment:k0,specularmap_pars_fragment:z0,tonemapping_fragment:H0,tonemapping_pars_fragment:V0,transmission_fragment:G0,transmission_pars_fragment:$0,uv_pars_fragment:q0,uv_pars_vertex:W0,uv_vertex:X0,worldpos_vertex:j0,background_vert:Y0,background_frag:Z0,backgroundCube_vert:K0,backgroundCube_frag:J0,cube_vert:Q0,cube_frag:eb,depth_vert:tb,depth_frag:nb,distance_vert:ib,distance_frag:ab,equirect_vert:sb,equirect_frag:rb,linedashed_vert:ob,linedashed_frag:lb,meshbasic_vert:cb,meshbasic_frag:db,meshlambert_vert:ub,meshlambert_frag:hb,meshmatcap_vert:fb,meshmatcap_frag:pb,meshnormal_vert:mb,meshnormal_frag:gb,meshphong_vert:vb,meshphong_frag:_b,meshphysical_vert:bb,meshphysical_frag:yb,meshtoon_vert:xb,meshtoon_frag:Sb,points_vert:Mb,points_frag:Eb,shadow_vert:Ab,shadow_frag:Tb,sprite_vert:wb,sprite_frag:Cb},_e={common:{diffuse:{value:new at(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $e}},envmap:{envMap:{value:null},envMapRotation:{value:new $e},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $e},normalScale:{value:new se(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new at(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new N},probesMax:{value:new N},probesResolution:{value:new N}},points:{diffuse:{value:new at(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0},uvTransform:{value:new $e}},sprite:{diffuse:{value:new at(16777215)},opacity:{value:1},center:{value:new se(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}}},Sn={basic:{uniforms:Ht([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:Ht([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new at(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:Ht([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new at(0)},specular:{value:new at(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:Ht([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new at(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:Ht([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new at(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:Ht([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:Ht([_e.points,_e.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:Ht([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:Ht([_e.common,_e.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:Ht([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:Ht([_e.sprite,_e.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new $e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $e}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:Ht([_e.common,_e.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:Ht([_e.lights,_e.fog,{color:{value:new at(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};Sn.physical={uniforms:Ht([Sn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $e},clearcoatNormalScale:{value:new se(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $e},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $e},sheen:{value:0},sheenColor:{value:new at(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $e},transmissionSamplerSize:{value:new se},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $e},attenuationDistance:{value:0},attenuationColor:{value:new at(0)},specularColor:{value:new at(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $e},anisotropyVector:{value:new se},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $e}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};const Zs={r:0,b:0,g:0},Rb=new vt,$h=new $e;$h.set(-1,0,0,0,1,0,0,0,1);function Pb(n,e,t,i,a,s){const r=new at(0);let o=a===!0?0:1,l,c,d=null,h=0,u=null;function f(w){let E=w.isScene===!0?w.background:null;if(E&&E.isTexture){const b=w.backgroundBlurriness>0;E=e.get(E,b)}return E}function g(w){let E=!1;const b=f(w);b===null?m(r,o):b&&b.isColor&&(m(b,1),E=!0);const M=n.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,s):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(w,E){const b=f(E);b&&(b.isCubeTexture||b.mapping===Pr)?(c===void 0&&(c=new gt(new Ms(1,1,1),new Dn({name:"BackgroundCubeMaterial",uniforms:Ia(Sn.backgroundCube.uniforms),vertexShader:Sn.backgroundCube.vertexShader,fragmentShader:Sn.backgroundCube.fragmentShader,side:qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,A,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Rb.makeRotationFromEuler(E.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply($h),c.material.toneMapped=Qe.getTransfer(b.colorSpace)!==rt,(d!==b||h!==b.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,d=b,h=b.version,u=n.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new gt(new Lr(2,2),new Dn({name:"BackgroundMaterial",uniforms:Ia(Sn.background.uniforms),vertexShader:Sn.background.vertexShader,fragmentShader:Sn.background.fragmentShader,side:vi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=Qe.getTransfer(b.colorSpace)!==rt,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(d!==b||h!==b.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,d=b,h=b.version,u=n.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function m(w,E){w.getRGB(Zs,kh(n)),t.buffers.color.setClear(Zs.r,Zs.g,Zs.b,E,s)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return r},setClearColor:function(w,E=1){r.set(w),o=E,m(r,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,m(r,o)},render:g,addToRenderList:x,dispose:p}}function Lb(n,e){const t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},a=u(null);let s=a,r=!1;function o(C,D,O,$,U){let W=!1;const z=h(C,$,O,D);s!==z&&(s=z,c(s.object)),W=f(C,$,O,U),W&&g(C,$,O,U),U!==null&&e.update(U,n.ELEMENT_ARRAY_BUFFER),(W||r)&&(r=!1,b(C,D,O,$),U!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return n.createVertexArray()}function c(C){return n.bindVertexArray(C)}function d(C){return n.deleteVertexArray(C)}function h(C,D,O,$){const U=$.wireframe===!0;let W=i[D.id];W===void 0&&(W={},i[D.id]=W);const z=C.isInstancedMesh===!0?C.id:0;let Y=W[z];Y===void 0&&(Y={},W[z]=Y);let Q=Y[O.id];Q===void 0&&(Q={},Y[O.id]=Q);let ce=Q[U];return ce===void 0&&(ce=u(l()),Q[U]=ce),ce}function u(C){const D=[],O=[],$=[];for(let U=0;U<t;U++)D[U]=0,O[U]=0,$[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:O,attributeDivisors:$,object:C,attributes:{},index:null}}function f(C,D,O,$){const U=s.attributes,W=D.attributes;let z=0;const Y=O.getAttributes();for(const Q in Y)if(Y[Q].location>=0){const le=U[Q];let Me=W[Q];if(Me===void 0&&(Q==="instanceMatrix"&&C.instanceMatrix&&(Me=C.instanceMatrix),Q==="instanceColor"&&C.instanceColor&&(Me=C.instanceColor)),le===void 0||le.attribute!==Me||Me&&le.data!==Me.data)return!0;z++}return s.attributesNum!==z||s.index!==$}function g(C,D,O,$){const U={},W=D.attributes;let z=0;const Y=O.getAttributes();for(const Q in Y)if(Y[Q].location>=0){let le=W[Q];le===void 0&&(Q==="instanceMatrix"&&C.instanceMatrix&&(le=C.instanceMatrix),Q==="instanceColor"&&C.instanceColor&&(le=C.instanceColor));const Me={};Me.attribute=le,le&&le.data&&(Me.data=le.data),U[Q]=Me,z++}s.attributes=U,s.attributesNum=z,s.index=$}function x(){const C=s.newAttributes;for(let D=0,O=C.length;D<O;D++)C[D]=0}function m(C){p(C,0)}function p(C,D){const O=s.newAttributes,$=s.enabledAttributes,U=s.attributeDivisors;O[C]=1,$[C]===0&&(n.enableVertexAttribArray(C),$[C]=1),U[C]!==D&&(n.vertexAttribDivisor(C,D),U[C]=D)}function w(){const C=s.newAttributes,D=s.enabledAttributes;for(let O=0,$=D.length;O<$;O++)D[O]!==C[O]&&(n.disableVertexAttribArray(O),D[O]=0)}function E(C,D,O,$,U,W,z){z===!0?n.vertexAttribIPointer(C,D,O,U,W):n.vertexAttribPointer(C,D,O,$,U,W)}function b(C,D,O,$){x();const U=$.attributes,W=O.getAttributes(),z=D.defaultAttributeValues;for(const Y in W){const Q=W[Y];if(Q.location>=0){let ce=U[Y];if(ce===void 0&&(Y==="instanceMatrix"&&C.instanceMatrix&&(ce=C.instanceMatrix),Y==="instanceColor"&&C.instanceColor&&(ce=C.instanceColor)),ce!==void 0){const le=ce.normalized,Me=ce.itemSize,Ye=e.get(ce);if(Ye===void 0)continue;const ut=Ye.buffer,et=Ye.type,K=Ye.bytesPerElement,ue=et===n.INT||et===n.UNSIGNED_INT||ce.gpuType===Jl;if(ce.isInterleavedBufferAttribute){const ae=ce.data,De=ae.stride,ze=ce.offset;if(ae.isInstancedInterleavedBuffer){for(let Fe=0;Fe<Q.locationSize;Fe++)p(Q.location+Fe,ae.meshPerAttribute);C.isInstancedMesh!==!0&&$._maxInstanceCount===void 0&&($._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let Fe=0;Fe<Q.locationSize;Fe++)m(Q.location+Fe);n.bindBuffer(n.ARRAY_BUFFER,ut);for(let Fe=0;Fe<Q.locationSize;Fe++)E(Q.location+Fe,Me/Q.locationSize,et,le,De*K,(ze+Me/Q.locationSize*Fe)*K,ue)}else{if(ce.isInstancedBufferAttribute){for(let ae=0;ae<Q.locationSize;ae++)p(Q.location+ae,ce.meshPerAttribute);C.isInstancedMesh!==!0&&$._maxInstanceCount===void 0&&($._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let ae=0;ae<Q.locationSize;ae++)m(Q.location+ae);n.bindBuffer(n.ARRAY_BUFFER,ut);for(let ae=0;ae<Q.locationSize;ae++)E(Q.location+ae,Me/Q.locationSize,et,le,Me*K,Me/Q.locationSize*ae*K,ue)}}else if(z!==void 0){const le=z[Y];if(le!==void 0)switch(le.length){case 2:n.vertexAttrib2fv(Q.location,le);break;case 3:n.vertexAttrib3fv(Q.location,le);break;case 4:n.vertexAttrib4fv(Q.location,le);break;default:n.vertexAttrib1fv(Q.location,le)}}}}w()}function M(){S();for(const C in i){const D=i[C];for(const O in D){const $=D[O];for(const U in $){const W=$[U];for(const z in W)d(W[z].object),delete W[z];delete $[U]}}delete i[C]}}function A(C){if(i[C.id]===void 0)return;const D=i[C.id];for(const O in D){const $=D[O];for(const U in $){const W=$[U];for(const z in W)d(W[z].object),delete W[z];delete $[U]}}delete i[C.id]}function P(C){for(const D in i){const O=i[D];for(const $ in O){const U=O[$];if(U[C.id]===void 0)continue;const W=U[C.id];for(const z in W)d(W[z].object),delete W[z];delete U[C.id]}}}function _(C){for(const D in i){const O=i[D],$=C.isInstancedMesh===!0?C.id:0,U=O[$];if(U!==void 0){for(const W in U){const z=U[W];for(const Y in z)d(z[Y].object),delete z[Y];delete U[W]}delete O[$],Object.keys(O).length===0&&delete i[D]}}}function S(){R(),r=!0,s!==a&&(s=a,c(s.object))}function R(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:S,resetDefaultState:R,dispose:M,releaseStatesOfGeometry:A,releaseStatesOfObject:_,releaseStatesOfProgram:P,initAttributes:x,enableAttribute:m,disableUnusedAttributes:w}}function Db(n,e,t){let i;function a(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function r(l,c,d){d!==0&&(n.drawArraysInstanced(i,l,c,d),t.update(c,i,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,d);let u=0;for(let f=0;f<d;f++)u+=c[f];t.update(u,i,1)}this.setMode=a,this.render=s,this.renderInstances=r,this.renderMultiDraw=o}function Ib(n,e,t,i){let a;function s(){if(a!==void 0)return a;if(e.has("EXT_texture_filter_anisotropic")===!0){const P=e.get("EXT_texture_filter_anisotropic");a=n.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function r(P){return!(P!==mn&&i.convert(P)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){const _=P===Xn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==Qt&&i.convert(P)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==En&&!_)}function l(P){if(P==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=l(c);d!==c&&(ke("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const h=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&u===!1&&ke("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");const f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),w=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),M=n.getParameter(n.MAX_SAMPLES),A=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:w,maxVaryings:E,maxFragmentUniforms:b,maxSamples:M,samples:A}}function Nb(n){const e=this;let t=null,i=0,a=!1,s=!1;const r=new di,o=new $e,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||i!==0||a;return a=u,i=h.length,f},this.beginShadows=function(){s=!0,d(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,f){const g=h.clippingPlanes,x=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!a||g===null||g.length===0||s&&!m)s?d(null):c();else{const w=s?0:i,E=w*4;let b=p.clippingState||null;l.value=b,b=d(g,u,E,f);for(let M=0;M!==E;++M)b[M]=t[M];p.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,u,f,g){const x=h!==null?h.length:0;let m=null;if(x!==0){if(m=l.value,g!==!0||m===null){const p=f+x*4,w=u.matrixWorldInverse;o.getNormalMatrix(w),(m===null||m.length<p)&&(m=new Float32Array(p));for(let E=0,b=f;E!==x;++E,b+=4)r.copy(h[E]).applyMatrix4(w,o),r.normal.toArray(m,b),m[b+3]=r.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}const hi=4,Nd=[.125,.215,.35,.446,.526,.582],Ci=20,Ub=256,ja=new mc,Ud=new at;let yo=null,xo=0,So=0,Mo=!1;const Fb=new N;class Fd{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,a=100,s={}){const{size:r=256,position:o=Fb}=s;yo=this._renderer.getRenderTarget(),xo=this._renderer.getActiveCubeFace(),So=this._renderer.getActiveMipmapLevel(),Mo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,a,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=kd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Bd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(yo,xo,So),this._renderer.xr.enabled=Mo,e.scissorTest=!1,ca(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===zi||e.mapping===Pa?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),yo=this._renderer.getRenderTarget(),xo=this._renderer.getActiveCubeFace(),So=this._renderer.getActiveMipmapLevel(),Mo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:kt,minFilter:kt,generateMipmaps:!1,type:Xn,format:mn,colorSpace:gr,depthBuffer:!1},a=Od(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Od(e,t,i);const{_lodMax:s}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Ob(s)),this._blurMaterial=kb(s,e,t),this._ggxMaterial=Bb(s,e,t)}return a}_compileMaterial(e){const t=new gt(new Xt,e);this._renderer.compile(t,ja)}_sceneToCubeUV(e,t,i,a,s){const l=new on(90,1,t,i),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Ud),h.toneMapping=Tn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(a),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new gt(new Ms,new wh({name:"PMREM.Background",side:qt,depthWrite:!1,depthTest:!1})));const x=this._backgroundBox,m=x.material;let p=!1;const w=e.background;w?w.isColor&&(m.color.copy(w),e.background=null,p=!0):(m.color.copy(Ud),p=!0);for(let E=0;E<6;E++){const b=E%3;b===0?(l.up.set(0,c[E],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+d[E],s.y,s.z)):b===1?(l.up.set(0,0,c[E]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+d[E],s.z)):(l.up.set(0,c[E],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+d[E]));const M=this._cubeSize;ca(a,b*M,E>2?M:0,M,M),h.setRenderTarget(a),p&&h.render(x,l),h.render(e,l)}h.toneMapping=f,h.autoClear=u,e.background=w}_textureToCubeUV(e,t){const i=this._renderer,a=e.mapping===zi||e.mapping===Pa;a?(this._cubemapMaterial===null&&(this._cubemapMaterial=kd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Bd());const s=a?this._cubemapMaterial:this._equirectMaterial,r=this._lodMeshes[0];r.material=s;const o=s.uniforms;o.envMap.value=e;const l=this._cubeSize;ca(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(r,ja)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const a=this._lodMeshes.length;for(let s=1;s<a;s++)this._applyGGXFilter(e,s-1,s);t.autoClear=i}_applyGGXFilter(e,t,i){const a=this._renderer,s=this._pingPongRenderTarget,r=this._ggxMaterial,o=this._lodMeshes[i];o.material=r;const l=r.uniforms,c=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(c*c-d*d),u=0+c*1.25,f=h*u,{_lodMax:g}=this,x=this._sizeLods[i],m=3*x*(i>g-hi?i-g+hi:0),p=4*(this._cubeSize-x);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=g-t,ca(s,m,p,3*x,2*x),a.setRenderTarget(s),a.render(o,ja),l.envMap.value=s.texture,l.roughness.value=0,l.mipInt.value=g-i,ca(e,m,p,3*x,2*x),a.setRenderTarget(e),a.render(o,ja)}_blur(e,t,i,a,s){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,i,a,"latitudinal",s),this._halfBlur(r,e,i,i,a,"longitudinal",s)}_halfBlur(e,t,i,a,s,r,o){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&Je("blur direction must be either latitudinal or longitudinal!");const d=3,h=this._lodMeshes[a];h.material=c;const u=c.uniforms,f=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Ci-1),x=s/g,m=isFinite(s)?1+Math.floor(d*x):Ci;m>Ci&&ke(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ci}`);const p=[];let w=0;for(let P=0;P<Ci;++P){const _=P/x,S=Math.exp(-_*_/2);p.push(S),P===0?w+=S:P<m&&(w+=2*S)}for(let P=0;P<p.length;P++)p[P]=p[P]/w;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=r==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:E}=this;u.dTheta.value=g,u.mipInt.value=E-i;const b=this._sizeLods[a],M=3*b*(a>E-hi?a-E+hi:0),A=4*(this._cubeSize-b);ca(t,M,A,3*b,2*b),l.setRenderTarget(t),l.render(h,ja)}}function Ob(n){const e=[],t=[],i=[];let a=n;const s=n-hi+1+Nd.length;for(let r=0;r<s;r++){const o=Math.pow(2,a);e.push(o);let l=1/o;r>n-hi?l=Nd[r-n+hi-1]:r===0&&(l=0),t.push(l);const c=1/(o-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,g=6,x=3,m=2,p=1,w=new Float32Array(x*g*f),E=new Float32Array(m*g*f),b=new Float32Array(p*g*f);for(let A=0;A<f;A++){const P=A%3*2/3-1,_=A>2?0:-1,S=[P,_,0,P+2/3,_,0,P+2/3,_+1,0,P,_,0,P+2/3,_+1,0,P,_+1,0];w.set(S,x*g*A),E.set(u,m*g*A);const R=[A,A,A,A,A,A];b.set(R,p*g*A)}const M=new Xt;M.setAttribute("position",new Cn(w,x)),M.setAttribute("uv",new Cn(E,m)),M.setAttribute("faceIndex",new Cn(b,p)),i.push(new gt(M,null)),a>hi&&a--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Od(n,e,t){const i=new wn(n,e,t);return i.texture.mapping=Pr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ca(n,e,t,i,a){n.viewport.set(e,t,i,a),n.scissor.set(e,t,i,a)}function Bb(n,e,t){return new Dn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Ub,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Dr(),fragmentShader:`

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
		`,blending:$n,depthTest:!1,depthWrite:!1})}function kb(n,e,t){const i=new Float32Array(Ci),a=new N(0,1,0);return new Dn({name:"SphericalGaussianBlur",defines:{n:Ci,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:a}},vertexShader:Dr(),fragmentShader:`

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
		`,blending:$n,depthTest:!1,depthWrite:!1})}function Bd(){return new Dn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Dr(),fragmentShader:`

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
		`,blending:$n,depthTest:!1,depthWrite:!1})}function kd(){return new Dn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Dr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:$n,depthTest:!1,depthWrite:!1})}function Dr(){return`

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
	`}class qh extends wn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},a=[i,i,i,i,i,i];this.texture=new Ch(a),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},a=new Ms(5,5,5),s=new Dn({name:"CubemapFromEquirect",uniforms:Ia(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:qt,blending:$n});s.uniforms.tEquirect.value=t;const r=new gt(a,s),o=t.minFilter;return t.minFilter===Di&&(t.minFilter=kt),new Vv(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,i=!0,a=!0){const s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,i,a);e.setRenderTarget(s)}}function zb(n){let e=new WeakMap,t=new WeakMap,i=null;function a(u,f=!1){return u==null?null:f?r(u):s(u)}function s(u){if(u&&u.isTexture){const f=u.mapping;if(f===Gr||f===$r)if(e.has(u)){const g=e.get(u).texture;return o(g,u.mapping)}else{const g=u.image;if(g&&g.height>0){const x=new qh(g.height);return x.fromEquirectangularTexture(n,u),e.set(u,x),u.addEventListener("dispose",c),o(x.texture,u.mapping)}else return null}}return u}function r(u){if(u&&u.isTexture){const f=u.mapping,g=f===Gr||f===$r,x=f===zi||f===Pa;if(g||x){let m=t.get(u);const p=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==p)return i===null&&(i=new Fd(n)),m=g?i.fromEquirectangular(u,m):i.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{const w=u.image;return g&&w&&w.height>0||x&&w&&l(w)?(i===null&&(i=new Fd(n)),m=g?i.fromEquirectangular(u):i.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",d),m.texture):null}}}return u}function o(u,f){return f===Gr?u.mapping=zi:f===$r&&(u.mapping=Pa),u}function l(u){let f=0;const g=6;for(let x=0;x<g;x++)u[x]!==void 0&&f++;return f===g}function c(u){const f=u.target;f.removeEventListener("dispose",c);const g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function d(u){const f=u.target;f.removeEventListener("dispose",d);const g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function h(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:a,dispose:h}}function Hb(n){const e={};function t(i){if(e[i]!==void 0)return e[i];const a=n.getExtension(i);return e[i]=a,a}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const a=t(i);return a===null&&Ea("WebGLRenderer: "+i+" extension not supported."),a}}}function Vb(n,e,t,i){const a={},s=new WeakMap;function r(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",r),delete a[u.id];const f=s.get(u);f&&(e.remove(f),s.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(h,u){return a[u.id]===!0||(u.addEventListener("dispose",r),a[u.id]=!0,t.memory.geometries++),u}function l(h){const u=h.attributes;for(const f in u)e.update(u[f],n.ARRAY_BUFFER)}function c(h){const u=[],f=h.index,g=h.attributes.position;let x=0;if(g===void 0)return;if(f!==null){const w=f.array;x=f.version;for(let E=0,b=w.length;E<b;E+=3){const M=w[E+0],A=w[E+1],P=w[E+2];u.push(M,A,A,P,P,M)}}else{const w=g.array;x=g.version;for(let E=0,b=w.length/3-1;E<b;E+=3){const M=E+0,A=E+1,P=E+2;u.push(M,A,A,P,P,M)}}const m=new(g.count>=65535?Th:Ah)(u,1);m.version=x;const p=s.get(h);p&&e.remove(p),s.set(h,m)}function d(h){const u=s.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&c(h)}else c(h);return s.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function Gb(n,e,t){let i;function a(h){i=h}let s,r;function o(h){s=h.type,r=h.bytesPerElement}function l(h,u){n.drawElements(i,u,s,h*r),t.update(u,i,1)}function c(h,u,f){f!==0&&(n.drawElementsInstanced(i,u,s,h*r,f),t.update(u,i,f))}function d(h,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,s,h,0,f);let x=0;for(let m=0;m<f;m++)x+=u[m];t.update(x,i,1)}this.setMode=a,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d}function $b(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,o){switch(t.calls++,r){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:Je("WebGLInfo: Unknown draw mode:",r);break}}function a(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:a,update:i}}function qb(n,e,t){const i=new WeakMap,a=new _t;function s(r,o,l){const c=r.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0;let u=i.get(o);if(u===void 0||u.count!==h){let R=function(){_.dispose(),i.delete(o),o.removeEventListener("dispose",R)};var f=R;u!==void 0&&u.texture.dispose();const g=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],w=o.morphAttributes.normal||[],E=o.morphAttributes.color||[];let b=0;g===!0&&(b=1),x===!0&&(b=2),m===!0&&(b=3);let M=o.attributes.position.count*b,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);const P=new Float32Array(M*A*4*h),_=new Mh(P,M,A,h);_.type=En,_.needsUpdate=!0;const S=b*4;for(let C=0;C<h;C++){const D=p[C],O=w[C],$=E[C],U=M*A*4*C;for(let W=0;W<D.count;W++){const z=W*S;g===!0&&(a.fromBufferAttribute(D,W),P[U+z+0]=a.x,P[U+z+1]=a.y,P[U+z+2]=a.z,P[U+z+3]=0),x===!0&&(a.fromBufferAttribute(O,W),P[U+z+4]=a.x,P[U+z+5]=a.y,P[U+z+6]=a.z,P[U+z+7]=0),m===!0&&(a.fromBufferAttribute($,W),P[U+z+8]=a.x,P[U+z+9]=a.y,P[U+z+10]=a.z,P[U+z+11]=$.itemSize===4?a.w:1)}}u={count:h,texture:_,size:new se(M,A)},i.set(o,u),o.addEventListener("dispose",R)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",r.morphTexture,t);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const x=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function Wb(n,e,t,i,a){let s=new WeakMap;function r(c){const d=a.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==d&&(e.update(u),s.set(u,d)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==d&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,d))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==d&&(f.update(),s.set(f,d))}return u}function o(){s=new WeakMap}function l(c){const d=c.target;d.removeEventListener("dispose",l),i.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:r,dispose:o}}const Xb={[oh]:"LINEAR_TONE_MAPPING",[lh]:"REINHARD_TONE_MAPPING",[ch]:"CINEON_TONE_MAPPING",[dh]:"ACES_FILMIC_TONE_MAPPING",[hh]:"AGX_TONE_MAPPING",[fh]:"NEUTRAL_TONE_MAPPING",[uh]:"CUSTOM_TONE_MAPPING"};function jb(n,e,t,i,a,s){const r=new wn(e,t,{type:n,depthBuffer:a,stencilBuffer:s,samples:i?4:0,depthTexture:a?new La(e,t):void 0}),o=new wn(e,t,{type:Xn,depthBuffer:!1,stencilBuffer:!1}),l=new Xt;l.setAttribute("position",new yt([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new yt([0,2,0,0,2,0],2));const c=new Fv({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new gt(l,c),h=new mc(-1,1,1,-1,0,1);let u=null,f=null,g=!1,x,m=null,p=[],w=!1;this.setSize=function(E,b){r.setSize(E,b),o.setSize(E,b);for(let M=0;M<p.length;M++){const A=p[M];A.setSize&&A.setSize(E,b)}},this.setEffects=function(E){p=E,w=p.length>0&&p[0].isRenderPass===!0;const b=r.width,M=r.height;for(let A=0;A<p.length;A++){const P=p[A];P.setSize&&P.setSize(b,M)}},this.begin=function(E,b){if(g||E.toneMapping===Tn&&p.length===0)return!1;if(m=b,b!==null){const M=b.width,A=b.height;(r.width!==M||r.height!==A)&&this.setSize(M,A)}return w===!1&&E.setRenderTarget(r),x=E.toneMapping,E.toneMapping=Tn,!0},this.hasRenderPass=function(){return w},this.end=function(E,b){E.toneMapping=x,g=!0;let M=r,A=o;for(let P=0;P<p.length;P++){const _=p[P];if(_.enabled!==!1&&(_.render(E,A,M,b),_.needsSwap!==!1)){const S=M;M=A,A=S}}if(u!==E.outputColorSpace||f!==E.toneMapping){u=E.outputColorSpace,f=E.toneMapping,c.defines={},Qe.getTransfer(u)===rt&&(c.defines.SRGB_TRANSFER="");const P=Xb[f];P&&(c.defines[P]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=M.texture,E.setRenderTarget(m),E.render(d,h),m=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){r.depthTexture&&r.depthTexture.dispose(),r.dispose(),o.dispose(),l.dispose(),c.dispose()}}const Wh=new Vt,Pl=new La(1,1),Xh=new Mh,jh=new Ng,Yh=new Ch,zd=[],Hd=[],Vd=new Float32Array(16),Gd=new Float32Array(9),$d=new Float32Array(4);function ka(n,e,t){const i=n[0];if(i<=0||i>0)return n;const a=e*t;let s=zd[a];if(s===void 0&&(s=new Float32Array(a),zd[a]=s),e!==0){i.toArray(s,0);for(let r=1,o=0;r!==e;++r)o+=t,n[r].toArray(s,o)}return s}function Rt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Pt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ir(n,e){let t=Hd[e];t===void 0&&(t=new Int32Array(e),Hd[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Yb(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Zb(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2fv(this.addr,e),Pt(t,e)}}function Kb(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Rt(t,e))return;n.uniform3fv(this.addr,e),Pt(t,e)}}function Jb(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4fv(this.addr,e),Pt(t,e)}}function Qb(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Pt(t,e)}else{if(Rt(t,i))return;$d.set(i),n.uniformMatrix2fv(this.addr,!1,$d),Pt(t,i)}}function ey(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Pt(t,e)}else{if(Rt(t,i))return;Gd.set(i),n.uniformMatrix3fv(this.addr,!1,Gd),Pt(t,i)}}function ty(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Rt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Pt(t,e)}else{if(Rt(t,i))return;Vd.set(i),n.uniformMatrix4fv(this.addr,!1,Vd),Pt(t,i)}}function ny(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function iy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2iv(this.addr,e),Pt(t,e)}}function ay(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3iv(this.addr,e),Pt(t,e)}}function sy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4iv(this.addr,e),Pt(t,e)}}function ry(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function oy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Rt(t,e))return;n.uniform2uiv(this.addr,e),Pt(t,e)}}function ly(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Rt(t,e))return;n.uniform3uiv(this.addr,e),Pt(t,e)}}function cy(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Rt(t,e))return;n.uniform4uiv(this.addr,e),Pt(t,e)}}function dy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a);let s;this.type===n.SAMPLER_2D_SHADOW?(Pl.compareFunction=t.isReversedDepthBuffer()?sc:ac,s=Pl):s=Wh,t.setTexture2D(e||s,a)}function uy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture3D(e||jh,a)}function hy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTextureCube(e||Yh,a)}function fy(n,e,t){const i=this.cache,a=t.allocateTextureUnit();i[0]!==a&&(n.uniform1i(this.addr,a),i[0]=a),t.setTexture2DArray(e||Xh,a)}function py(n){switch(n){case 5126:return Yb;case 35664:return Zb;case 35665:return Kb;case 35666:return Jb;case 35674:return Qb;case 35675:return ey;case 35676:return ty;case 5124:case 35670:return ny;case 35667:case 35671:return iy;case 35668:case 35672:return ay;case 35669:case 35673:return sy;case 5125:return ry;case 36294:return oy;case 36295:return ly;case 36296:return cy;case 35678:case 36198:case 36298:case 36306:case 35682:return dy;case 35679:case 36299:case 36307:return uy;case 35680:case 36300:case 36308:case 36293:return hy;case 36289:case 36303:case 36311:case 36292:return fy}}function my(n,e){n.uniform1fv(this.addr,e)}function gy(n,e){const t=ka(e,this.size,2);n.uniform2fv(this.addr,t)}function vy(n,e){const t=ka(e,this.size,3);n.uniform3fv(this.addr,t)}function _y(n,e){const t=ka(e,this.size,4);n.uniform4fv(this.addr,t)}function by(n,e){const t=ka(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function yy(n,e){const t=ka(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function xy(n,e){const t=ka(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Sy(n,e){n.uniform1iv(this.addr,e)}function My(n,e){n.uniform2iv(this.addr,e)}function Ey(n,e){n.uniform3iv(this.addr,e)}function Ay(n,e){n.uniform4iv(this.addr,e)}function Ty(n,e){n.uniform1uiv(this.addr,e)}function wy(n,e){n.uniform2uiv(this.addr,e)}function Cy(n,e){n.uniform3uiv(this.addr,e)}function Ry(n,e){n.uniform4uiv(this.addr,e)}function Py(n,e,t){const i=this.cache,a=e.length,s=Ir(t,a);Rt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));let r;this.type===n.SAMPLER_2D_SHADOW?r=Pl:r=Wh;for(let o=0;o!==a;++o)t.setTexture2D(e[o]||r,s[o])}function Ly(n,e,t){const i=this.cache,a=e.length,s=Ir(t,a);Rt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));for(let r=0;r!==a;++r)t.setTexture3D(e[r]||jh,s[r])}function Dy(n,e,t){const i=this.cache,a=e.length,s=Ir(t,a);Rt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));for(let r=0;r!==a;++r)t.setTextureCube(e[r]||Yh,s[r])}function Iy(n,e,t){const i=this.cache,a=e.length,s=Ir(t,a);Rt(i,s)||(n.uniform1iv(this.addr,s),Pt(i,s));for(let r=0;r!==a;++r)t.setTexture2DArray(e[r]||Xh,s[r])}function Ny(n){switch(n){case 5126:return my;case 35664:return gy;case 35665:return vy;case 35666:return _y;case 35674:return by;case 35675:return yy;case 35676:return xy;case 5124:case 35670:return Sy;case 35667:case 35671:return My;case 35668:case 35672:return Ey;case 35669:case 35673:return Ay;case 5125:return Ty;case 36294:return wy;case 36295:return Cy;case 36296:return Ry;case 35678:case 36198:case 36298:case 36306:case 35682:return Py;case 35679:case 36299:case 36307:return Ly;case 35680:case 36300:case 36308:case 36293:return Dy;case 36289:case 36303:case 36311:case 36292:return Iy}}class Uy{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=py(t.type)}}class Fy{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ny(t.type)}}class Oy{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const a=this.seq;for(let s=0,r=a.length;s!==r;++s){const o=a[s];o.setValue(e,t[o.id],i)}}}const Eo=/(\w+)(\])?(\[|\.)?/g;function qd(n,e){n.seq.push(e),n.map[e.id]=e}function By(n,e,t){const i=n.name,a=i.length;for(Eo.lastIndex=0;;){const s=Eo.exec(i),r=Eo.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===a){qd(t,c===void 0?new Uy(o,n,e):new Fy(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new Oy(o),qd(t,h)),t=h}}}class or{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const o=e.getActiveUniform(t,r),l=e.getUniformLocation(t,o.name);By(o,l,this)}const a=[],s=[];for(const r of this.seq)r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW?a.push(r):s.push(r);a.length>0&&(this.seq=a.concat(s))}setValue(e,t,i,a){const s=this.map[t];s!==void 0&&s.setValue(e,i,a)}setOptional(e,t,i){const a=t[i];a!==void 0&&this.setValue(e,i,a)}static upload(e,t,i,a){for(let s=0,r=t.length;s!==r;++s){const o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,a)}}static seqWithValue(e,t){const i=[];for(let a=0,s=e.length;a!==s;++a){const r=e[a];r.id in t&&i.push(r)}return i}}function Wd(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const ky=37297;let zy=0;function Hy(n,e){const t=n.split(`
`),i=[],a=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let r=a;r<s;r++){const o=r+1;i.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return i.join(`
`)}const Xd=new $e;function Vy(n){Qe._getMatrix(Xd,Qe.workingColorSpace,n);const e=`mat3( ${Xd.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(n)){case vr:return[e,"LinearTransferOETF"];case rt:return[e,"sRGBTransferOETF"];default:return ke("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function jd(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Hy(n.getShaderSource(e),o)}else return s}function Gy(n,e){const t=Vy(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}const $y={[oh]:"Linear",[lh]:"Reinhard",[ch]:"Cineon",[dh]:"ACESFilmic",[hh]:"AgX",[fh]:"Neutral",[uh]:"Custom"};function qy(n,e){const t=$y[e];return t===void 0?(ke("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ks=new N;function Wy(){Qe.getLuminanceCoefficients(Ks);const n=Ks.x.toFixed(4),e=Ks.y.toFixed(4),t=Ks.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Qa).join(`
`)}function jy(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Yy(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){const s=n.getActiveAttrib(e,a),r=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[r]={type:s.type,location:n.getAttribLocation(e,r),locationSize:o}}return t}function Qa(n){return n!==""}function Yd(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Zd(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Zy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ll(n){return n.replace(Zy,Jy)}const Ky=new Map;function Jy(n,e){let t=Xe[e];if(t===void 0){const i=Ky.get(e);if(i!==void 0)t=Xe[i],ke('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return Ll(t)}const Qy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Kd(n){return n.replace(Qy,ex)}function ex(n,e,t,i){let a="";for(let s=parseInt(e);s<parseInt(t);s++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return a}function Jd(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}const tx={[tr]:"SHADOWMAP_TYPE_PCF",[Ka]:"SHADOWMAP_TYPE_VSM"};function nx(n){return tx[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const ix={[zi]:"ENVMAP_TYPE_CUBE",[Pa]:"ENVMAP_TYPE_CUBE",[Pr]:"ENVMAP_TYPE_CUBE_UV"};function ax(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":ix[n.envMapMode]||"ENVMAP_TYPE_CUBE"}const sx={[Pa]:"ENVMAP_MODE_REFRACTION"};function rx(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":sx[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}const ox={[rh]:"ENVMAP_BLENDING_MULTIPLY",[hg]:"ENVMAP_BLENDING_MIX",[fg]:"ENVMAP_BLENDING_ADD"};function lx(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":ox[n.combine]||"ENVMAP_BLENDING_NONE"}function cx(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function dx(n,e,t,i){const a=n.getContext(),s=t.defines;let r=t.vertexShader,o=t.fragmentShader;const l=nx(t),c=ax(t),d=rx(t),h=lx(t),u=cx(t),f=Xy(t),g=jy(s),x=a.createProgram();let m,p,w=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Qa).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Qa).join(`
`),p.length>0&&(p+=`
`)):(m=[Jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Qa).join(`
`),p=[Jd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Tn?"#define TONE_MAPPING":"",t.toneMapping!==Tn?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Tn?qy("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,Gy("linearToOutputTexel",t.outputColorSpace),Wy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Qa).join(`
`)),r=Ll(r),r=Yd(r,t),r=Zd(r,t),o=Ll(o),o=Yd(o,t),o=Zd(o,t),r=Kd(r),o=Kd(o),t.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Qc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Qc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const E=w+m+r,b=w+p+o,M=Wd(a,a.VERTEX_SHADER,E),A=Wd(a,a.FRAGMENT_SHADER,b);a.attachShader(x,M),a.attachShader(x,A),t.index0AttributeName!==void 0?a.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&a.bindAttribLocation(x,0,"position"),a.linkProgram(x);function P(C){if(n.debug.checkShaderErrors){const D=a.getProgramInfoLog(x)||"",O=a.getShaderInfoLog(M)||"",$=a.getShaderInfoLog(A)||"",U=D.trim(),W=O.trim(),z=$.trim();let Y=!0,Q=!0;if(a.getProgramParameter(x,a.LINK_STATUS)===!1)if(Y=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(a,x,M,A);else{const ce=jd(a,M,"vertex"),le=jd(a,A,"fragment");Je("WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(x,a.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+U+`
`+ce+`
`+le)}else U!==""?ke("WebGLProgram: Program Info Log:",U):(W===""||z==="")&&(Q=!1);Q&&(C.diagnostics={runnable:Y,programLog:U,vertexShader:{log:W,prefix:m},fragmentShader:{log:z,prefix:p}})}a.deleteShader(M),a.deleteShader(A),_=new or(a,x),S=Yy(a,x)}let _;this.getUniforms=function(){return _===void 0&&P(this),_};let S;this.getAttributes=function(){return S===void 0&&P(this),S};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=a.getProgramParameter(x,ky)),R},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=zy++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=M,this.fragmentShader=A,this}let ux=0;class hx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){const a=this._getShaderCacheForMaterial(e);return a.has(t)===!1&&(a.add(t),t.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new fx(e),t.set(e,i)),i}}class fx{constructor(e){this.id=ux++,this.code=e,this.usedTimes=0}}function px(n){return n===Hi||n===pr||n===mr}function mx(n,e,t,i,a,s){const r=new oc,o=new hx,l=new Set,c=[],d=new Map,h=i.logarithmicDepthBuffer;let u=i.precision;const f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(_){return l.add(_),_===0?"uv":`uv${_}`}function x(_,S,R,C,D,O){const $=C.fog,U=D.geometry,W=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?C.environment:null,z=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,Y=e.get(_.envMap||W,z),Q=Y&&Y.mapping===Pr?Y.image.height:null,ce=f[_.type];_.precision!==null&&(u=i.getMaxPrecision(_.precision),u!==_.precision&&ke("WebGLProgram.getParameters:",_.precision,"not supported, using",u,"instead."));const le=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,Me=le!==void 0?le.length:0;let Ye=0;U.morphAttributes.position!==void 0&&(Ye=1),U.morphAttributes.normal!==void 0&&(Ye=2),U.morphAttributes.color!==void 0&&(Ye=3);let ut,et,K,ue;if(ce){const Te=Sn[ce];ut=Te.vertexShader,et=Te.fragmentShader}else{ut=_.vertexShader,et=_.fragmentShader;const Te=o.getVertexShaderStage(_),xt=o.getFragmentShaderStage(_);o.update(_,Te,xt),K=Te.id,ue=xt.id}const ae=n.getRenderTarget(),De=n.state.buffers.depth.getReversed(),ze=D.isInstancedMesh===!0,Fe=D.isBatchedMesh===!0,st=!!_.map,Ve=!!_.matcap,ee=!!Y,ie=!!_.aoMap,ne=!!_.lightMap,be=!!_.bumpMap&&_.wireframe===!1,ge=!!_.normalMap,Oe=!!_.displacementMap,Re=!!_.emissiveMap,He=!!_.metalnessMap,Ge=!!_.roughnessMap,I=_.anisotropy>0,ot=_.clearcoat>0,Ke=_.dispersion>0,T=_.iridescence>0,v=_.sheen>0,k=_.transmission>0,G=I&&!!_.anisotropyMap,X=ot&&!!_.clearcoatMap,oe=ot&&!!_.clearcoatNormalMap,de=ot&&!!_.clearcoatRoughnessMap,j=T&&!!_.iridescenceMap,J=T&&!!_.iridescenceThicknessMap,fe=v&&!!_.sheenColorMap,Pe=v&&!!_.sheenRoughnessMap,ve=!!_.specularMap,pe=!!_.specularColorMap,Ue=!!_.specularIntensityMap,Be=k&&!!_.transmissionMap,qe=k&&!!_.thicknessMap,F=!!_.gradientMap,he=!!_.alphaMap,Z=_.alphaTest>0,me=!!_.alphaHash,Se=!!_.extensions;let te=Tn;_.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(te=n.toneMapping);const Ce={shaderID:ce,shaderType:_.type,shaderName:_.name,vertexShader:ut,fragmentShader:et,defines:_.defines,customVertexShaderID:K,customFragmentShaderID:ue,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:u,batching:Fe,batchingColor:Fe&&D._colorsTexture!==null,instancing:ze,instancingColor:ze&&D.instanceColor!==null,instancingMorph:ze&&D.morphTexture!==null,outputColorSpace:ae===null?n.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:Qe.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:st,matcap:Ve,envMap:ee,envMapMode:ee&&Y.mapping,envMapCubeUVHeight:Q,aoMap:ie,lightMap:ne,bumpMap:be,normalMap:ge,displacementMap:Oe,emissiveMap:Re,normalMapObjectSpace:ge&&_.normalMapType===gg,normalMapTangentSpace:ge&&_.normalMapType===El,packedNormalMap:ge&&_.normalMapType===El&&px(_.normalMap.format),metalnessMap:He,roughnessMap:Ge,anisotropy:I,anisotropyMap:G,clearcoat:ot,clearcoatMap:X,clearcoatNormalMap:oe,clearcoatRoughnessMap:de,dispersion:Ke,iridescence:T,iridescenceMap:j,iridescenceThicknessMap:J,sheen:v,sheenColorMap:fe,sheenRoughnessMap:Pe,specularMap:ve,specularColorMap:pe,specularIntensityMap:Ue,transmission:k,transmissionMap:Be,thicknessMap:qe,gradientMap:F,opaque:_.transparent===!1&&_.blending===Ma&&_.alphaToCoverage===!1,alphaMap:he,alphaTest:Z,alphaHash:me,combine:_.combine,mapUv:st&&g(_.map.channel),aoMapUv:ie&&g(_.aoMap.channel),lightMapUv:ne&&g(_.lightMap.channel),bumpMapUv:be&&g(_.bumpMap.channel),normalMapUv:ge&&g(_.normalMap.channel),displacementMapUv:Oe&&g(_.displacementMap.channel),emissiveMapUv:Re&&g(_.emissiveMap.channel),metalnessMapUv:He&&g(_.metalnessMap.channel),roughnessMapUv:Ge&&g(_.roughnessMap.channel),anisotropyMapUv:G&&g(_.anisotropyMap.channel),clearcoatMapUv:X&&g(_.clearcoatMap.channel),clearcoatNormalMapUv:oe&&g(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:de&&g(_.clearcoatRoughnessMap.channel),iridescenceMapUv:j&&g(_.iridescenceMap.channel),iridescenceThicknessMapUv:J&&g(_.iridescenceThicknessMap.channel),sheenColorMapUv:fe&&g(_.sheenColorMap.channel),sheenRoughnessMapUv:Pe&&g(_.sheenRoughnessMap.channel),specularMapUv:ve&&g(_.specularMap.channel),specularColorMapUv:pe&&g(_.specularColorMap.channel),specularIntensityMapUv:Ue&&g(_.specularIntensityMap.channel),transmissionMapUv:Be&&g(_.transmissionMap.channel),thicknessMapUv:qe&&g(_.thicknessMap.channel),alphaMapUv:he&&g(_.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ge||I),vertexNormals:!!U.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!U.attributes.uv&&(st||he),fog:!!$,useFog:_.fog===!0,fogExp2:!!$&&$.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||U.attributes.normal===void 0&&ge===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:De,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:Me,morphTextureStride:Ye,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:O.length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:te,decodeVideoTexture:st&&_.map.isVideoTexture===!0&&Qe.getTransfer(_.map.colorSpace)===rt,decodeVideoTextureEmissive:Re&&_.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(_.emissiveMap.colorSpace)===rt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Mn,flipSided:_.side===qt,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Se&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Se&&_.extensions.multiDraw===!0||Fe)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Ce.vertexUv1s=l.has(1),Ce.vertexUv2s=l.has(2),Ce.vertexUv3s=l.has(3),l.clear(),Ce}function m(_){const S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(const R in _.defines)S.push(R),S.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(p(S,_),w(S,_),S.push(n.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function p(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapCubeUVHeight),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.morphAttributeCount),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function w(_,S){r.disableAll(),S.instancing&&r.enable(0),S.instancingColor&&r.enable(1),S.instancingMorph&&r.enable(2),S.matcap&&r.enable(3),S.envMap&&r.enable(4),S.normalMapObjectSpace&&r.enable(5),S.normalMapTangentSpace&&r.enable(6),S.clearcoat&&r.enable(7),S.iridescence&&r.enable(8),S.alphaTest&&r.enable(9),S.vertexColors&&r.enable(10),S.vertexAlphas&&r.enable(11),S.vertexUv1s&&r.enable(12),S.vertexUv2s&&r.enable(13),S.vertexUv3s&&r.enable(14),S.vertexTangents&&r.enable(15),S.anisotropy&&r.enable(16),S.alphaHash&&r.enable(17),S.batching&&r.enable(18),S.dispersion&&r.enable(19),S.batchingColor&&r.enable(20),S.gradientMap&&r.enable(21),S.packedNormalMap&&r.enable(22),S.vertexNormals&&r.enable(23),_.push(r.mask),r.disableAll(),S.fog&&r.enable(0),S.useFog&&r.enable(1),S.flatShading&&r.enable(2),S.logarithmicDepthBuffer&&r.enable(3),S.reversedDepthBuffer&&r.enable(4),S.skinning&&r.enable(5),S.morphTargets&&r.enable(6),S.morphNormals&&r.enable(7),S.morphColors&&r.enable(8),S.premultipliedAlpha&&r.enable(9),S.shadowMapEnabled&&r.enable(10),S.doubleSided&&r.enable(11),S.flipSided&&r.enable(12),S.useDepthPacking&&r.enable(13),S.dithering&&r.enable(14),S.transmission&&r.enable(15),S.sheen&&r.enable(16),S.opaque&&r.enable(17),S.pointsUvs&&r.enable(18),S.decodeVideoTexture&&r.enable(19),S.decodeVideoTextureEmissive&&r.enable(20),S.alphaToCoverage&&r.enable(21),S.numLightProbeGrids>0&&r.enable(22),S.hasPositionAttribute&&r.enable(23),_.push(r.mask)}function E(_){const S=f[_.type];let R;if(S){const C=Sn[S];R=Iv.clone(C.uniforms)}else R=_.uniforms;return R}function b(_,S){let R=d.get(S);return R!==void 0?++R.usedTimes:(R=new dx(n,S,_,a),c.push(R),d.set(S,R)),R}function M(_){if(--_.usedTimes===0){const S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),d.delete(_.cacheKey),_.destroy()}}function A(_){o.remove(_)}function P(){o.dispose()}return{getParameters:x,getProgramCacheKey:m,getUniforms:E,acquireProgram:b,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:P}}function gx(){let n=new WeakMap;function e(r){return n.has(r)}function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function i(r){n.delete(r)}function a(r,o,l){n.get(r)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:a,dispose:s}}function vx(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Qd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function eu(){const n=[];let e=0;const t=[],i=[],a=[];function s(){e=0,t.length=0,i.length=0,a.length=0}function r(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,g,x,m,p){let w=n[e];return w===void 0?(w={id:u.id,object:u,geometry:f,material:g,materialVariant:r(u),groupOrder:x,renderOrder:u.renderOrder,z:m,group:p},n[e]=w):(w.id=u.id,w.object=u,w.geometry=f,w.material=g,w.materialVariant=r(u),w.groupOrder=x,w.renderOrder=u.renderOrder,w.z=m,w.group=p),e++,w}function l(u,f,g,x,m,p){const w=o(u,f,g,x,m,p);g.transmission>0?i.push(w):g.transparent===!0?a.push(w):t.push(w)}function c(u,f,g,x,m,p){const w=o(u,f,g,x,m,p);g.transmission>0?i.unshift(w):g.transparent===!0?a.unshift(w):t.unshift(w)}function d(u,f,g){t.length>1&&t.sort(u||vx),i.length>1&&i.sort(f||Qd),a.length>1&&a.sort(f||Qd),g&&(t.reverse(),i.reverse(),a.reverse())}function h(){for(let u=e,f=n.length;u<f;u++){const g=n[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:a,init:s,push:l,unshift:c,finish:h,sort:d}}function _x(){let n=new WeakMap;function e(i,a){const s=n.get(i);let r;return s===void 0?(r=new eu,n.set(i,[r])):a>=s.length?(r=new eu,s.push(r)):r=s[a],r}function t(){n=new WeakMap}return{get:e,dispose:t}}function bx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new N,color:new at};break;case"SpotLight":t={position:new N,direction:new N,color:new at,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new N,color:new at,distance:0,decay:0};break;case"HemisphereLight":t={direction:new N,skyColor:new at,groundColor:new at};break;case"RectAreaLight":t={color:new at,position:new N,halfWidth:new N,halfHeight:new N};break}return n[e.id]=t,t}}}function yx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new se,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let xx=0;function Sx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Mx(n){const e=new bx,t=yx(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new N);const a=new N,s=new vt,r=new vt;function o(c){let d=0,h=0,u=0;for(let S=0;S<9;S++)i.probe[S].set(0,0,0);let f=0,g=0,x=0,m=0,p=0,w=0,E=0,b=0,M=0,A=0,P=0;c.sort(Sx);for(let S=0,R=c.length;S<R;S++){const C=c[S],D=C.color,O=C.intensity,$=C.distance;let U=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Hi?U=C.shadow.map.texture:U=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)d+=D.r*O,h+=D.g*O,u+=D.b*O;else if(C.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(C.sh.coefficients[W],O);P++}else if(C.isDirectionalLight){const W=e.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const z=C.shadow,Y=t.get(C);Y.shadowIntensity=z.intensity,Y.shadowBias=z.bias,Y.shadowNormalBias=z.normalBias,Y.shadowRadius=z.radius,Y.shadowMapSize=z.mapSize,i.directionalShadow[f]=Y,i.directionalShadowMap[f]=U,i.directionalShadowMatrix[f]=C.shadow.matrix,w++}i.directional[f]=W,f++}else if(C.isSpotLight){const W=e.get(C);W.position.setFromMatrixPosition(C.matrixWorld),W.color.copy(D).multiplyScalar(O),W.distance=$,W.coneCos=Math.cos(C.angle),W.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),W.decay=C.decay,i.spot[x]=W;const z=C.shadow;if(C.map&&(i.spotLightMap[M]=C.map,M++,z.updateMatrices(C),C.castShadow&&A++),i.spotLightMatrix[x]=z.matrix,C.castShadow){const Y=t.get(C);Y.shadowIntensity=z.intensity,Y.shadowBias=z.bias,Y.shadowNormalBias=z.normalBias,Y.shadowRadius=z.radius,Y.shadowMapSize=z.mapSize,i.spotShadow[x]=Y,i.spotShadowMap[x]=U,b++}x++}else if(C.isRectAreaLight){const W=e.get(C);W.color.copy(D).multiplyScalar(O),W.halfWidth.set(C.width*.5,0,0),W.halfHeight.set(0,C.height*.5,0),i.rectArea[m]=W,m++}else if(C.isPointLight){const W=e.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),W.distance=C.distance,W.decay=C.decay,C.castShadow){const z=C.shadow,Y=t.get(C);Y.shadowIntensity=z.intensity,Y.shadowBias=z.bias,Y.shadowNormalBias=z.normalBias,Y.shadowRadius=z.radius,Y.shadowMapSize=z.mapSize,Y.shadowCameraNear=z.camera.near,Y.shadowCameraFar=z.camera.far,i.pointShadow[g]=Y,i.pointShadowMap[g]=U,i.pointShadowMatrix[g]=C.shadow.matrix,E++}i.point[g]=W,g++}else if(C.isHemisphereLight){const W=e.get(C);W.skyColor.copy(C.color).multiplyScalar(O),W.groundColor.copy(C.groundColor).multiplyScalar(O),i.hemi[p]=W,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=_e.LTC_FLOAT_1,i.rectAreaLTC2=_e.LTC_FLOAT_2):(i.rectAreaLTC1=_e.LTC_HALF_1,i.rectAreaLTC2=_e.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=u;const _=i.hash;(_.directionalLength!==f||_.pointLength!==g||_.spotLength!==x||_.rectAreaLength!==m||_.hemiLength!==p||_.numDirectionalShadows!==w||_.numPointShadows!==E||_.numSpotShadows!==b||_.numSpotMaps!==M||_.numLightProbes!==P)&&(i.directional.length=f,i.spot.length=x,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=w,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=b+M-A,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=P,_.directionalLength=f,_.pointLength=g,_.spotLength=x,_.rectAreaLength=m,_.hemiLength=p,_.numDirectionalShadows=w,_.numPointShadows=E,_.numSpotShadows=b,_.numSpotMaps=M,_.numLightProbes=P,i.version=xx++)}function l(c,d){let h=0,u=0,f=0,g=0,x=0;const m=d.matrixWorldInverse;for(let p=0,w=c.length;p<w;p++){const E=c[p];if(E.isDirectionalLight){const b=i.directional[h];b.direction.setFromMatrixPosition(E.matrixWorld),a.setFromMatrixPosition(E.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(m),h++}else if(E.isSpotLight){const b=i.spot[f];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(m),b.direction.setFromMatrixPosition(E.matrixWorld),a.setFromMatrixPosition(E.target.matrixWorld),b.direction.sub(a),b.direction.transformDirection(m),f++}else if(E.isRectAreaLight){const b=i.rectArea[g];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(m),r.identity(),s.copy(E.matrixWorld),s.premultiply(m),r.extractRotation(s),b.halfWidth.set(E.width*.5,0,0),b.halfHeight.set(0,E.height*.5,0),b.halfWidth.applyMatrix4(r),b.halfHeight.applyMatrix4(r),g++}else if(E.isPointLight){const b=i.point[u];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(m),u++}else if(E.isHemisphereLight){const b=i.hemi[x];b.direction.setFromMatrixPosition(E.matrixWorld),b.direction.transformDirection(m),x++}}}return{setup:o,setupView:l,state:i}}function tu(n){const e=new Mx(n),t=[],i=[],a=[];function s(u){h.camera=u,t.length=0,i.length=0,a.length=0}function r(u){t.push(u)}function o(u){i.push(u)}function l(u){a.push(u)}function c(){e.setup(t)}function d(u){e.setupView(t,u)}const h={lightsArray:t,shadowsArray:i,lightProbeGridArray:a,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:c,setupLightsView:d,pushLight:r,pushShadow:o,pushLightProbeGrid:l}}function Ex(n){let e=new WeakMap;function t(a,s=0){const r=e.get(a);let o;return r===void 0?(o=new tu(n),e.set(a,[o])):s>=r.length?(o=new tu(n),r.push(o)):o=r[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}const Ax=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Tx=`uniform sampler2D shadow_pass;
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
}`,wx=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],Cx=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],nu=new vt,Ya=new N,Ao=new N;function Rx(n,e,t){let i=new dc;const a=new se,s=new se,r=new _t,o=new Ov,l=new Bv,c={},d=t.maxTextureSize,h={[vi]:qt,[qt]:vi,[Mn]:Mn},u=new Dn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new se},radius:{value:4}},vertexShader:Ax,fragmentShader:Tx}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new Xt;g.setAttribute("position",new Cn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new gt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=tr;let p=this.type;this.render=function(A,P,_){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Xm&&(ke("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=tr);const S=n.getRenderTarget(),R=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),D=n.state;D.setBlending($n),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);const O=p!==this.type;O&&P.traverse(function($){$.material&&(Array.isArray($.material)?$.material.forEach(U=>U.needsUpdate=!0):$.material.needsUpdate=!0)});for(let $=0,U=A.length;$<U;$++){const W=A[$],z=W.shadow;if(z===void 0){ke("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;a.copy(z.mapSize);const Y=z.getFrameExtents();a.multiply(Y),s.copy(z.mapSize),(a.x>d||a.y>d)&&(a.x>d&&(s.x=Math.floor(d/Y.x),a.x=s.x*Y.x,z.mapSize.x=s.x),a.y>d&&(s.y=Math.floor(d/Y.y),a.y=s.y*Y.y,z.mapSize.y=s.y));const Q=n.state.buffers.depth.getReversed();if(z.camera._reversedDepth=Q,z.map===null||O===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===Ka){if(W.isPointLight){ke("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new wn(a.x,a.y,{format:Hi,type:Xn,minFilter:kt,magFilter:kt,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new La(a.x,a.y,En),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=jn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Nt,z.map.depthTexture.magFilter=Nt}else W.isPointLight?(z.map=new qh(a.x),z.map.depthTexture=new Jg(a.x,Ln)):(z.map=new wn(a.x,a.y),z.map.depthTexture=new La(a.x,a.y,Ln)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=jn,this.type===tr?(z.map.depthTexture.compareFunction=Q?sc:ac,z.map.depthTexture.minFilter=kt,z.map.depthTexture.magFilter=kt):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Nt,z.map.depthTexture.magFilter=Nt);z.camera.updateProjectionMatrix()}const ce=z.map.isWebGLCubeRenderTarget?6:1;for(let le=0;le<ce;le++){if(z.map.isWebGLCubeRenderTarget)n.setRenderTarget(z.map,le),n.clear();else{le===0&&(n.setRenderTarget(z.map),n.clear());const Me=z.getViewport(le);r.set(s.x*Me.x,s.y*Me.y,s.x*Me.z,s.y*Me.w),D.viewport(r)}if(W.isPointLight){const Me=z.camera,Ye=z.matrix,ut=W.distance||Me.far;ut!==Me.far&&(Me.far=ut,Me.updateProjectionMatrix()),Ya.setFromMatrixPosition(W.matrixWorld),Me.position.copy(Ya),Ao.copy(Me.position),Ao.add(wx[le]),Me.up.copy(Cx[le]),Me.lookAt(Ao),Me.updateMatrixWorld(),Ye.makeTranslation(-Ya.x,-Ya.y,-Ya.z),nu.multiplyMatrices(Me.projectionMatrix,Me.matrixWorldInverse),z._frustum.setFromProjectionMatrix(nu,Me.coordinateSystem,Me.reversedDepth)}else z.updateMatrices(W);i=z.getFrustum(),b(P,_,z.camera,W,this.type)}z.isPointLightShadow!==!0&&this.type===Ka&&w(z,_),z.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(S,R,C)};function w(A,P){const _=e.update(x);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new wn(a.x,a.y,{format:Hi,type:Xn})),u.uniforms.shadow_pass.value=A.map.depthTexture,u.uniforms.resolution.value=A.mapSize,u.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(P,null,_,u,x,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(P,null,_,f,x,null)}function E(A,P,_,S){let R=null;const C=_.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(C!==void 0)R=C;else if(R=_.isPointLight===!0?l:o,n.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0||P.alphaToCoverage===!0){const D=R.uuid,O=P.uuid;let $=c[D];$===void 0&&($={},c[D]=$);let U=$[O];U===void 0&&(U=R.clone(),$[O]=U,P.addEventListener("dispose",M)),R=U}if(R.visible=P.visible,R.wireframe=P.wireframe,S===Ka?R.side=P.shadowSide!==null?P.shadowSide:P.side:R.side=P.shadowSide!==null?P.shadowSide:h[P.side],R.alphaMap=P.alphaMap,R.alphaTest=P.alphaToCoverage===!0?.5:P.alphaTest,R.map=P.map,R.clipShadows=P.clipShadows,R.clippingPlanes=P.clippingPlanes,R.clipIntersection=P.clipIntersection,R.displacementMap=P.displacementMap,R.displacementScale=P.displacementScale,R.displacementBias=P.displacementBias,R.wireframeLinewidth=P.wireframeLinewidth,R.linewidth=P.linewidth,_.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const D=n.properties.get(R);D.light=_}return R}function b(A,P,_,S,R){if(A.visible===!1)return;if(A.layers.test(P.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&R===Ka)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,A.matrixWorld);const O=e.update(A),$=A.material;if(Array.isArray($)){const U=O.groups;for(let W=0,z=U.length;W<z;W++){const Y=U[W],Q=$[Y.materialIndex];if(Q&&Q.visible){const ce=E(A,Q,S,R);A.onBeforeShadow(n,A,P,_,O,ce,Y),n.renderBufferDirect(_,null,O,ce,A,Y),A.onAfterShadow(n,A,P,_,O,ce,Y)}}}else if($.visible){const U=E(A,$,S,R);A.onBeforeShadow(n,A,P,_,O,U,null),n.renderBufferDirect(_,null,O,U,A,null),A.onAfterShadow(n,A,P,_,O,U,null)}}const D=A.children;for(let O=0,$=D.length;O<$;O++)b(D[O],P,_,S,R)}function M(A){A.target.removeEventListener("dispose",M);for(const _ in c){const S=c[_],R=A.target.uuid;R in S&&(S[R].dispose(),delete S[R])}}}function Px(n,e){function t(){let F=!1;const he=new _t;let Z=null;const me=new _t(0,0,0,0);return{setMask:function(Se){Z!==Se&&!F&&(n.colorMask(Se,Se,Se,Se),Z=Se)},setLocked:function(Se){F=Se},setClear:function(Se,te,Ce,Te,xt){xt===!0&&(Se*=Te,te*=Te,Ce*=Te),he.set(Se,te,Ce,Te),me.equals(he)===!1&&(n.clearColor(Se,te,Ce,Te),me.copy(he))},reset:function(){F=!1,Z=null,me.set(-1,0,0,0)}}}function i(){let F=!1,he=!1,Z=null,me=null,Se=null;return{setReversed:function(te){if(he!==te){const Ce=e.get("EXT_clip_control");te?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),he=te;const Te=Se;Se=null,this.setClear(Te)}},getReversed:function(){return he},setTest:function(te){te?ae(n.DEPTH_TEST):De(n.DEPTH_TEST)},setMask:function(te){Z!==te&&!F&&(n.depthMask(te),Z=te)},setFunc:function(te){if(he&&(te=Tg[te]),me!==te){switch(te){case ko:n.depthFunc(n.NEVER);break;case zo:n.depthFunc(n.ALWAYS);break;case Ho:n.depthFunc(n.LESS);break;case Ra:n.depthFunc(n.LEQUAL);break;case Vo:n.depthFunc(n.EQUAL);break;case Go:n.depthFunc(n.GEQUAL);break;case $o:n.depthFunc(n.GREATER);break;case qo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}me=te}},setLocked:function(te){F=te},setClear:function(te){Se!==te&&(Se=te,he&&(te=1-te),n.clearDepth(te))},reset:function(){F=!1,Z=null,me=null,Se=null,he=!1}}}function a(){let F=!1,he=null,Z=null,me=null,Se=null,te=null,Ce=null,Te=null,xt=null;return{setTest:function(pt){F||(pt?ae(n.STENCIL_TEST):De(n.STENCIL_TEST))},setMask:function(pt){he!==pt&&!F&&(n.stencilMask(pt),he=pt)},setFunc:function(pt,gn,vn){(Z!==pt||me!==gn||Se!==vn)&&(n.stencilFunc(pt,gn,vn),Z=pt,me=gn,Se=vn)},setOp:function(pt,gn,vn){(te!==pt||Ce!==gn||Te!==vn)&&(n.stencilOp(pt,gn,vn),te=pt,Ce=gn,Te=vn)},setLocked:function(pt){F=pt},setClear:function(pt){xt!==pt&&(n.clearStencil(pt),xt=pt)},reset:function(){F=!1,he=null,Z=null,me=null,Se=null,te=null,Ce=null,Te=null,xt=null}}}const s=new t,r=new i,o=new a,l=new WeakMap,c=new WeakMap;let d={},h={},u={},f=new WeakMap,g=[],x=null,m=!1,p=null,w=null,E=null,b=null,M=null,A=null,P=null,_=new at(0,0,0),S=0,R=!1,C=null,D=null,O=null,$=null,U=null;const W=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let z=!1,Y=0;const Q=n.getParameter(n.VERSION);Q.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(Q)[1]),z=Y>=1):Q.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),z=Y>=2);let ce=null,le={};const Me=n.getParameter(n.SCISSOR_BOX),Ye=n.getParameter(n.VIEWPORT),ut=new _t().fromArray(Me),et=new _t().fromArray(Ye);function K(F,he,Z,me){const Se=new Uint8Array(4),te=n.createTexture();n.bindTexture(F,te),n.texParameteri(F,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(F,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ce=0;Ce<Z;Ce++)F===n.TEXTURE_3D||F===n.TEXTURE_2D_ARRAY?n.texImage3D(he,0,n.RGBA,1,1,me,0,n.RGBA,n.UNSIGNED_BYTE,Se):n.texImage2D(he+Ce,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Se);return te}const ue={};ue[n.TEXTURE_2D]=K(n.TEXTURE_2D,n.TEXTURE_2D,1),ue[n.TEXTURE_CUBE_MAP]=K(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[n.TEXTURE_2D_ARRAY]=K(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ue[n.TEXTURE_3D]=K(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ae(n.DEPTH_TEST),r.setFunc(Ra),be(!1),ge(Xc),ae(n.CULL_FACE),ie($n);function ae(F){d[F]!==!0&&(n.enable(F),d[F]=!0)}function De(F){d[F]!==!1&&(n.disable(F),d[F]=!1)}function ze(F,he){return u[F]!==he?(n.bindFramebuffer(F,he),u[F]=he,F===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=he),F===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=he),!0):!1}function Fe(F,he){let Z=g,me=!1;if(F){Z=f.get(he),Z===void 0&&(Z=[],f.set(he,Z));const Se=F.textures;if(Z.length!==Se.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let te=0,Ce=Se.length;te<Ce;te++)Z[te]=n.COLOR_ATTACHMENT0+te;Z.length=Se.length,me=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,me=!0);me&&n.drawBuffers(Z)}function st(F){return x!==F?(n.useProgram(F),x=F,!0):!1}const Ve={[wi]:n.FUNC_ADD,[Ym]:n.FUNC_SUBTRACT,[Zm]:n.FUNC_REVERSE_SUBTRACT};Ve[Km]=n.MIN,Ve[Jm]=n.MAX;const ee={[Qm]:n.ZERO,[eg]:n.ONE,[tg]:n.SRC_COLOR,[Oo]:n.SRC_ALPHA,[og]:n.SRC_ALPHA_SATURATE,[sg]:n.DST_COLOR,[ig]:n.DST_ALPHA,[ng]:n.ONE_MINUS_SRC_COLOR,[Bo]:n.ONE_MINUS_SRC_ALPHA,[rg]:n.ONE_MINUS_DST_COLOR,[ag]:n.ONE_MINUS_DST_ALPHA,[lg]:n.CONSTANT_COLOR,[cg]:n.ONE_MINUS_CONSTANT_COLOR,[dg]:n.CONSTANT_ALPHA,[ug]:n.ONE_MINUS_CONSTANT_ALPHA};function ie(F,he,Z,me,Se,te,Ce,Te,xt,pt){if(F===$n){m===!0&&(De(n.BLEND),m=!1);return}if(m===!1&&(ae(n.BLEND),m=!0),F!==jm){if(F!==p||pt!==R){if((w!==wi||M!==wi)&&(n.blendEquation(n.FUNC_ADD),w=wi,M=wi),pt)switch(F){case Ma:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case jc:n.blendFunc(n.ONE,n.ONE);break;case Yc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Zc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Je("WebGLState: Invalid blending: ",F);break}else switch(F){case Ma:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case jc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Yc:Je("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Zc:Je("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Je("WebGLState: Invalid blending: ",F);break}E=null,b=null,A=null,P=null,_.set(0,0,0),S=0,p=F,R=pt}return}Se=Se||he,te=te||Z,Ce=Ce||me,(he!==w||Se!==M)&&(n.blendEquationSeparate(Ve[he],Ve[Se]),w=he,M=Se),(Z!==E||me!==b||te!==A||Ce!==P)&&(n.blendFuncSeparate(ee[Z],ee[me],ee[te],ee[Ce]),E=Z,b=me,A=te,P=Ce),(Te.equals(_)===!1||xt!==S)&&(n.blendColor(Te.r,Te.g,Te.b,xt),_.copy(Te),S=xt),p=F,R=!1}function ne(F,he){F.side===Mn?De(n.CULL_FACE):ae(n.CULL_FACE);let Z=F.side===qt;he&&(Z=!Z),be(Z),F.blending===Ma&&F.transparent===!1?ie($n):ie(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),r.setFunc(F.depthFunc),r.setTest(F.depthTest),r.setMask(F.depthWrite),s.setMask(F.colorWrite);const me=F.stencilWrite;o.setTest(me),me&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Re(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ae(n.SAMPLE_ALPHA_TO_COVERAGE):De(n.SAMPLE_ALPHA_TO_COVERAGE)}function be(F){C!==F&&(F?n.frontFace(n.CW):n.frontFace(n.CCW),C=F)}function ge(F){F!==qm?(ae(n.CULL_FACE),F!==D&&(F===Xc?n.cullFace(n.BACK):F===Wm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):De(n.CULL_FACE),D=F}function Oe(F){F!==O&&(z&&n.lineWidth(F),O=F)}function Re(F,he,Z){F?(ae(n.POLYGON_OFFSET_FILL),($!==he||U!==Z)&&($=he,U=Z,r.getReversed()&&(he=-he),n.polygonOffset(he,Z))):De(n.POLYGON_OFFSET_FILL)}function He(F){F?ae(n.SCISSOR_TEST):De(n.SCISSOR_TEST)}function Ge(F){F===void 0&&(F=n.TEXTURE0+W-1),ce!==F&&(n.activeTexture(F),ce=F)}function I(F,he,Z){Z===void 0&&(ce===null?Z=n.TEXTURE0+W-1:Z=ce);let me=le[Z];me===void 0&&(me={type:void 0,texture:void 0},le[Z]=me),(me.type!==F||me.texture!==he)&&(ce!==Z&&(n.activeTexture(Z),ce=Z),n.bindTexture(F,he||ue[F]),me.type=F,me.texture=he)}function ot(){const F=le[ce];F!==void 0&&F.type!==void 0&&(n.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Ke(){try{n.compressedTexImage2D(...arguments)}catch(F){Je("WebGLState:",F)}}function T(){try{n.compressedTexImage3D(...arguments)}catch(F){Je("WebGLState:",F)}}function v(){try{n.texSubImage2D(...arguments)}catch(F){Je("WebGLState:",F)}}function k(){try{n.texSubImage3D(...arguments)}catch(F){Je("WebGLState:",F)}}function G(){try{n.compressedTexSubImage2D(...arguments)}catch(F){Je("WebGLState:",F)}}function X(){try{n.compressedTexSubImage3D(...arguments)}catch(F){Je("WebGLState:",F)}}function oe(){try{n.texStorage2D(...arguments)}catch(F){Je("WebGLState:",F)}}function de(){try{n.texStorage3D(...arguments)}catch(F){Je("WebGLState:",F)}}function j(){try{n.texImage2D(...arguments)}catch(F){Je("WebGLState:",F)}}function J(){try{n.texImage3D(...arguments)}catch(F){Je("WebGLState:",F)}}function fe(F){return h[F]!==void 0?h[F]:n.getParameter(F)}function Pe(F,he){h[F]!==he&&(n.pixelStorei(F,he),h[F]=he)}function ve(F){ut.equals(F)===!1&&(n.scissor(F.x,F.y,F.z,F.w),ut.copy(F))}function pe(F){et.equals(F)===!1&&(n.viewport(F.x,F.y,F.z,F.w),et.copy(F))}function Ue(F,he){let Z=c.get(he);Z===void 0&&(Z=new WeakMap,c.set(he,Z));let me=Z.get(F);me===void 0&&(me=n.getUniformBlockIndex(he,F.name),Z.set(F,me))}function Be(F,he){const me=c.get(he).get(F);l.get(he)!==me&&(n.uniformBlockBinding(he,me,F.__bindingPointIndex),l.set(he,me))}function qe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),r.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),d={},h={},ce=null,le={},u={},f=new WeakMap,g=[],x=null,m=!1,p=null,w=null,E=null,b=null,M=null,A=null,P=null,_=new at(0,0,0),S=0,R=!1,C=null,D=null,O=null,$=null,U=null,ut.set(0,0,n.canvas.width,n.canvas.height),et.set(0,0,n.canvas.width,n.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:ae,disable:De,bindFramebuffer:ze,drawBuffers:Fe,useProgram:st,setBlending:ie,setMaterial:ne,setFlipSided:be,setCullFace:ge,setLineWidth:Oe,setPolygonOffset:Re,setScissorTest:He,activeTexture:Ge,bindTexture:I,unbindTexture:ot,compressedTexImage2D:Ke,compressedTexImage3D:T,texImage2D:j,texImage3D:J,pixelStorei:Pe,getParameter:fe,updateUBOMapping:Ue,uniformBlockBinding:Be,texStorage2D:oe,texStorage3D:de,texSubImage2D:v,texSubImage3D:k,compressedTexSubImage2D:G,compressedTexSubImage3D:X,scissor:ve,viewport:pe,reset:qe}}function Lx(n,e,t,i,a,s,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new se,d=new WeakMap,h=new Set;let u;const f=new WeakMap;let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(T,v){return g?new OffscreenCanvas(T,v):_r("canvas")}function m(T,v,k){let G=1;const X=Ke(T);if((X.width>k||X.height>k)&&(G=k/Math.max(X.width,X.height)),G<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const oe=Math.floor(G*X.width),de=Math.floor(G*X.height);u===void 0&&(u=x(oe,de));const j=v?x(oe,de):u;return j.width=oe,j.height=de,j.getContext("2d").drawImage(T,0,0,oe,de),ke("WebGLRenderer: Texture has been resized from ("+X.width+"x"+X.height+") to ("+oe+"x"+de+")."),j}else return"data"in T&&ke("WebGLRenderer: Image in DataTexture is too big ("+X.width+"x"+X.height+")."),T;return T}function p(T){return T.generateMipmaps}function w(T){n.generateMipmap(T)}function E(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(T,v,k,G,X,oe=!1){if(T!==null){if(n[T]!==void 0)return n[T];ke("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let de;G&&(de=e.get("EXT_texture_norm16"),de||ke("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=v;if(v===n.RED&&(k===n.FLOAT&&(j=n.R32F),k===n.HALF_FLOAT&&(j=n.R16F),k===n.UNSIGNED_BYTE&&(j=n.R8),k===n.UNSIGNED_SHORT&&de&&(j=de.R16_EXT),k===n.SHORT&&de&&(j=de.R16_SNORM_EXT)),v===n.RED_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.R8UI),k===n.UNSIGNED_SHORT&&(j=n.R16UI),k===n.UNSIGNED_INT&&(j=n.R32UI),k===n.BYTE&&(j=n.R8I),k===n.SHORT&&(j=n.R16I),k===n.INT&&(j=n.R32I)),v===n.RG&&(k===n.FLOAT&&(j=n.RG32F),k===n.HALF_FLOAT&&(j=n.RG16F),k===n.UNSIGNED_BYTE&&(j=n.RG8),k===n.UNSIGNED_SHORT&&de&&(j=de.RG16_EXT),k===n.SHORT&&de&&(j=de.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.RG8UI),k===n.UNSIGNED_SHORT&&(j=n.RG16UI),k===n.UNSIGNED_INT&&(j=n.RG32UI),k===n.BYTE&&(j=n.RG8I),k===n.SHORT&&(j=n.RG16I),k===n.INT&&(j=n.RG32I)),v===n.RGB_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.RGB8UI),k===n.UNSIGNED_SHORT&&(j=n.RGB16UI),k===n.UNSIGNED_INT&&(j=n.RGB32UI),k===n.BYTE&&(j=n.RGB8I),k===n.SHORT&&(j=n.RGB16I),k===n.INT&&(j=n.RGB32I)),v===n.RGBA_INTEGER&&(k===n.UNSIGNED_BYTE&&(j=n.RGBA8UI),k===n.UNSIGNED_SHORT&&(j=n.RGBA16UI),k===n.UNSIGNED_INT&&(j=n.RGBA32UI),k===n.BYTE&&(j=n.RGBA8I),k===n.SHORT&&(j=n.RGBA16I),k===n.INT&&(j=n.RGBA32I)),v===n.RGB&&(k===n.UNSIGNED_SHORT&&de&&(j=de.RGB16_EXT),k===n.SHORT&&de&&(j=de.RGB16_SNORM_EXT),k===n.UNSIGNED_INT_5_9_9_9_REV&&(j=n.RGB9_E5),k===n.UNSIGNED_INT_10F_11F_11F_REV&&(j=n.R11F_G11F_B10F)),v===n.RGBA){const J=oe?vr:Qe.getTransfer(X);k===n.FLOAT&&(j=n.RGBA32F),k===n.HALF_FLOAT&&(j=n.RGBA16F),k===n.UNSIGNED_BYTE&&(j=J===rt?n.SRGB8_ALPHA8:n.RGBA8),k===n.UNSIGNED_SHORT&&de&&(j=de.RGBA16_EXT),k===n.SHORT&&de&&(j=de.RGBA16_SNORM_EXT),k===n.UNSIGNED_SHORT_4_4_4_4&&(j=n.RGBA4),k===n.UNSIGNED_SHORT_5_5_5_1&&(j=n.RGB5_A1)}return(j===n.R16F||j===n.R32F||j===n.RG16F||j===n.RG32F||j===n.RGBA16F||j===n.RGBA32F)&&e.get("EXT_color_buffer_float"),j}function M(T,v){let k;return T?v===null||v===Ln||v===ls?k=n.DEPTH24_STENCIL8:v===En?k=n.DEPTH32F_STENCIL8:v===os&&(k=n.DEPTH24_STENCIL8,ke("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Ln||v===ls?k=n.DEPTH_COMPONENT24:v===En?k=n.DEPTH_COMPONENT32F:v===os&&(k=n.DEPTH_COMPONENT16),k}function A(T,v){return p(T)===!0||T.isFramebufferTexture&&T.minFilter!==Nt&&T.minFilter!==kt?Math.log2(Math.max(v.width,v.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?v.mipmaps.length:1}function P(T){const v=T.target;v.removeEventListener("dispose",P),S(v),v.isVideoTexture&&d.delete(v),v.isHTMLTexture&&h.delete(v)}function _(T){const v=T.target;v.removeEventListener("dispose",_),C(v)}function S(T){const v=i.get(T);if(v.__webglInit===void 0)return;const k=T.source,G=f.get(k);if(G){const X=G[v.__cacheKey];X.usedTimes--,X.usedTimes===0&&R(T),Object.keys(G).length===0&&f.delete(k)}i.remove(T)}function R(T){const v=i.get(T);n.deleteTexture(v.__webglTexture);const k=T.source,G=f.get(k);delete G[v.__cacheKey],r.memory.textures--}function C(T){const v=i.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),i.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let G=0;G<6;G++){if(Array.isArray(v.__webglFramebuffer[G]))for(let X=0;X<v.__webglFramebuffer[G].length;X++)n.deleteFramebuffer(v.__webglFramebuffer[G][X]);else n.deleteFramebuffer(v.__webglFramebuffer[G]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[G])}else{if(Array.isArray(v.__webglFramebuffer))for(let G=0;G<v.__webglFramebuffer.length;G++)n.deleteFramebuffer(v.__webglFramebuffer[G]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let G=0;G<v.__webglColorRenderbuffer.length;G++)v.__webglColorRenderbuffer[G]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[G]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const k=T.textures;for(let G=0,X=k.length;G<X;G++){const oe=i.get(k[G]);oe.__webglTexture&&(n.deleteTexture(oe.__webglTexture),r.memory.textures--),i.remove(k[G])}i.remove(T)}let D=0;function O(){D=0}function $(){return D}function U(T){D=T}function W(){const T=D;return T>=a.maxTextures&&ke("WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+a.maxTextures),D+=1,T}function z(T){const v=[];return v.push(T.wrapS),v.push(T.wrapT),v.push(T.wrapR||0),v.push(T.magFilter),v.push(T.minFilter),v.push(T.anisotropy),v.push(T.internalFormat),v.push(T.format),v.push(T.type),v.push(T.generateMipmaps),v.push(T.premultiplyAlpha),v.push(T.flipY),v.push(T.unpackAlignment),v.push(T.colorSpace),v.join()}function Y(T,v){const k=i.get(T);if(T.isVideoTexture&&I(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&k.__version!==T.version){const G=T.image;if(G===null)ke("WebGLRenderer: Texture marked for update but no image data found.");else if(G.complete===!1)ke("WebGLRenderer: Texture marked for update but image is incomplete");else{De(k,T,v);return}}else T.isExternalTexture&&(k.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,k.__webglTexture,n.TEXTURE0+v)}function Q(T,v){const k=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&k.__version!==T.version){De(k,T,v);return}else T.isExternalTexture&&(k.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,k.__webglTexture,n.TEXTURE0+v)}function ce(T,v){const k=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&k.__version!==T.version){De(k,T,v);return}t.bindTexture(n.TEXTURE_3D,k.__webglTexture,n.TEXTURE0+v)}function le(T,v){const k=i.get(T);if(T.isCubeDepthTexture!==!0&&T.version>0&&k.__version!==T.version){ze(k,T,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+v)}const Me={[Wo]:n.REPEAT,[Gn]:n.CLAMP_TO_EDGE,[Xo]:n.MIRRORED_REPEAT},Ye={[Nt]:n.NEAREST,[pg]:n.NEAREST_MIPMAP_NEAREST,[Cs]:n.NEAREST_MIPMAP_LINEAR,[kt]:n.LINEAR,[qr]:n.LINEAR_MIPMAP_NEAREST,[Di]:n.LINEAR_MIPMAP_LINEAR},ut={[vg]:n.NEVER,[Sg]:n.ALWAYS,[_g]:n.LESS,[ac]:n.LEQUAL,[bg]:n.EQUAL,[sc]:n.GEQUAL,[yg]:n.GREATER,[xg]:n.NOTEQUAL};function et(T,v){if(v.type===En&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===kt||v.magFilter===qr||v.magFilter===Cs||v.magFilter===Di||v.minFilter===kt||v.minFilter===qr||v.minFilter===Cs||v.minFilter===Di)&&ke("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(T,n.TEXTURE_WRAP_S,Me[v.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,Me[v.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,Me[v.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,Ye[v.magFilter]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,Ye[v.minFilter]),v.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,ut[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Nt||v.minFilter!==Cs&&v.minFilter!==Di||v.type===En&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){const k=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,a.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function K(T,v){let k=!1;T.__webglInit===void 0&&(T.__webglInit=!0,v.addEventListener("dispose",P));const G=v.source;let X=f.get(G);X===void 0&&(X={},f.set(G,X));const oe=z(v);if(oe!==T.__cacheKey){X[oe]===void 0&&(X[oe]={texture:n.createTexture(),usedTimes:0},r.memory.textures++,k=!0),X[oe].usedTimes++;const de=X[T.__cacheKey];de!==void 0&&(X[T.__cacheKey].usedTimes--,de.usedTimes===0&&R(v)),T.__cacheKey=oe,T.__webglTexture=X[oe].texture}return k}function ue(T,v,k){return Math.floor(Math.floor(T/k)/v)}function ae(T,v,k,G){const oe=T.updateRanges;if(oe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,k,G,v.data);else{oe.sort((Pe,ve)=>Pe.start-ve.start);let de=0;for(let Pe=1;Pe<oe.length;Pe++){const ve=oe[de],pe=oe[Pe],Ue=ve.start+ve.count,Be=ue(pe.start,v.width,4),qe=ue(ve.start,v.width,4);pe.start<=Ue+1&&Be===qe&&ue(pe.start+pe.count-1,v.width,4)===Be?ve.count=Math.max(ve.count,pe.start+pe.count-ve.start):(++de,oe[de]=pe)}oe.length=de+1;const j=t.getParameter(n.UNPACK_ROW_LENGTH),J=t.getParameter(n.UNPACK_SKIP_PIXELS),fe=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let Pe=0,ve=oe.length;Pe<ve;Pe++){const pe=oe[Pe],Ue=Math.floor(pe.start/4),Be=Math.ceil(pe.count/4),qe=Ue%v.width,F=Math.floor(Ue/v.width),he=Be,Z=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,qe),t.pixelStorei(n.UNPACK_SKIP_ROWS,F),t.texSubImage2D(n.TEXTURE_2D,0,qe,F,he,Z,k,G,v.data)}T.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,j),t.pixelStorei(n.UNPACK_SKIP_PIXELS,J),t.pixelStorei(n.UNPACK_SKIP_ROWS,fe)}}function De(T,v,k){let G=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(G=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(G=n.TEXTURE_3D);const X=K(T,v),oe=v.source;t.bindTexture(G,T.__webglTexture,n.TEXTURE0+k);const de=i.get(oe);if(oe.version!==de.__version||X===!0){if(t.activeTexture(n.TEXTURE0+k),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){const Z=Qe.getPrimaries(Qe.workingColorSpace),me=v.colorSpace===ui?null:Qe.getPrimaries(v.colorSpace),Se=v.colorSpace===ui||Z===me?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se)}t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let J=m(v.image,!1,a.maxTextureSize);J=ot(v,J);const fe=s.convert(v.format,v.colorSpace),Pe=s.convert(v.type);let ve=b(v.internalFormat,fe,Pe,v.normalized,v.colorSpace,v.isVideoTexture);et(G,v);let pe;const Ue=v.mipmaps,Be=v.isVideoTexture!==!0,qe=de.__version===void 0||X===!0,F=oe.dataReady,he=A(v,J);if(v.isDepthTexture)ve=M(v.format===Ii,v.type),qe&&(Be?t.texStorage2D(n.TEXTURE_2D,1,ve,J.width,J.height):t.texImage2D(n.TEXTURE_2D,0,ve,J.width,J.height,0,fe,Pe,null));else if(v.isDataTexture)if(Ue.length>0){Be&&qe&&t.texStorage2D(n.TEXTURE_2D,he,ve,Ue[0].width,Ue[0].height);for(let Z=0,me=Ue.length;Z<me;Z++)pe=Ue[Z],Be?F&&t.texSubImage2D(n.TEXTURE_2D,Z,0,0,pe.width,pe.height,fe,Pe,pe.data):t.texImage2D(n.TEXTURE_2D,Z,ve,pe.width,pe.height,0,fe,Pe,pe.data);v.generateMipmaps=!1}else Be?(qe&&t.texStorage2D(n.TEXTURE_2D,he,ve,J.width,J.height),F&&ae(v,J,fe,Pe)):t.texImage2D(n.TEXTURE_2D,0,ve,J.width,J.height,0,fe,Pe,J.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Be&&qe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,he,ve,Ue[0].width,Ue[0].height,J.depth);for(let Z=0,me=Ue.length;Z<me;Z++)if(pe=Ue[Z],v.format!==mn)if(fe!==null)if(Be){if(F)if(v.layerUpdates.size>0){const Se=Id(pe.width,pe.height,v.format,v.type);for(const te of v.layerUpdates){const Ce=pe.data.subarray(te*Se/pe.data.BYTES_PER_ELEMENT,(te+1)*Se/pe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,te,pe.width,pe.height,1,fe,Ce)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,pe.width,pe.height,J.depth,fe,pe.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Z,ve,pe.width,pe.height,J.depth,0,pe.data,0,0);else ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Be?F&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Z,0,0,0,pe.width,pe.height,J.depth,fe,Pe,pe.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Z,ve,pe.width,pe.height,J.depth,0,fe,Pe,pe.data)}else{Be&&qe&&t.texStorage2D(n.TEXTURE_2D,he,ve,Ue[0].width,Ue[0].height);for(let Z=0,me=Ue.length;Z<me;Z++)pe=Ue[Z],v.format!==mn?fe!==null?Be?F&&t.compressedTexSubImage2D(n.TEXTURE_2D,Z,0,0,pe.width,pe.height,fe,pe.data):t.compressedTexImage2D(n.TEXTURE_2D,Z,ve,pe.width,pe.height,0,pe.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Be?F&&t.texSubImage2D(n.TEXTURE_2D,Z,0,0,pe.width,pe.height,fe,Pe,pe.data):t.texImage2D(n.TEXTURE_2D,Z,ve,pe.width,pe.height,0,fe,Pe,pe.data)}else if(v.isDataArrayTexture)if(Be){if(qe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,he,ve,J.width,J.height,J.depth),F)if(v.layerUpdates.size>0){const Z=Id(J.width,J.height,v.format,v.type);for(const me of v.layerUpdates){const Se=J.data.subarray(me*Z/J.data.BYTES_PER_ELEMENT,(me+1)*Z/J.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,me,J.width,J.height,1,fe,Pe,Se)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,fe,Pe,J.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ve,J.width,J.height,J.depth,0,fe,Pe,J.data);else if(v.isData3DTexture)Be?(qe&&t.texStorage3D(n.TEXTURE_3D,he,ve,J.width,J.height,J.depth),F&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,fe,Pe,J.data)):t.texImage3D(n.TEXTURE_3D,0,ve,J.width,J.height,J.depth,0,fe,Pe,J.data);else if(v.isFramebufferTexture){if(qe)if(Be)t.texStorage2D(n.TEXTURE_2D,he,ve,J.width,J.height);else{let Z=J.width,me=J.height;for(let Se=0;Se<he;Se++)t.texImage2D(n.TEXTURE_2D,Se,ve,Z,me,0,fe,Pe,null),Z>>=1,me>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){const Z=n.canvas;if(Z.hasAttribute("layoutsubtree")||Z.setAttribute("layoutsubtree","true"),J.parentNode!==Z){Z.appendChild(J),h.add(v),Z.onpaint=me=>{const Se=me.changedElements;for(const te of h)Se.includes(te.image)&&(te.needsUpdate=!0)},Z.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,J);else{const Se=n.RGBA,te=n.RGBA,Ce=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Se,te,Ce,J)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Ue.length>0){if(Be&&qe){const Z=Ke(Ue[0]);t.texStorage2D(n.TEXTURE_2D,he,ve,Z.width,Z.height)}for(let Z=0,me=Ue.length;Z<me;Z++)pe=Ue[Z],Be?F&&t.texSubImage2D(n.TEXTURE_2D,Z,0,0,fe,Pe,pe):t.texImage2D(n.TEXTURE_2D,Z,ve,fe,Pe,pe);v.generateMipmaps=!1}else if(Be){if(qe){const Z=Ke(J);t.texStorage2D(n.TEXTURE_2D,he,ve,Z.width,Z.height)}F&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,fe,Pe,J)}else t.texImage2D(n.TEXTURE_2D,0,ve,fe,Pe,J);p(v)&&w(G),de.__version=oe.version,v.onUpdate&&v.onUpdate(v)}T.__version=v.version}function ze(T,v,k){if(v.image.length!==6)return;const G=K(T,v),X=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+k);const oe=i.get(X);if(X.version!==oe.__version||G===!0){t.activeTexture(n.TEXTURE0+k);const de=Qe.getPrimaries(Qe.workingColorSpace),j=v.colorSpace===ui?null:Qe.getPrimaries(v.colorSpace),J=v.colorSpace===ui||de===j?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);const fe=v.isCompressedTexture||v.image[0].isCompressedTexture,Pe=v.image[0]&&v.image[0].isDataTexture,ve=[];for(let te=0;te<6;te++)!fe&&!Pe?ve[te]=m(v.image[te],!0,a.maxCubemapSize):ve[te]=Pe?v.image[te].image:v.image[te],ve[te]=ot(v,ve[te]);const pe=ve[0],Ue=s.convert(v.format,v.colorSpace),Be=s.convert(v.type),qe=b(v.internalFormat,Ue,Be,v.normalized,v.colorSpace),F=v.isVideoTexture!==!0,he=oe.__version===void 0||G===!0,Z=X.dataReady;let me=A(v,pe);et(n.TEXTURE_CUBE_MAP,v);let Se;if(fe){F&&he&&t.texStorage2D(n.TEXTURE_CUBE_MAP,me,qe,pe.width,pe.height);for(let te=0;te<6;te++){Se=ve[te].mipmaps;for(let Ce=0;Ce<Se.length;Ce++){const Te=Se[Ce];v.format!==mn?Ue!==null?F?Z&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce,0,0,Te.width,Te.height,Ue,Te.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce,qe,Te.width,Te.height,0,Te.data):ke("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?Z&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce,0,0,Te.width,Te.height,Ue,Be,Te.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce,qe,Te.width,Te.height,0,Ue,Be,Te.data)}}}else{if(Se=v.mipmaps,F&&he){Se.length>0&&me++;const te=Ke(ve[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,me,qe,te.width,te.height)}for(let te=0;te<6;te++)if(Pe){F?Z&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,ve[te].width,ve[te].height,Ue,Be,ve[te].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,qe,ve[te].width,ve[te].height,0,Ue,Be,ve[te].data);for(let Ce=0;Ce<Se.length;Ce++){const xt=Se[Ce].image[te].image;F?Z&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce+1,0,0,xt.width,xt.height,Ue,Be,xt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce+1,qe,xt.width,xt.height,0,Ue,Be,xt.data)}}else{F?Z&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,0,0,Ue,Be,ve[te]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,0,qe,Ue,Be,ve[te]);for(let Ce=0;Ce<Se.length;Ce++){const Te=Se[Ce];F?Z&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce+1,0,0,Ue,Be,Te.image[te]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+te,Ce+1,qe,Ue,Be,Te.image[te])}}}p(v)&&w(n.TEXTURE_CUBE_MAP),oe.__version=X.version,v.onUpdate&&v.onUpdate(v)}T.__version=v.version}function Fe(T,v,k,G,X,oe){const de=s.convert(k.format,k.colorSpace),j=s.convert(k.type),J=b(k.internalFormat,de,j,k.normalized,k.colorSpace),fe=i.get(v),Pe=i.get(k);if(Pe.__renderTarget=v,!fe.__hasExternalTextures){const ve=Math.max(1,v.width>>oe),pe=Math.max(1,v.height>>oe);X===n.TEXTURE_3D||X===n.TEXTURE_2D_ARRAY?t.texImage3D(X,oe,J,ve,pe,v.depth,0,de,j,null):t.texImage2D(X,oe,J,ve,pe,0,de,j,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),Ge(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,G,X,Pe.__webglTexture,0,He(v)):(X===n.TEXTURE_2D||X>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&X<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,G,X,Pe.__webglTexture,oe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function st(T,v,k){if(n.bindRenderbuffer(n.RENDERBUFFER,T),v.depthBuffer){const G=v.depthTexture,X=G&&G.isDepthTexture?G.type:null,oe=M(v.stencilBuffer,X),de=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Ge(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,He(v),oe,v.width,v.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,He(v),oe,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,oe,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,de,n.RENDERBUFFER,T)}else{const G=v.textures;for(let X=0;X<G.length;X++){const oe=G[X],de=s.convert(oe.format,oe.colorSpace),j=s.convert(oe.type),J=b(oe.internalFormat,de,j,oe.normalized,oe.colorSpace);Ge(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,He(v),J,v.width,v.height):k?n.renderbufferStorageMultisample(n.RENDERBUFFER,He(v),J,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,J,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ve(T,v,k){const G=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const X=i.get(v.depthTexture);if(X.__renderTarget=v,(!X.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),G){if(X.__webglInit===void 0&&(X.__webglInit=!0,v.depthTexture.addEventListener("dispose",P)),X.__webglTexture===void 0){X.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,X.__webglTexture),et(n.TEXTURE_CUBE_MAP,v.depthTexture);const fe=s.convert(v.depthTexture.format),Pe=s.convert(v.depthTexture.type);let ve;v.depthTexture.format===jn?ve=n.DEPTH_COMPONENT24:v.depthTexture.format===Ii&&(ve=n.DEPTH24_STENCIL8);for(let pe=0;pe<6;pe++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ve,v.width,v.height,0,fe,Pe,null)}}else Y(v.depthTexture,0);const oe=X.__webglTexture,de=He(v),j=G?n.TEXTURE_CUBE_MAP_POSITIVE_X+k:n.TEXTURE_2D,J=v.depthTexture.format===Ii?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===jn)Ge(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,j,oe,0,de):n.framebufferTexture2D(n.FRAMEBUFFER,J,j,oe,0);else if(v.depthTexture.format===Ii)Ge(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,j,oe,0,de):n.framebufferTexture2D(n.FRAMEBUFFER,J,j,oe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ee(T){const v=i.get(T),k=T.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==T.depthTexture){const G=T.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),G){const X=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,G.removeEventListener("dispose",X)};G.addEventListener("dispose",X),v.__depthDisposeCallback=X}v.__boundDepthTexture=G}if(T.depthTexture&&!v.__autoAllocateDepthBuffer)if(k)for(let G=0;G<6;G++)Ve(v.__webglFramebuffer[G],T,G);else{const G=T.texture.mipmaps;G&&G.length>0?Ve(v.__webglFramebuffer[0],T,0):Ve(v.__webglFramebuffer,T,0)}else if(k){v.__webglDepthbuffer=[];for(let G=0;G<6;G++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[G]),v.__webglDepthbuffer[G]===void 0)v.__webglDepthbuffer[G]=n.createRenderbuffer(),st(v.__webglDepthbuffer[G],T,!1);else{const X=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer[G];n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,X,n.RENDERBUFFER,oe)}}else{const G=T.texture.mipmaps;if(G&&G.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),st(v.__webglDepthbuffer,T,!1);else{const X=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,X,n.RENDERBUFFER,oe)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ie(T,v,k){const G=i.get(T);v!==void 0&&Fe(G.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),k!==void 0&&ee(T)}function ne(T){const v=T.texture,k=i.get(T),G=i.get(v);T.addEventListener("dispose",_);const X=T.textures,oe=T.isWebGLCubeRenderTarget===!0,de=X.length>1;if(de||(G.__webglTexture===void 0&&(G.__webglTexture=n.createTexture()),G.__version=v.version,r.memory.textures++),oe){k.__webglFramebuffer=[];for(let j=0;j<6;j++)if(v.mipmaps&&v.mipmaps.length>0){k.__webglFramebuffer[j]=[];for(let J=0;J<v.mipmaps.length;J++)k.__webglFramebuffer[j][J]=n.createFramebuffer()}else k.__webglFramebuffer[j]=n.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){k.__webglFramebuffer=[];for(let j=0;j<v.mipmaps.length;j++)k.__webglFramebuffer[j]=n.createFramebuffer()}else k.__webglFramebuffer=n.createFramebuffer();if(de)for(let j=0,J=X.length;j<J;j++){const fe=i.get(X[j]);fe.__webglTexture===void 0&&(fe.__webglTexture=n.createTexture(),r.memory.textures++)}if(T.samples>0&&Ge(T)===!1){k.__webglMultisampledFramebuffer=n.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let j=0;j<X.length;j++){const J=X[j];k.__webglColorRenderbuffer[j]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,k.__webglColorRenderbuffer[j]);const fe=s.convert(J.format,J.colorSpace),Pe=s.convert(J.type),ve=b(J.internalFormat,fe,Pe,J.normalized,J.colorSpace,T.isXRRenderTarget===!0),pe=He(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,pe,ve,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+j,n.RENDERBUFFER,k.__webglColorRenderbuffer[j])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(k.__webglDepthRenderbuffer=n.createRenderbuffer(),st(k.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(oe){t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture),et(n.TEXTURE_CUBE_MAP,v);for(let j=0;j<6;j++)if(v.mipmaps&&v.mipmaps.length>0)for(let J=0;J<v.mipmaps.length;J++)Fe(k.__webglFramebuffer[j][J],T,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+j,J);else Fe(k.__webglFramebuffer[j],T,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);p(v)&&w(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(de){for(let j=0,J=X.length;j<J;j++){const fe=X[j],Pe=i.get(fe);let ve=n.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ve=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ve,Pe.__webglTexture),et(ve,fe),Fe(k.__webglFramebuffer,T,fe,n.COLOR_ATTACHMENT0+j,ve,0),p(fe)&&w(ve)}t.unbindTexture()}else{let j=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(j=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(j,G.__webglTexture),et(j,v),v.mipmaps&&v.mipmaps.length>0)for(let J=0;J<v.mipmaps.length;J++)Fe(k.__webglFramebuffer[J],T,v,n.COLOR_ATTACHMENT0,j,J);else Fe(k.__webglFramebuffer,T,v,n.COLOR_ATTACHMENT0,j,0);p(v)&&w(j),t.unbindTexture()}T.depthBuffer&&ee(T)}function be(T){const v=T.textures;for(let k=0,G=v.length;k<G;k++){const X=v[k];if(p(X)){const oe=E(T),de=i.get(X).__webglTexture;t.bindTexture(oe,de),w(oe),t.unbindTexture()}}}const ge=[],Oe=[];function Re(T){if(T.samples>0){if(Ge(T)===!1){const v=T.textures,k=T.width,G=T.height;let X=n.COLOR_BUFFER_BIT;const oe=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=i.get(T),j=v.length>1;if(j)for(let fe=0;fe<v.length;fe++)t.bindFramebuffer(n.FRAMEBUFFER,de.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+fe,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,de.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+fe,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer);const J=T.texture.mipmaps;J&&J.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,de.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let fe=0;fe<v.length;fe++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(X|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(X|=n.STENCIL_BUFFER_BIT)),j){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,de.__webglColorRenderbuffer[fe]);const Pe=i.get(v[fe]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Pe,0)}n.blitFramebuffer(0,0,k,G,0,0,k,G,X,n.NEAREST),l===!0&&(ge.length=0,Oe.length=0,ge.push(n.COLOR_ATTACHMENT0+fe),T.depthBuffer&&T.resolveDepthBuffer===!1&&(ge.push(oe),Oe.push(oe),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Oe)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ge))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),j)for(let fe=0;fe<v.length;fe++){t.bindFramebuffer(n.FRAMEBUFFER,de.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+fe,n.RENDERBUFFER,de.__webglColorRenderbuffer[fe]);const Pe=i.get(v[fe]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,de.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+fe,n.TEXTURE_2D,Pe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const v=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function He(T){return Math.min(a.maxSamples,T.samples)}function Ge(T){const v=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function I(T){const v=r.render.frame;d.get(T)!==v&&(d.set(T,v),T.update())}function ot(T,v){const k=T.colorSpace,G=T.format,X=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||k!==gr&&k!==ui&&(Qe.getTransfer(k)===rt?(G!==mn||X!==Qt)&&ke("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Je("WebGLTextures: Unsupported texture color space:",k)),v}function Ke(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=W,this.resetTextureUnits=O,this.getTextureUnits=$,this.setTextureUnits=U,this.setTexture2D=Y,this.setTexture2DArray=Q,this.setTexture3D=ce,this.setTextureCube=le,this.rebindTextures=ie,this.setupRenderTarget=ne,this.updateRenderTargetMipmap=be,this.updateMultisampleRenderTarget=Re,this.setupDepthRenderbuffer=ee,this.setupFrameBufferTexture=Fe,this.useMultisampledRTT=Ge,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Dx(n,e){function t(i,a=ui){let s;const r=Qe.getTransfer(a);if(i===Qt)return n.UNSIGNED_BYTE;if(i===Ql)return n.UNSIGNED_SHORT_4_4_4_4;if(i===ec)return n.UNSIGNED_SHORT_5_5_5_1;if(i===vh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===_h)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===mh)return n.BYTE;if(i===gh)return n.SHORT;if(i===os)return n.UNSIGNED_SHORT;if(i===Jl)return n.INT;if(i===Ln)return n.UNSIGNED_INT;if(i===En)return n.FLOAT;if(i===Xn)return n.HALF_FLOAT;if(i===bh)return n.ALPHA;if(i===yh)return n.RGB;if(i===mn)return n.RGBA;if(i===jn)return n.DEPTH_COMPONENT;if(i===Ii)return n.DEPTH_STENCIL;if(i===xh)return n.RED;if(i===tc)return n.RED_INTEGER;if(i===Hi)return n.RG;if(i===nc)return n.RG_INTEGER;if(i===ic)return n.RGBA_INTEGER;if(i===nr||i===ir||i===ar||i===sr)if(r===rt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===nr)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ir)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ar)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===sr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===nr)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ir)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ar)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===sr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===jo||i===Yo||i===Zo||i===Ko)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===jo)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Yo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Zo)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ko)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Jo||i===Qo||i===el||i===tl||i===nl||i===pr||i===il)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Jo||i===Qo)return r===rt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===el)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===tl)return s.COMPRESSED_R11_EAC;if(i===nl)return s.COMPRESSED_SIGNED_R11_EAC;if(i===pr)return s.COMPRESSED_RG11_EAC;if(i===il)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===al||i===sl||i===rl||i===ol||i===ll||i===cl||i===dl||i===ul||i===hl||i===fl||i===pl||i===ml||i===gl||i===vl)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===al)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===sl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===rl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ol)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ll)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===cl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===dl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ul)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===hl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===fl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===pl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ml)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===gl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===vl)return r===rt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===_l||i===bl||i===yl)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===_l)return r===rt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===bl)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===yl)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===xl||i===Sl||i===mr||i===Ml)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===xl)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Sl)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===mr)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ml)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ls?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}const Ix=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nx=`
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

}`;class Ux{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const i=new Rh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,i=new Dn({vertexShader:Ix,fragmentShader:Nx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gt(new Lr(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Fx extends yi{constructor(e,t){super();const i=this;let a=null,s=1,r=null,o="local-floor",l=1,c=null,d=null,h=null,u=null,f=null,g=null;const x=typeof XRWebGLBinding<"u",m=new Ux,p={},w=t.getContextAttributes();let E=null,b=null;const M=[],A=[],P=new se;let _=null;const S=new on;S.viewport=new _t;const R=new on;R.viewport=new _t;const C=[S,R],D=new Gv;let O=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ue=M[K];return ue===void 0&&(ue=new Jr,M[K]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(K){let ue=M[K];return ue===void 0&&(ue=new Jr,M[K]=ue),ue.getGripSpace()},this.getHand=function(K){let ue=M[K];return ue===void 0&&(ue=new Jr,M[K]=ue),ue.getHandSpace()};function U(K){const ue=A.indexOf(K.inputSource);if(ue===-1)return;const ae=M[ue];ae!==void 0&&(ae.update(K.inputSource,K.frame,c||r),ae.dispatchEvent({type:K.type,data:K.inputSource}))}function W(){a.removeEventListener("select",U),a.removeEventListener("selectstart",U),a.removeEventListener("selectend",U),a.removeEventListener("squeeze",U),a.removeEventListener("squeezestart",U),a.removeEventListener("squeezeend",U),a.removeEventListener("end",W),a.removeEventListener("inputsourceschange",z);for(let K=0;K<M.length;K++){const ue=A[K];ue!==null&&(A[K]=null,M[K].disconnect(ue))}O=null,$=null,m.reset();for(const K in p)delete p[K];e.setRenderTarget(E),f=null,u=null,h=null,a=null,b=null,et.stop(),i.isPresenting=!1,e.setPixelRatio(_),e.setSize(P.width,P.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,i.isPresenting===!0&&ke("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&ke("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(a,t)),h},this.getFrame=function(){return g},this.getSession=function(){return a},this.setSession=async function(K){if(a=K,a!==null){if(E=e.getRenderTarget(),a.addEventListener("select",U),a.addEventListener("selectstart",U),a.addEventListener("selectend",U),a.addEventListener("squeeze",U),a.addEventListener("squeezestart",U),a.addEventListener("squeezeend",U),a.addEventListener("end",W),a.addEventListener("inputsourceschange",z),w.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(P),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let ae=null,De=null,ze=null;w.depth&&(ze=w.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ae=w.stencil?Ii:jn,De=w.stencil?ls:Ln);const Fe={colorFormat:t.RGBA8,depthFormat:ze,scaleFactor:s};h=this.getBinding(),u=h.createProjectionLayer(Fe),a.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),b=new wn(u.textureWidth,u.textureHeight,{format:mn,type:Qt,depthTexture:new La(u.textureWidth,u.textureHeight,De,void 0,void 0,void 0,void 0,void 0,void 0,ae),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const ae={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(a,t,ae),a.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new wn(f.framebufferWidth,f.framebufferHeight,{format:mn,type:Qt,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await a.requestReferenceSpace(o),et.setContext(a),et.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(a!==null)return a.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function z(K){for(let ue=0;ue<K.removed.length;ue++){const ae=K.removed[ue],De=A.indexOf(ae);De>=0&&(A[De]=null,M[De].disconnect(ae))}for(let ue=0;ue<K.added.length;ue++){const ae=K.added[ue];let De=A.indexOf(ae);if(De===-1){for(let Fe=0;Fe<M.length;Fe++)if(Fe>=A.length){A.push(ae),De=Fe;break}else if(A[Fe]===null){A[Fe]=ae,De=Fe;break}if(De===-1)break}const ze=M[De];ze&&ze.connect(ae)}}const Y=new N,Q=new N;function ce(K,ue,ae){Y.setFromMatrixPosition(ue.matrixWorld),Q.setFromMatrixPosition(ae.matrixWorld);const De=Y.distanceTo(Q),ze=ue.projectionMatrix.elements,Fe=ae.projectionMatrix.elements,st=ze[14]/(ze[10]-1),Ve=ze[14]/(ze[10]+1),ee=(ze[9]+1)/ze[5],ie=(ze[9]-1)/ze[5],ne=(ze[8]-1)/ze[0],be=(Fe[8]+1)/Fe[0],ge=st*ne,Oe=st*be,Re=De/(-ne+be),He=Re*-ne;if(ue.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(He),K.translateZ(Re),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),ze[10]===-1)K.projectionMatrix.copy(ue.projectionMatrix),K.projectionMatrixInverse.copy(ue.projectionMatrixInverse);else{const Ge=st+Re,I=Ve+Re,ot=ge-He,Ke=Oe+(De-He),T=ee*Ve/I*Ge,v=ie*Ve/I*Ge;K.projectionMatrix.makePerspective(ot,Ke,T,v,Ge,I),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function le(K,ue){ue===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ue.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(a===null)return;let ue=K.near,ae=K.far;m.texture!==null&&(m.depthNear>0&&(ue=m.depthNear),m.depthFar>0&&(ae=m.depthFar)),D.near=R.near=S.near=ue,D.far=R.far=S.far=ae,(O!==D.near||$!==D.far)&&(a.updateRenderState({depthNear:D.near,depthFar:D.far}),O=D.near,$=D.far),D.layers.mask=K.layers.mask|6,S.layers.mask=D.layers.mask&-5,R.layers.mask=D.layers.mask&-3;const De=K.parent,ze=D.cameras;le(D,De);for(let Fe=0;Fe<ze.length;Fe++)le(ze[Fe],De);ze.length===2?ce(D,S,R):D.projectionMatrix.copy(S.projectionMatrix),Me(K,D,De)};function Me(K,ue,ae){ae===null?K.matrix.copy(ue.matrixWorld):(K.matrix.copy(ae.matrixWorld),K.matrix.invert(),K.matrix.multiply(ue.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ue.projectionMatrix),K.projectionMatrixInverse.copy(ue.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Al*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(K){l=K,u!==null&&(u.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(K){return p[K]};let Ye=null;function ut(K,ue){if(d=ue.getViewerPose(c||r),g=ue,d!==null){const ae=d.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let De=!1;ae.length!==D.cameras.length&&(D.cameras.length=0,De=!0);for(let Ve=0;Ve<ae.length;Ve++){const ee=ae[Ve];let ie=null;if(f!==null)ie=f.getViewport(ee);else{const be=h.getViewSubImage(u,ee);ie=be.viewport,Ve===0&&(e.setRenderTargetTextures(b,be.colorTexture,be.depthStencilTexture),e.setRenderTarget(b))}let ne=C[Ve];ne===void 0&&(ne=new on,ne.layers.enable(Ve),ne.viewport=new _t,C[Ve]=ne),ne.matrix.fromArray(ee.transform.matrix),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.projectionMatrix.fromArray(ee.projectionMatrix),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert(),ne.viewport.set(ie.x,ie.y,ie.width,ie.height),Ve===0&&(D.matrix.copy(ne.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),De===!0&&D.cameras.push(ne)}const ze=a.enabledFeatures;if(ze&&ze.includes("depth-sensing")&&a.depthUsage=="gpu-optimized"&&x){h=i.getBinding();const Ve=h.getDepthInformation(ae[0]);Ve&&Ve.isValid&&Ve.texture&&m.init(Ve,a.renderState)}if(ze&&ze.includes("camera-access")&&x){e.state.unbindTexture(),h=i.getBinding();for(let Ve=0;Ve<ae.length;Ve++){const ee=ae[Ve].camera;if(ee){let ie=p[ee];ie||(ie=new Rh,p[ee]=ie);const ne=h.getCameraImage(ee);ie.sourceTexture=ne}}}}for(let ae=0;ae<M.length;ae++){const De=A[ae],ze=M[ae];De!==null&&ze!==void 0&&ze.update(De,ue,c||r)}Ye&&Ye(K,ue),ue.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ue}),g=null}const et=new Gh;et.setAnimationLoop(ut),this.setAnimationLoop=function(K){Ye=K},this.dispose=function(){}}}const Ox=new vt,Zh=new $e;Zh.set(-1,0,0,0,1,0,0,0,1);function Bx(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,kh(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function a(m,p,w,E,b){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?s(m,p):p.isMeshLambertMaterial?(s(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(s(m,p),h(m,p)):p.isMeshPhongMaterial?(s(m,p),d(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(s(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,b)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),x(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(r(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,w,E):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===qt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===qt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const w=e.get(p),E=w.envMap,b=w.envMapRotation;E&&(m.envMap.value=E,m.envMapRotation.value.setFromMatrix4(Ox.makeRotationFromEuler(b)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Zh),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function r(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,w,E){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*w,m.scale.value=E*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,w){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=w.texture,m.transmissionSamplerSize.value.set(w.width,w.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){const w=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(w.matrixWorld),m.nearDistance.value=w.shadow.camera.near,m.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function kx(n,e,t,i){let a={},s={},r=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,M){const A=M.program;i.uniformBlockBinding(b,A)}function c(b,M){let A=a[b.id];A===void 0&&(m(b),A=d(b),a[b.id]=A,b.addEventListener("dispose",w));const P=M.program;i.updateUBOMapping(b,P);const _=e.render.frame;s[b.id]!==_&&(u(b),s[b.id]=_)}function d(b){const M=h();b.__bindingPointIndex=M;const A=n.createBuffer(),P=b.__size,_=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,A),n.bufferData(n.UNIFORM_BUFFER,P,_),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,M,A),A}function h(){for(let b=0;b<o;b++)if(r.indexOf(b)===-1)return r.push(b),b;return Je("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(b){const M=a[b.id],A=b.uniforms,P=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,M);for(let _=0,S=A.length;_<S;_++){const R=A[_];if(Array.isArray(R))for(let C=0,D=R.length;C<D;C++)f(R[C],_,C,P);else f(R,_,0,P)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(b,M,A,P){if(x(b,M,A,P)===!0){const _=b.__offset,S=b.value;if(Array.isArray(S)){let R=0;for(let C=0;C<S.length;C++){const D=S[C],O=p(D);g(D,b.__data,R),typeof D!="number"&&typeof D!="boolean"&&!D.isMatrix3&&!ArrayBuffer.isView(D)&&(R+=O.storage/Float32Array.BYTES_PER_ELEMENT)}}else g(S,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,_,b.__data)}}function g(b,M,A){typeof b=="number"||typeof b=="boolean"?M[0]=b:b.isMatrix3?(M[0]=b.elements[0],M[1]=b.elements[1],M[2]=b.elements[2],M[3]=0,M[4]=b.elements[3],M[5]=b.elements[4],M[6]=b.elements[5],M[7]=0,M[8]=b.elements[6],M[9]=b.elements[7],M[10]=b.elements[8],M[11]=0):ArrayBuffer.isView(b)?M.set(new b.constructor(b.buffer,b.byteOffset,M.length)):b.toArray(M,A)}function x(b,M,A,P){const _=b.value,S=M+"_"+A;if(P[S]===void 0)return typeof _=="number"||typeof _=="boolean"?P[S]=_:ArrayBuffer.isView(_)?P[S]=_.slice():P[S]=_.clone(),!0;{const R=P[S];if(typeof _=="number"||typeof _=="boolean"){if(R!==_)return P[S]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(R.equals(_)===!1)return R.copy(_),!0}}return!1}function m(b){const M=b.uniforms;let A=0;const P=16;for(let S=0,R=M.length;S<R;S++){const C=Array.isArray(M[S])?M[S]:[M[S]];for(let D=0,O=C.length;D<O;D++){const $=C[D],U=Array.isArray($.value)?$.value:[$.value];for(let W=0,z=U.length;W<z;W++){const Y=U[W],Q=p(Y),ce=A%P,le=ce%Q.boundary,Me=ce+le;A+=le,Me!==0&&P-Me<Q.storage&&(A+=P-Me),$.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),$.__offset=A,A+=Q.storage}}}const _=A%P;return _>0&&(A+=P-_),b.__size=A,b.__cache={},this}function p(b){const M={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(M.boundary=4,M.storage=4):b.isVector2?(M.boundary=8,M.storage=8):b.isVector3||b.isColor?(M.boundary=16,M.storage=12):b.isVector4?(M.boundary=16,M.storage=16):b.isMatrix3?(M.boundary=48,M.storage=48):b.isMatrix4?(M.boundary=64,M.storage=64):b.isTexture?ke("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(M.boundary=16,M.storage=b.byteLength):ke("WebGLRenderer: Unsupported uniform value type.",b),M}function w(b){const M=b.target;M.removeEventListener("dispose",w);const A=r.indexOf(M.__bindingPointIndex);r.splice(A,1),n.deleteBuffer(a[M.id]),delete a[M.id],delete s[M.id]}function E(){for(const b in a)n.deleteBuffer(a[b]);r=[],a={},s={}}return{bind:l,update:c,dispose:E}}const zx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let yn=null;function Hx(){return yn===null&&(yn=new jg(zx,16,16,Hi,Xn),yn.name="DFG_LUT",yn.minFilter=kt,yn.magFilter=kt,yn.wrapS=Gn,yn.wrapT=Gn,yn.generateMipmaps=!1,yn.needsUpdate=!0),yn}class Vx{constructor(e={}){const{canvas:t=Eg(),context:i=null,depth:a=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:f=Qt}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=r;const x=f,m=new Set([ic,nc,tc]),p=new Set([Qt,Ln,os,ls,Ql,ec]),w=new Uint32Array(4),E=new Int32Array(4),b=new N;let M=null,A=null;const P=[],_=[];let S=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Tn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const R=this;let C=!1,D=null,O=null,$=null,U=null;this._outputColorSpace=rn;let W=0,z=0,Y=null,Q=-1,ce=null;const le=new _t,Me=new _t;let Ye=null;const ut=new at(0);let et=0,K=t.width,ue=t.height,ae=1,De=null,ze=null;const Fe=new _t(0,0,K,ue),st=new _t(0,0,K,ue);let Ve=!1;const ee=new dc;let ie=!1,ne=!1;const be=new vt,ge=new N,Oe=new _t,Re={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let He=!1;function Ge(){return Y===null?ae:1}let I=i;function ot(y,B){return t.getContext(y,B)}try{const y={alpha:!0,depth:a,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Kl}`),t.addEventListener("webglcontextlost",xt,!1),t.addEventListener("webglcontextrestored",pt,!1),t.addEventListener("webglcontextcreationerror",gn,!1),I===null){const B="webgl2";if(I=ot(B,y),I===null)throw ot(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}}catch(y){throw Je("WebGLRenderer: "+y.message),y}let Ke,T,v,k,G,X,oe,de,j,J,fe,Pe,ve,pe,Ue,Be,qe,F,he,Z,me,Se,te;function Ce(){Ke=new Hb(I),Ke.init(),me=new Dx(I,Ke),T=new Ib(I,Ke,e,me),v=new Px(I,Ke),T.reversedDepthBuffer&&u&&v.buffers.depth.setReversed(!0),O=I.createFramebuffer(),$=I.createFramebuffer(),U=I.createFramebuffer(),k=new $b(I),G=new gx,X=new Lx(I,Ke,v,G,T,me,k),oe=new zb(R),de=new jv(I),Se=new Lb(I,de),j=new Vb(I,de,k,Se),J=new Wb(I,j,de,Se,k),F=new qb(I,T,X),Ue=new Nb(G),fe=new mx(R,oe,Ke,T,Se,Ue),Pe=new Bx(R,G),ve=new _x,pe=new Ex(Ke),qe=new Pb(R,oe,v,J,g,l),Be=new Rx(R,J,T),te=new kx(I,k,T,v),he=new Db(I,Ke,k),Z=new Gb(I,Ke,k),k.programs=fe.programs,R.capabilities=T,R.extensions=Ke,R.properties=G,R.renderLists=ve,R.shadowMap=Be,R.state=v,R.info=k}Ce(),x!==Qt&&(S=new jb(x,t.width,t.height,o,a,s));const Te=new Fx(R,I);this.xr=Te,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const y=Ke.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=Ke.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return ae},this.setPixelRatio=function(y){y!==void 0&&(ae=y,this.setSize(K,ue,!1))},this.getSize=function(y){return y.set(K,ue)},this.setSize=function(y,B,q=!0){if(Te.isPresenting){ke("WebGLRenderer: Can't change size while VR device is presenting.");return}K=y,ue=B,t.width=Math.floor(y*ae),t.height=Math.floor(B*ae),q===!0&&(t.style.width=y+"px",t.style.height=B+"px"),S!==null&&S.setSize(t.width,t.height),this.setViewport(0,0,y,B)},this.getDrawingBufferSize=function(y){return y.set(K*ae,ue*ae).floor()},this.setDrawingBufferSize=function(y,B,q){K=y,ue=B,ae=q,t.width=Math.floor(y*q),t.height=Math.floor(B*q),this.setViewport(0,0,y,B)},this.setEffects=function(y){if(x===Qt){Je("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let B=0;B<y.length;B++)if(y[B].isOutputPass===!0){ke("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}S.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(le)},this.getViewport=function(y){return y.copy(Fe)},this.setViewport=function(y,B,q,H){y.isVector4?Fe.set(y.x,y.y,y.z,y.w):Fe.set(y,B,q,H),v.viewport(le.copy(Fe).multiplyScalar(ae).round())},this.getScissor=function(y){return y.copy(st)},this.setScissor=function(y,B,q,H){y.isVector4?st.set(y.x,y.y,y.z,y.w):st.set(y,B,q,H),v.scissor(Me.copy(st).multiplyScalar(ae).round())},this.getScissorTest=function(){return Ve},this.setScissorTest=function(y){v.setScissorTest(Ve=y)},this.setOpaqueSort=function(y){De=y},this.setTransparentSort=function(y){ze=y},this.getClearColor=function(y){return y.copy(qe.getClearColor())},this.setClearColor=function(){qe.setClearColor(...arguments)},this.getClearAlpha=function(){return qe.getClearAlpha()},this.setClearAlpha=function(){qe.setClearAlpha(...arguments)},this.clear=function(y=!0,B=!0,q=!0){let H=0;if(y){let V=!1;if(Y!==null){const xe=Y.texture.format;V=m.has(xe)}if(V){const xe=Y.texture.type,Ae=p.has(xe),ye=qe.getClearColor(),we=qe.getClearAlpha(),Le=ye.r,We=ye.g,Ze=ye.b;Ae?(w[0]=Le,w[1]=We,w[2]=Ze,w[3]=we,I.clearBufferuiv(I.COLOR,0,w)):(E[0]=Le,E[1]=We,E[2]=Ze,E[3]=we,I.clearBufferiv(I.COLOR,0,E))}else H|=I.COLOR_BUFFER_BIT}B&&(H|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(H|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&I.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),D=y},this.dispose=function(){t.removeEventListener("webglcontextlost",xt,!1),t.removeEventListener("webglcontextrestored",pt,!1),t.removeEventListener("webglcontextcreationerror",gn,!1),qe.dispose(),ve.dispose(),pe.dispose(),G.dispose(),oe.dispose(),J.dispose(),Se.dispose(),te.dispose(),fe.dispose(),Te.dispose(),Te.removeEventListener("sessionstart",Tc),Te.removeEventListener("sessionend",wc),xi.stop()};function xt(y){y.preventDefault(),td("WebGLRenderer: Context Lost."),C=!0}function pt(){td("WebGLRenderer: Context Restored."),C=!1;const y=k.autoReset,B=Be.enabled,q=Be.autoUpdate,H=Be.needsUpdate,V=Be.type;Ce(),k.autoReset=y,Be.enabled=B,Be.autoUpdate=q,Be.needsUpdate=H,Be.type=V}function gn(y){Je("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function vn(y){const B=y.target;B.removeEventListener("dispose",vn),of(B)}function of(y){lf(y),G.remove(y)}function lf(y){const B=G.get(y).programs;B!==void 0&&(B.forEach(function(q){fe.releaseProgram(q)}),y.isShaderMaterial&&fe.releaseShaderCache(y))}this.renderBufferDirect=function(y,B,q,H,V,xe){B===null&&(B=Re);const Ae=V.isMesh&&V.matrixWorld.determinantAffine()<0,ye=uf(y,B,q,H,V);v.setMaterial(H,Ae);let we=q.index,Le=1;if(H.wireframe===!0){if(we=j.getWireframeAttribute(q),we===void 0)return;Le=2}const We=q.drawRange,Ze=q.attributes.position;let Ie=We.start*Le,lt=(We.start+We.count)*Le;xe!==null&&(Ie=Math.max(Ie,xe.start*Le),lt=Math.min(lt,(xe.start+xe.count)*Le)),we!==null?(Ie=Math.max(Ie,0),lt=Math.min(lt,we.count)):Ze!=null&&(Ie=Math.max(Ie,0),lt=Math.min(lt,Ze.count));const Mt=lt-Ie;if(Mt<0||Mt===1/0)return;Se.setup(V,H,ye,q,we);let St,ht=he;if(we!==null&&(St=de.get(we),ht=Z,ht.setIndex(St)),V.isMesh)H.wireframe===!0?(v.setLineWidth(H.wireframeLinewidth*Ge()),ht.setMode(I.LINES)):ht.setMode(I.TRIANGLES);else if(V.isLine){let Ut=H.linewidth;Ut===void 0&&(Ut=1),v.setLineWidth(Ut*Ge()),V.isLineSegments?ht.setMode(I.LINES):V.isLineLoop?ht.setMode(I.LINE_LOOP):ht.setMode(I.LINE_STRIP)}else V.isPoints?ht.setMode(I.POINTS):V.isSprite&&ht.setMode(I.TRIANGLES);if(V.isBatchedMesh)if(Ke.get("WEBGL_multi_draw"))ht.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{const Ut=V._multiDrawStarts,Ee=V._multiDrawCounts,Zt=V._multiDrawCount,nt=we?de.get(we).bytesPerElement:1,nn=G.get(H).currentProgram.getUniforms();for(let _n=0;_n<Zt;_n++)nn.setValue(I,"_gl_DrawID",_n),ht.render(Ut[_n]/nt,Ee[_n])}else if(V.isInstancedMesh)ht.renderInstances(Ie,Mt,V.count);else if(q.isInstancedBufferGeometry){const Ut=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Ee=Math.min(q.instanceCount,Ut);ht.renderInstances(Ie,Mt,Ee)}else ht.render(Ie,Mt)};function Ac(y,B,q){y.transparent===!0&&y.side===Mn&&y.forceSinglePass===!1?(y.side=qt,y.needsUpdate=!0,As(y,B,q),y.side=vi,y.needsUpdate=!0,As(y,B,q),y.side=Mn):As(y,B,q)}this.compile=function(y,B,q=null){q===null&&(q=y),A=pe.get(q),A.init(B),_.push(A),q.traverseVisible(function(V){V.isLight&&V.layers.test(B.layers)&&(A.pushLight(V),V.castShadow&&A.pushShadow(V))}),y!==q&&y.traverseVisible(function(V){V.isLight&&V.layers.test(B.layers)&&(A.pushLight(V),V.castShadow&&A.pushShadow(V))}),A.setupLights();const H=new Set;return y.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;const xe=V.material;if(xe)if(Array.isArray(xe))for(let Ae=0;Ae<xe.length;Ae++){const ye=xe[Ae];Ac(ye,q,V),H.add(ye)}else Ac(xe,q,V),H.add(xe)}),A=_.pop(),H},this.compileAsync=function(y,B,q=null){const H=this.compile(y,B,q);return new Promise(V=>{function xe(){if(H.forEach(function(Ae){G.get(Ae).currentProgram.isReady()&&H.delete(Ae)}),H.size===0){V(y);return}setTimeout(xe,10)}Ke.get("KHR_parallel_shader_compile")!==null?xe():setTimeout(xe,10)})};let Br=null;function cf(y){Br&&Br(y)}function Tc(){xi.stop()}function wc(){xi.start()}const xi=new Gh;xi.setAnimationLoop(cf),typeof self<"u"&&xi.setContext(self),this.setAnimationLoop=function(y){Br=y,Te.setAnimationLoop(y),y===null?xi.stop():xi.start()},Te.addEventListener("sessionstart",Tc),Te.addEventListener("sessionend",wc),this.render=function(y,B){if(B!==void 0&&B.isCamera!==!0){Je("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;D!==null&&D.renderStart(y,B);const q=Te.enabled===!0&&Te.isPresenting===!0,H=S!==null&&(Y===null||q)&&S.begin(R,Y);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Te.enabled===!0&&Te.isPresenting===!0&&(S===null||S.isCompositing()===!1)&&(Te.cameraAutoUpdate===!0&&Te.updateCamera(B),B=Te.getCamera()),y.isScene===!0&&y.onBeforeRender(R,y,B,Y),A=pe.get(y,_.length),A.init(B),A.state.textureUnits=X.getTextureUnits(),_.push(A),be.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),ee.setFromProjectionMatrix(be,An,B.reversedDepth),ne=this.localClippingEnabled,ie=Ue.init(this.clippingPlanes,ne),M=ve.get(y,P.length),M.init(),P.push(M),Te.enabled===!0&&Te.isPresenting===!0){const Ae=R.xr.getDepthSensingMesh();Ae!==null&&kr(Ae,B,-1/0,R.sortObjects)}kr(y,B,0,R.sortObjects),M.finish(),R.sortObjects===!0&&M.sort(De,ze,B.reversedDepth),He=Te.enabled===!1||Te.isPresenting===!1||Te.hasDepthSensing()===!1,He&&qe.addToRenderList(M,y),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),ie===!0&&Ue.beginShadows();const V=A.state.shadowsArray;if(Be.render(V,y,B),ie===!0&&Ue.endShadows(),(H&&S.hasRenderPass())===!1){const Ae=M.opaque,ye=M.transmissive;if(A.setupLights(),B.isArrayCamera){const we=B.cameras;if(ye.length>0)for(let Le=0,We=we.length;Le<We;Le++){const Ze=we[Le];Rc(Ae,ye,y,Ze)}He&&qe.render(y);for(let Le=0,We=we.length;Le<We;Le++){const Ze=we[Le];Cc(M,y,Ze,Ze.viewport)}}else ye.length>0&&Rc(Ae,ye,y,B),He&&qe.render(y),Cc(M,y,B)}Y!==null&&z===0&&(X.updateMultisampleRenderTarget(Y),X.updateRenderTargetMipmap(Y)),H&&S.end(R),y.isScene===!0&&y.onAfterRender(R,y,B),Se.resetDefaultState(),Q=-1,ce=null,_.pop(),_.length>0?(A=_[_.length-1],X.setTextureUnits(A.state.textureUnits),ie===!0&&Ue.setGlobalState(R.clippingPlanes,A.state.camera)):A=null,P.pop(),P.length>0?M=P[P.length-1]:M=null,D!==null&&D.renderEnd()};function kr(y,B,q,H){if(y.visible===!1)return;if(y.layers.test(B.layers)){if(y.isGroup)q=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(B);else if(y.isLightProbeGrid)A.pushLightProbeGrid(y);else if(y.isLight)A.pushLight(y),y.castShadow&&A.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||ee.intersectsSprite(y)){H&&Oe.setFromMatrixPosition(y.matrixWorld).applyMatrix4(be);const Ae=J.update(y),ye=y.material;ye.visible&&M.push(y,Ae,ye,q,Oe.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||ee.intersectsObject(y))){const Ae=J.update(y),ye=y.material;if(H&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Oe.copy(y.boundingSphere.center)):(Ae.boundingSphere===null&&Ae.computeBoundingSphere(),Oe.copy(Ae.boundingSphere.center)),Oe.applyMatrix4(y.matrixWorld).applyMatrix4(be)),Array.isArray(ye)){const we=Ae.groups;for(let Le=0,We=we.length;Le<We;Le++){const Ze=we[Le],Ie=ye[Ze.materialIndex];Ie&&Ie.visible&&M.push(y,Ae,Ie,q,Oe.z,Ze)}}else ye.visible&&M.push(y,Ae,ye,q,Oe.z,null)}}const xe=y.children;for(let Ae=0,ye=xe.length;Ae<ye;Ae++)kr(xe[Ae],B,q,H)}function Cc(y,B,q,H){const{opaque:V,transmissive:xe,transparent:Ae}=y;A.setupLightsView(q),ie===!0&&Ue.setGlobalState(R.clippingPlanes,q),H&&v.viewport(le.copy(H)),V.length>0&&Es(V,B,q),xe.length>0&&Es(xe,B,q),Ae.length>0&&Es(Ae,B,q),v.buffers.depth.setTest(!0),v.buffers.depth.setMask(!0),v.buffers.color.setMask(!0),v.setPolygonOffset(!1)}function Rc(y,B,q,H){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[H.id]===void 0){const Ie=Ke.has("EXT_color_buffer_half_float")||Ke.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[H.id]=new wn(1,1,{generateMipmaps:!0,type:Ie?Xn:Qt,minFilter:Di,samples:Math.max(4,T.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qe.workingColorSpace})}const xe=A.state.transmissionRenderTarget[H.id],Ae=H.viewport||le;xe.setSize(Ae.z*R.transmissionResolutionScale,Ae.w*R.transmissionResolutionScale);const ye=R.getRenderTarget(),we=R.getActiveCubeFace(),Le=R.getActiveMipmapLevel();R.setRenderTarget(xe),R.getClearColor(ut),et=R.getClearAlpha(),et<1&&R.setClearColor(16777215,.5),R.clear(),He&&qe.render(q);const We=R.toneMapping;R.toneMapping=Tn;const Ze=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),A.setupLightsView(H),ie===!0&&Ue.setGlobalState(R.clippingPlanes,H),Es(y,q,H),X.updateMultisampleRenderTarget(xe),X.updateRenderTargetMipmap(xe),Ke.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let lt=0,Mt=B.length;lt<Mt;lt++){const St=B[lt],{object:ht,geometry:Ut,material:Ee,group:Zt}=St;if(Ee.side===Mn&&ht.layers.test(H.layers)){const nt=Ee.side;Ee.side=qt,Ee.needsUpdate=!0,Pc(ht,q,H,Ut,Ee,Zt),Ee.side=nt,Ee.needsUpdate=!0,Ie=!0}}Ie===!0&&(X.updateMultisampleRenderTarget(xe),X.updateRenderTargetMipmap(xe))}R.setRenderTarget(ye,we,Le),R.setClearColor(ut,et),Ze!==void 0&&(H.viewport=Ze),R.toneMapping=We}function Es(y,B,q){const H=B.isScene===!0?B.overrideMaterial:null;for(let V=0,xe=y.length;V<xe;V++){const Ae=y[V],{object:ye,geometry:we,group:Le}=Ae;let We=Ae.material;We.allowOverride===!0&&H!==null&&(We=H),ye.layers.test(q.layers)&&Pc(ye,B,q,we,We,Le)}}function Pc(y,B,q,H,V,xe){y.onBeforeRender(R,B,q,H,V,xe),y.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),V.onBeforeRender(R,B,q,H,y,xe),V.transparent===!0&&V.side===Mn&&V.forceSinglePass===!1?(V.side=qt,V.needsUpdate=!0,R.renderBufferDirect(q,B,H,V,y,xe),V.side=vi,V.needsUpdate=!0,R.renderBufferDirect(q,B,H,V,y,xe),V.side=Mn):R.renderBufferDirect(q,B,H,V,y,xe),y.onAfterRender(R,B,q,H,V,xe)}function As(y,B,q){B.isScene!==!0&&(B=Re);const H=G.get(y),V=A.state.lights,xe=A.state.shadowsArray,Ae=V.state.version,ye=fe.getParameters(y,V.state,xe,B,q,A.state.lightProbeGridArray),we=fe.getProgramCacheKey(ye);let Le=H.programs;H.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?B.environment:null,H.fog=B.fog;const We=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;H.envMap=oe.get(y.envMap||H.environment,We),H.envMapRotation=H.environment!==null&&y.envMap===null?B.environmentRotation:y.envMapRotation,Le===void 0&&(y.addEventListener("dispose",vn),Le=new Map,H.programs=Le);let Ze=Le.get(we);if(Ze!==void 0){if(H.currentProgram===Ze&&H.lightsStateVersion===Ae)return Dc(y,ye),Ze}else ye.uniforms=fe.getUniforms(y),D!==null&&y.isNodeMaterial&&D.build(y,q,ye),y.onBeforeCompile(ye,R),Ze=fe.acquireProgram(ye,we),Le.set(we,Ze),H.uniforms=ye.uniforms;const Ie=H.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Ie.clippingPlanes=Ue.uniform),Dc(y,ye),H.needsLights=ff(y),H.lightsStateVersion=Ae,H.needsLights&&(Ie.ambientLightColor.value=V.state.ambient,Ie.lightProbe.value=V.state.probe,Ie.directionalLights.value=V.state.directional,Ie.directionalLightShadows.value=V.state.directionalShadow,Ie.spotLights.value=V.state.spot,Ie.spotLightShadows.value=V.state.spotShadow,Ie.rectAreaLights.value=V.state.rectArea,Ie.ltc_1.value=V.state.rectAreaLTC1,Ie.ltc_2.value=V.state.rectAreaLTC2,Ie.pointLights.value=V.state.point,Ie.pointLightShadows.value=V.state.pointShadow,Ie.hemisphereLights.value=V.state.hemi,Ie.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ie.spotLightMatrix.value=V.state.spotLightMatrix,Ie.spotLightMap.value=V.state.spotLightMap,Ie.pointShadowMatrix.value=V.state.pointShadowMatrix),H.lightProbeGrid=A.state.lightProbeGridArray.length>0,H.currentProgram=Ze,H.uniformsList=null,Ze}function Lc(y){if(y.uniformsList===null){const B=y.currentProgram.getUniforms();y.uniformsList=or.seqWithValue(B.seq,y.uniforms)}return y.uniformsList}function Dc(y,B){const q=G.get(y);q.outputColorSpace=B.outputColorSpace,q.batching=B.batching,q.batchingColor=B.batchingColor,q.instancing=B.instancing,q.instancingColor=B.instancingColor,q.instancingMorph=B.instancingMorph,q.skinning=B.skinning,q.morphTargets=B.morphTargets,q.morphNormals=B.morphNormals,q.morphColors=B.morphColors,q.morphTargetsCount=B.morphTargetsCount,q.numClippingPlanes=B.numClippingPlanes,q.numIntersection=B.numClipIntersection,q.vertexAlphas=B.vertexAlphas,q.vertexTangents=B.vertexTangents,q.toneMapping=B.toneMapping}function df(y,B){if(y.length===0)return null;if(y.length===1)return y[0].texture!==null?y[0]:null;b.setFromMatrixPosition(B.matrixWorld);for(let q=0,H=y.length;q<H;q++){const V=y[q];if(V.texture!==null&&V.boundingBox.containsPoint(b))return V}return null}function uf(y,B,q,H,V){B.isScene!==!0&&(B=Re),X.resetTextureUnits();const xe=B.fog,Ae=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?B.environment:null,ye=Y===null?R.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:Qe.workingColorSpace,we=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Le=oe.get(H.envMap||Ae,we),We=H.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Ze=!!q.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Ie=!!q.morphAttributes.position,lt=!!q.morphAttributes.normal,Mt=!!q.morphAttributes.color;let St=Tn;H.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(St=R.toneMapping);const ht=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Ut=ht!==void 0?ht.length:0,Ee=G.get(H),Zt=A.state.lights;if(ie===!0&&(ne===!0||y!==ce)){const mt=y===ce&&H.id===Q;Ue.setState(H,y,mt)}let nt=!1;H.version===Ee.__version?(Ee.needsLights&&Ee.lightsStateVersion!==Zt.state.version||Ee.outputColorSpace!==ye||V.isBatchedMesh&&Ee.batching===!1||!V.isBatchedMesh&&Ee.batching===!0||V.isBatchedMesh&&Ee.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Ee.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Ee.instancing===!1||!V.isInstancedMesh&&Ee.instancing===!0||V.isSkinnedMesh&&Ee.skinning===!1||!V.isSkinnedMesh&&Ee.skinning===!0||V.isInstancedMesh&&Ee.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ee.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ee.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ee.instancingMorph===!1&&V.morphTexture!==null||Ee.envMap!==Le||H.fog===!0&&Ee.fog!==xe||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Ue.numPlanes||Ee.numIntersection!==Ue.numIntersection)||Ee.vertexAlphas!==We||Ee.vertexTangents!==Ze||Ee.morphTargets!==Ie||Ee.morphNormals!==lt||Ee.morphColors!==Mt||Ee.toneMapping!==St||Ee.morphTargetsCount!==Ut||!!Ee.lightProbeGrid!=A.state.lightProbeGridArray.length>0)&&(nt=!0):(nt=!0,Ee.__version=H.version);let nn=Ee.currentProgram;nt===!0&&(nn=As(H,B,V),D&&H.isNodeMaterial&&D.onUpdateProgram(H,nn,Ee));let _n=!1,Qn=!1,qi=!1;const ft=nn.getUniforms(),Et=Ee.uniforms;if(v.useProgram(nn.program)&&(_n=!0,Qn=!0,qi=!0),H.id!==Q&&(Q=H.id,Qn=!0),Ee.needsLights){const mt=df(A.state.lightProbeGridArray,V);Ee.lightProbeGrid!==mt&&(Ee.lightProbeGrid=mt,Qn=!0)}if(_n||ce!==y){v.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),ft.setValue(I,"projectionMatrix",y.projectionMatrix),ft.setValue(I,"viewMatrix",y.matrixWorldInverse);const ti=ft.map.cameraPosition;ti!==void 0&&ti.setValue(I,ge.setFromMatrixPosition(y.matrixWorld)),T.logarithmicDepthBuffer&&ft.setValue(I,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&ft.setValue(I,"isOrthographic",y.isOrthographicCamera===!0),ce!==y&&(ce=y,Qn=!0,qi=!0)}if(Ee.needsLights&&(Zt.state.directionalShadowMap.length>0&&ft.setValue(I,"directionalShadowMap",Zt.state.directionalShadowMap,X),Zt.state.spotShadowMap.length>0&&ft.setValue(I,"spotShadowMap",Zt.state.spotShadowMap,X),Zt.state.pointShadowMap.length>0&&ft.setValue(I,"pointShadowMap",Zt.state.pointShadowMap,X)),V.isSkinnedMesh){ft.setOptional(I,V,"bindMatrix"),ft.setOptional(I,V,"bindMatrixInverse");const mt=V.skeleton;mt&&(mt.boneTexture===null&&mt.computeBoneTexture(),ft.setValue(I,"boneTexture",mt.boneTexture,X))}V.isBatchedMesh&&(ft.setOptional(I,V,"batchingTexture"),ft.setValue(I,"batchingTexture",V._matricesTexture,X),ft.setOptional(I,V,"batchingIdTexture"),ft.setValue(I,"batchingIdTexture",V._indirectTexture,X),ft.setOptional(I,V,"batchingColorTexture"),V._colorsTexture!==null&&ft.setValue(I,"batchingColorTexture",V._colorsTexture,X));const ei=q.morphAttributes;if((ei.position!==void 0||ei.normal!==void 0||ei.color!==void 0)&&F.update(V,q,nn),(Qn||Ee.receiveShadow!==V.receiveShadow)&&(Ee.receiveShadow=V.receiveShadow,ft.setValue(I,"receiveShadow",V.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&B.environment!==null&&(Et.envMapIntensity.value=B.environmentIntensity),Et.dfgLUT!==void 0&&(Et.dfgLUT.value=Hx()),Qn){if(ft.setValue(I,"toneMappingExposure",R.toneMappingExposure),Ee.needsLights&&hf(Et,qi),xe&&H.fog===!0&&Pe.refreshFogUniforms(Et,xe),Pe.refreshMaterialUniforms(Et,H,ae,ue,A.state.transmissionRenderTarget[y.id]),Ee.needsLights&&Ee.lightProbeGrid){const mt=Ee.lightProbeGrid;Et.probesSH.value=mt.texture,Et.probesMin.value.copy(mt.boundingBox.min),Et.probesMax.value.copy(mt.boundingBox.max),Et.probesResolution.value.copy(mt.resolution)}or.upload(I,Lc(Ee),Et,X)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(or.upload(I,Lc(Ee),Et,X),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&ft.setValue(I,"center",V.center),ft.setValue(I,"modelViewMatrix",V.modelViewMatrix),ft.setValue(I,"normalMatrix",V.normalMatrix),ft.setValue(I,"modelMatrix",V.matrixWorld),H.uniformsGroups!==void 0){const mt=H.uniformsGroups;for(let ti=0,Wi=mt.length;ti<Wi;ti++){const Ic=mt[ti];te.update(Ic,nn),te.bind(Ic,nn)}}return nn}function hf(y,B){y.ambientLightColor.needsUpdate=B,y.lightProbe.needsUpdate=B,y.directionalLights.needsUpdate=B,y.directionalLightShadows.needsUpdate=B,y.pointLights.needsUpdate=B,y.pointLightShadows.needsUpdate=B,y.spotLights.needsUpdate=B,y.spotLightShadows.needsUpdate=B,y.rectAreaLights.needsUpdate=B,y.hemisphereLights.needsUpdate=B}function ff(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(y,B,q){const H=G.get(y);H.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),G.get(y.texture).__webglTexture=B,G.get(y.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:q,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,B){const q=G.get(y);q.__webglFramebuffer=B,q.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(y,B=0,q=0){Y=y,W=B,z=q;let H=null,V=!1,xe=!1;if(y){const ye=G.get(y);if(ye.__useDefaultFramebuffer!==void 0){v.bindFramebuffer(I.FRAMEBUFFER,ye.__webglFramebuffer),le.copy(y.viewport),Me.copy(y.scissor),Ye=y.scissorTest,v.viewport(le),v.scissor(Me),v.setScissorTest(Ye),Q=-1;return}else if(ye.__webglFramebuffer===void 0)X.setupRenderTarget(y);else if(ye.__hasExternalTextures)X.rebindTextures(y,G.get(y.texture).__webglTexture,G.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){const We=y.depthTexture;if(ye.__boundDepthTexture!==We){if(We!==null&&G.has(We)&&(y.width!==We.image.width||y.height!==We.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");X.setupDepthRenderbuffer(y)}}const we=y.texture;(we.isData3DTexture||we.isDataArrayTexture||we.isCompressedArrayTexture)&&(xe=!0);const Le=G.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Le[B])?H=Le[B][q]:H=Le[B],V=!0):y.samples>0&&X.useMultisampledRTT(y)===!1?H=G.get(y).__webglMultisampledFramebuffer:Array.isArray(Le)?H=Le[q]:H=Le,le.copy(y.viewport),Me.copy(y.scissor),Ye=y.scissorTest}else le.copy(Fe).multiplyScalar(ae).floor(),Me.copy(st).multiplyScalar(ae).floor(),Ye=Ve;if(q!==0&&(H=O),v.bindFramebuffer(I.FRAMEBUFFER,H)&&v.drawBuffers(y,H),v.viewport(le),v.scissor(Me),v.setScissorTest(Ye),V){const ye=G.get(y.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+B,ye.__webglTexture,q)}else if(xe){const ye=B;for(let we=0;we<y.textures.length;we++){const Le=G.get(y.textures[we]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+we,Le.__webglTexture,q,ye)}}else if(y!==null&&q!==0){const ye=G.get(y.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ye.__webglTexture,q)}Q=-1},this.readRenderTargetPixels=function(y,B,q,H,V,xe,Ae,ye=0){if(!(y&&y.isWebGLRenderTarget)){Je("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let we=G.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Ae!==void 0&&(we=we[Ae]),we){v.bindFramebuffer(I.FRAMEBUFFER,we);try{const Le=y.textures[ye],We=Le.format,Ze=Le.type;if(y.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ye),!T.textureFormatReadable(We)){Je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!T.textureTypeReadable(Ze)){Je("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=y.width-H&&q>=0&&q<=y.height-V&&I.readPixels(B,q,H,V,me.convert(We),me.convert(Ze),xe)}finally{const Le=Y!==null?G.get(Y).__webglFramebuffer:null;v.bindFramebuffer(I.FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(y,B,q,H,V,xe,Ae,ye=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let we=G.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Ae!==void 0&&(we=we[Ae]),we)if(B>=0&&B<=y.width-H&&q>=0&&q<=y.height-V){v.bindFramebuffer(I.FRAMEBUFFER,we);const Le=y.textures[ye],We=Le.format,Ze=Le.type;if(y.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+ye),!T.textureFormatReadable(We))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!T.textureTypeReadable(Ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ie=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Ie),I.bufferData(I.PIXEL_PACK_BUFFER,xe.byteLength,I.STREAM_READ),I.readPixels(B,q,H,V,me.convert(We),me.convert(Ze),0);const lt=Y!==null?G.get(Y).__webglFramebuffer:null;v.bindFramebuffer(I.FRAMEBUFFER,lt);const Mt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Ag(I,Mt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Ie),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,xe),I.deleteBuffer(Ie),I.deleteSync(Mt),xe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,B=null,q=0){const H=Math.pow(2,-q),V=Math.floor(y.image.width*H),xe=Math.floor(y.image.height*H),Ae=B!==null?B.x:0,ye=B!==null?B.y:0;X.setTexture2D(y,0),I.copyTexSubImage2D(I.TEXTURE_2D,q,0,0,Ae,ye,V,xe),v.unbindTexture()},this.copyTextureToTexture=function(y,B,q=null,H=null,V=0,xe=0){let Ae,ye,we,Le,We,Ze,Ie,lt,Mt;const St=y.isCompressedTexture?y.mipmaps[xe]:y.image;if(q!==null)Ae=q.max.x-q.min.x,ye=q.max.y-q.min.y,we=q.isBox3?q.max.z-q.min.z:1,Le=q.min.x,We=q.min.y,Ze=q.isBox3?q.min.z:0;else{const Et=Math.pow(2,-V);Ae=Math.floor(St.width*Et),ye=Math.floor(St.height*Et),y.isDataArrayTexture?we=St.depth:y.isData3DTexture?we=Math.floor(St.depth*Et):we=1,Le=0,We=0,Ze=0}H!==null?(Ie=H.x,lt=H.y,Mt=H.z):(Ie=0,lt=0,Mt=0);const ht=me.convert(B.format),Ut=me.convert(B.type);let Ee;B.isData3DTexture?(X.setTexture3D(B,0),Ee=I.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(X.setTexture2DArray(B,0),Ee=I.TEXTURE_2D_ARRAY):(X.setTexture2D(B,0),Ee=I.TEXTURE_2D),v.activeTexture(I.TEXTURE0),v.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,B.flipY),v.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),v.pixelStorei(I.UNPACK_ALIGNMENT,B.unpackAlignment);const Zt=v.getParameter(I.UNPACK_ROW_LENGTH),nt=v.getParameter(I.UNPACK_IMAGE_HEIGHT),nn=v.getParameter(I.UNPACK_SKIP_PIXELS),_n=v.getParameter(I.UNPACK_SKIP_ROWS),Qn=v.getParameter(I.UNPACK_SKIP_IMAGES);v.pixelStorei(I.UNPACK_ROW_LENGTH,St.width),v.pixelStorei(I.UNPACK_IMAGE_HEIGHT,St.height),v.pixelStorei(I.UNPACK_SKIP_PIXELS,Le),v.pixelStorei(I.UNPACK_SKIP_ROWS,We),v.pixelStorei(I.UNPACK_SKIP_IMAGES,Ze);const qi=y.isDataArrayTexture||y.isData3DTexture,ft=B.isDataArrayTexture||B.isData3DTexture;if(y.isDepthTexture){const Et=G.get(y),ei=G.get(B),mt=G.get(Et.__renderTarget),ti=G.get(ei.__renderTarget);v.bindFramebuffer(I.READ_FRAMEBUFFER,mt.__webglFramebuffer),v.bindFramebuffer(I.DRAW_FRAMEBUFFER,ti.__webglFramebuffer);for(let Wi=0;Wi<we;Wi++)qi&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,G.get(y).__webglTexture,V,Ze+Wi),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,G.get(B).__webglTexture,xe,Mt+Wi)),I.blitFramebuffer(Le,We,Ae,ye,Ie,lt,Ae,ye,I.DEPTH_BUFFER_BIT,I.NEAREST);v.bindFramebuffer(I.READ_FRAMEBUFFER,null),v.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(V!==0||y.isRenderTargetTexture||G.has(y)){const Et=G.get(y),ei=G.get(B);v.bindFramebuffer(I.READ_FRAMEBUFFER,$),v.bindFramebuffer(I.DRAW_FRAMEBUFFER,U);for(let mt=0;mt<we;mt++)qi?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Et.__webglTexture,V,Ze+mt):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Et.__webglTexture,V),ft?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,ei.__webglTexture,xe,Mt+mt):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ei.__webglTexture,xe),V!==0?I.blitFramebuffer(Le,We,Ae,ye,Ie,lt,Ae,ye,I.COLOR_BUFFER_BIT,I.NEAREST):ft?I.copyTexSubImage3D(Ee,xe,Ie,lt,Mt+mt,Le,We,Ae,ye):I.copyTexSubImage2D(Ee,xe,Ie,lt,Le,We,Ae,ye);v.bindFramebuffer(I.READ_FRAMEBUFFER,null),v.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else ft?y.isDataTexture||y.isData3DTexture?I.texSubImage3D(Ee,xe,Ie,lt,Mt,Ae,ye,we,ht,Ut,St.data):B.isCompressedArrayTexture?I.compressedTexSubImage3D(Ee,xe,Ie,lt,Mt,Ae,ye,we,ht,St.data):I.texSubImage3D(Ee,xe,Ie,lt,Mt,Ae,ye,we,ht,Ut,St):y.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,xe,Ie,lt,Ae,ye,ht,Ut,St.data):y.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,xe,Ie,lt,St.width,St.height,ht,St.data):I.texSubImage2D(I.TEXTURE_2D,xe,Ie,lt,Ae,ye,ht,Ut,St);v.pixelStorei(I.UNPACK_ROW_LENGTH,Zt),v.pixelStorei(I.UNPACK_IMAGE_HEIGHT,nt),v.pixelStorei(I.UNPACK_SKIP_PIXELS,nn),v.pixelStorei(I.UNPACK_SKIP_ROWS,_n),v.pixelStorei(I.UNPACK_SKIP_IMAGES,Qn),xe===0&&B.generateMipmaps&&I.generateMipmap(Ee),v.unbindTexture()},this.initRenderTarget=function(y){G.get(y).__webglFramebuffer===void 0&&X.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?X.setTextureCube(y,0):y.isData3DTexture?X.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?X.setTexture2DArray(y,0):X.setTexture2D(y,0),v.unbindTexture()},this.resetState=function(){W=0,z=0,Y=null,v.reset(),Se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return An}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}}const iu={type:"change"},gc={type:"start"},Kh={type:"end"},Js=new cc,au=new di,Gx=Math.cos(70*Cg.DEG2RAD),wt=new N,$t=2*Math.PI,dt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},To=1e-6;class $x extends Wv{constructor(e,t=null){super(e,t),this.state=dt.NONE,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Sa.ROTATE,MIDDLE:Sa.DOLLY,RIGHT:Sa.PAN},this.touches={ONE:pa.ROTATE,TWO:pa.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new _i,this._lastTargetPosition=new N,this._quat=new _i().setFromUnitVectors(e.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Ld,this._sphericalDelta=new Ld,this._scale=1,this._panOffset=new N,this._rotateStart=new se,this._rotateEnd=new se,this._rotateDelta=new se,this._panStart=new se,this._panEnd=new se,this._panDelta=new se,this._dollyStart=new se,this._dollyEnd=new se,this._dollyDelta=new se,this._dollyDirection=new N,this._mouse=new se,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Wx.bind(this),this._onPointerDown=qx.bind(this),this._onPointerUp=Xx.bind(this),this._onContextMenu=eS.bind(this),this._onMouseWheel=Zx.bind(this),this._onKeyDown=Kx.bind(this),this._onTouchStart=Jx.bind(this),this._onTouchMove=Qx.bind(this),this._onMouseDown=jx.bind(this),this._onMouseMove=Yx.bind(this),this._interceptControlDown=tS.bind(this),this._interceptControlUp=nS.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(iu),this.update(),this.state=dt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){const t=this.object.position;wt.copy(t).sub(this.target),wt.applyQuaternion(this._quat),this._spherical.setFromVector3(wt),this.autoRotate&&this.state===dt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,a=this.maxAzimuthAngle;isFinite(i)&&isFinite(a)&&(i<-Math.PI?i+=$t:i>Math.PI&&(i-=$t),a<-Math.PI?a+=$t:a>Math.PI&&(a-=$t),i<=a?this._spherical.theta=Math.max(i,Math.min(a,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+a)/2?Math.max(i,this._spherical.theta):Math.min(a,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=r!=this._spherical.radius}if(wt.setFromSpherical(this._spherical),wt.applyQuaternion(this._quatInverse),t.copy(this.target).add(wt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){const o=wt.length();r=this._clampDistance(o*this._scale);const l=o-r;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),s=!!l}else if(this.object.isOrthographicCamera){const o=new N(this._mouse.x,this._mouse.y,0);o.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=l!==this.object.zoom;const c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),r=wt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(Js.origin.copy(this.object.position),Js.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Js.direction))<Gx?this.object.lookAt(this.target):(au.setFromNormalAndCoplanarPoint(this.object.up,this.target),Js.intersectPlane(au,this.target))))}else if(this.object.isOrthographicCamera){const r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),s=!0)}return this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>To||8*(1-this._lastQuaternion.dot(this.object.quaternion))>To||this._lastTargetPosition.distanceToSquared(this.target)>To?(this.dispatchEvent(iu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?$t/60*this.autoRotateSpeed*e:$t/60/60*this.autoRotateSpeed}_getZoomScale(e){const t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){wt.setFromMatrixColumn(t,0),wt.multiplyScalar(-e),this._panOffset.add(wt)}_panUp(e,t){this.screenSpacePanning===!0?wt.setFromMatrixColumn(t,1):(wt.setFromMatrixColumn(t,0),wt.crossVectors(this.object.up,wt)),wt.multiplyScalar(e),this._panOffset.add(wt)}_pan(e,t){const i=this.domElement;if(this.object.isPerspectiveCamera){const a=this.object.position;wt.copy(a).sub(this.target);let s=wt.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/i.clientHeight,this.object.matrix),this._panUp(2*t*s/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const i=this.domElement.getBoundingClientRect(),a=e-i.left,s=t-i.top,r=i.width,o=i.height;this._mouse.x=a/r*2-1,this._mouse.y=-(s/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft($t*this._rotateDelta.x/t.clientHeight),this._rotateUp($t*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp($t*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-$t*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft($t*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-$t*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),a=.5*(e.pageY+t.y);this._rotateStart.set(i,a)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),a=.5*(e.pageY+t.y);this._panStart.set(i,a)}}_handleTouchStartDolly(e){const t=this._getSecondPointerPosition(e),i=e.pageX-t.x,a=e.pageY-t.y,s=Math.sqrt(i*i+a*a);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const i=this._getSecondPointerPosition(e),a=.5*(e.pageX+i.x),s=.5*(e.pageY+i.y);this._rotateEnd.set(a,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft($t*this._rotateDelta.x/t.clientHeight),this._rotateUp($t*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),a=.5*(e.pageY+t.y);this._panEnd.set(i,a)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const t=this._getSecondPointerPosition(e),i=e.pageX-t.x,a=e.pageY-t.y,s=Math.sqrt(i*i+a*a);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const r=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(r,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new se,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){const t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}}function qx(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Wx(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function Xx(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Kh),this.state=dt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:const e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function jx(n){let e;switch(n.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Sa.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=dt.DOLLY;break;case Sa.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=dt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=dt.ROTATE}break;case Sa.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=dt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=dt.PAN}break;default:this.state=dt.NONE}this.state!==dt.NONE&&this.dispatchEvent(gc)}function Yx(n){switch(this.state){case dt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case dt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case dt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function Zx(n){this.enabled===!1||this.enableZoom===!1||this.state!==dt.NONE||(n.preventDefault(),this.dispatchEvent(gc),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(Kh))}function Kx(n){this.enabled!==!1&&this._handleKeyDown(n)}function Jx(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case pa.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=dt.TOUCH_ROTATE;break;case pa.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=dt.TOUCH_PAN;break;default:this.state=dt.NONE}break;case 2:switch(this.touches.TWO){case pa.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=dt.TOUCH_DOLLY_PAN;break;case pa.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=dt.TOUCH_DOLLY_ROTATE;break;default:this.state=dt.NONE}break;default:this.state=dt.NONE}this.state!==dt.NONE&&this.dispatchEvent(gc)}function Qx(n){switch(this._trackPointer(n),this.state){case dt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case dt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case dt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case dt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=dt.NONE}}function eS(n){this.enabled!==!1&&n.preventDefault()}function tS(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function nS(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const iS=16751900,aS=16761421;function sS(){try{const n=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(n.getContext("webgl2")||n.getContext("webgl")))}catch{return!1}}function Hn(){return new zh({color:8368297,transparent:!0,opacity:.34,depthWrite:!1,side:Mn,roughness:.55,metalness:.04,emissive:950137,emissiveIntensity:.06})}function li(n){return new zh({color:n,roughness:.45,metalness:.08,emissive:0,emissiveIntensity:0})}function rS(){const n=[[.02,0],[.2,.02],[.27,.1],[.28,.22],[.265,.38],[.245,.55],[.26,.72],[.29,.88],[.325,1.02],[.345,1.12],[.33,1.2],[.28,1.26],[.185,1.32],[.12,1.4],[.105,1.5]].map(([t,i])=>new se(t,i)),e=new gt(new pc(n,40),Hn());return e.scale.set(1,1,.7),e}function oS(){const n=[],e=new br(.082,.62,8,18);for(const s of[-1,1]){const r=new gt(new ln(.115,20,16),Hn());r.position.set(s*.3,1.13,0),n.push(r);const o=new gt(e,Hn());o.position.set(s*.36,.86,0),o.rotation.z=s*-.1,n.push(o);const l=new gt(new ln(.075,18,14),Hn());l.scale.set(1,1.25,1),l.position.set(s*.39,.45,0),n.push(l)}const t=new br(.115,1,8,18);for(const s of[-1,1]){const r=new gt(new ln(.14,20,16),Hn());r.position.set(s*.11,.04,0),n.push(r);const o=new gt(t,Hn());o.position.set(s*.135,-.62,0),n.push(o);const l=new gt(new ln(.1,16,12),Hn());l.scale.set(1.25,.48,1.9),l.position.set(s*.14,-1.2,.1),n.push(l)}const i=new gt(new ds(.1,.12,.24,20),Hn());i.position.y=1.52,n.push(i);const a=new gt(new ln(.25,32,24),Hn());return a.scale.set(1,.95,.96),a.position.y=1.82,n.push(a),n}function lS(){const n=new ma,e=(d,h)=>(d.userData.key=h,n.add(d),d),t=new ln(.15,24,18),i=new gt(t,li(14257035));i.position.set(0,1.9,-.03);const a=i.clone();a.position.set(0,1.9,.08),a.scale.set(1,.96,.84),e(i,"cerebro"),e(a,"cerebro");const s=new gt(new ds(.035,.042,.2,14),li(13213802));s.position.y=1.36,e(s,"pulmones");for(const d of[-1,1]){const h=new gt(new ds(.026,.03,.16,10),li(13213802));h.position.set(d*.08,1.24,0),h.rotation.z=d*.7,e(h,"pulmones")}for(const d of[-1,1]){const h=new gt(new ln(.17,24,18),li(14252683));h.scale.set(1,1.3,.72),h.position.set(d*.12,1.05,-.02),e(h,"pulmones")}const r=new fc(cS(),{depth:.06,bevelEnabled:!0,bevelThickness:.02,bevelSize:.02,bevelSegments:3});r.center();const o=new gt(r,li(14042448));o.rotation.z=-.35,o.scale.setScalar(.14),o.position.set(.01,1,.16),e(o,"corazon");const l=new gt(new ln(.16,24,18),li(11561530));l.scale.set(1.15,.5,.75),l.position.set(.13,.72,.03),e(l,"higado");const c=new gt(new ln(.13,24,18),li(14262363));c.scale.set(.95,1.15,.7),c.position.set(-.12,.66,.02),e(c,"estomago");for(const d of[-1,1]){const h=new gt(new ln(.075,20,16),li(11557458));h.scale.set(.85,1.3,.75),h.position.set(d*.2,.62,-.07),e(h,"rinones")}return n}function cS(){const n=new Nh;return n.moveTo(0,.32),n.bezierCurveTo(-.72,.32,-.72,.95,0,.95),n.bezierCurveTo(.72,.95,.72,.32,0,.32),n.lineTo(0,-.95),n}function dS(n,{onSelect:e,onRotateChange:t,autoRotate:i=!0}={}){if(!n)throw new Error("Host vacío para la escena 3D");let a;try{a=new Vx({antialias:!0,alpha:!0})}catch{return null}a.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),a.setSize(n.clientWidth||1,n.clientHeight||1),a.domElement.className="anat-canvas",n.appendChild(a.domElement);const s=new Vg,r=new on(45,1,.1,30),o=new N(1.4,1.1,4.6),l=new N(0,.45,0);r.position.copy(o),s.add(new Hv(16777215,.9));const c=new Cd(16777215,1.6);c.position.set(3,5,4),s.add(c);const d=new Cd(12577279,.8);d.position.set(-4,2,-4),s.add(d);const h=new $x(r,a.domElement);h.target.copy(l),h.enableDamping=!0,h.dampingFactor=.08,h.minDistance=2.6,h.maxDistance=12,h.minPolarAngle=.3,h.maxPolarAngle=1.5,h.autoRotateSpeed=.7;let u=!1;function f(O){u=!!O,h.autoRotate=u,typeof t=="function"&&t(u)}f(i);const g=new ma;g.add(rS()),oS().forEach(O=>g.add(O)),s.add(g);const x=lS();s.add(x);const m=new $v,p=new se;let w=null,E=null;const b=x.children;function M(O,$){const U=a.domElement.getBoundingClientRect();return p.x=(O-U.left)/U.width*2-1,p.y=-(($-U.top)/U.height)*2+1,m.setFromCamera(p,r),m.intersectObjects(b,!1)}function A(O,$,U){if(!O.material)return;const W=Array.isArray(O.material)?O.material[0]:O.material;W.emissive.setHex($),W.emissiveIntensity=U}function P(){E&&(A(E,0,0),E=null)}function _(O){E=O,A(O,aS,.32)}a.domElement.addEventListener("pointermove",O=>{const $=M(O.clientX,O.clientY),U=$.length?$[0].object:null,W=U&&U.userData.key;a.domElement.style.cursor=W?"pointer":"grab",U!==E&&(P(),W&&W!==w&&_(U))}),a.domElement.addEventListener("pointerleave",()=>{P(),a.domElement.style.cursor="grab"}),a.domElement.addEventListener("click",O=>{const $=M(O.clientX,O.clientY),U=$.length?$[0].object:null;!U||!U.userData.key||(S(U.userData.key),typeof e=="function"&&e(U.userData.key))}),h.addEventListener("start",()=>{u&&f(!1),a.domElement.style.cursor="grabbing"}),h.addEventListener("end",()=>{a.domElement.style.cursor="grab"});function S(O){P(),w=O;for(const $ of x.children){const U=$.userData.key===O;A($,U?iS:0,U?.4:0)}}const R=new qv;a.setAnimationLoop(()=>{const O=R.getElapsedTime();g.rotation.y=Math.sin(O*.5)*.05,h.update(),a.render(s,r)});const C=()=>{const O=n.clientWidth||1,$=n.clientHeight||1;a.setSize(O,$),r.aspect=O/$,r.updateProjectionMatrix()},D=new ResizeObserver(C);return D.observe(n),{dispose(){D.disconnect(),a.setAnimationLoop(null),h.dispose(),s.traverse(O=>{O.geometry&&O.geometry.dispose(),O.material&&(Array.isArray(O.material)?O.material:[O.material]).forEach($=>$.dispose())}),a.domElement.remove(),a.dispose()},setAutoRotate(O){f(O)},resetView(){f(!1),h.target.copy(l),r.position.copy(o),h.update()},select:S}}const cn={cerebro:{nombre:"Cerebro",sistema:"Sistema nervioso",icono:"🧠",resumen:"Dirige la función motora, sensitiva y cognitiva. Su valoración se centra en el nivel de conciencia, la respuesta pupilar y los signos de focalización.",cuidados:["Valorar el nivel de conciencia, las pupilas y cualquier signo de focalización.","Aplicar medidas de seguridad: barandas altas, cama baja y control del riesgo de caída.","Orientar en tiempo, espacio y persona; evitar la contención innecesaria."],estructuras:[{nombre:"Médula espinal",sistema:"Sistema nervioso",info:"Conduce los impulsos entre el encéfalo y el resto del cuerpo. Una lesión medular produce pérdida de fuerza y de sensibilidad por debajo del nivel afectado."},{nombre:"Cerebelo",sistema:"Sistema nervioso",info:"Coordina el equilibrio, la postura y la precisión del movimiento. Su alteración se manifiesta como ataxia y marcha inestable."}]},pulmones:{nombre:"Pulmones",sistema:"Sistema respiratorio",icono:"🫁",resumen:"Realizan el intercambio gaseoso (O₂/CO₂). La valoración se apoya en la frecuencia respiratoria, la saturación, la auscultación y el trabajo respiratorio.",cuidados:["Vigilar FR, SpO₂, uso de músculos accesorios y coloración de la piel.","Auscultar ambos campos pulmonares antes y después de la fisioterapia.","Favorecer la expansión torácica: posición semi-Fowler y ejercicios respiratorios."],estructuras:[{nombre:"Tráquea",sistema:"Sistema respiratorio",info:"Vía aérea principal. Su obstrucción es una emergencia: valorar estridor, tiraje y capacidad de hablar."},{nombre:"Alvéolos",sistema:"Sistema respiratorio",info:"Lugar donde ocurre el intercambio de gases. En la neumonía se llenan de exudado y la difusión cae."}]},corazon:{nombre:"Corazón",sistema:"Sistema cardiovascular",icono:"❤️",resumen:"Bomba central del circuito: impulsa la sangre a la circulación pulmonar y sistémica. Se valora con pulso, presión arterial, ruidos cardíacos y perfusión periférica.",cuidados:["Controlar PA, FC y pulso; anotar los cambios con el cambio de posición.","Vigilar signos de bajo gasto: piel fría, oliguria y confusión.","Educar en adherencia, dieta baja en sodio y control de peso diario."],estructuras:[{nombre:"Aorta",sistema:"Sistema cardiovascular",info:"Distribuye la sangre oxigenada al organismo. Su presión es la que se mide como presión arterial sistólica."},{nombre:"Arterias coronarias",sistema:"Sistema cardiovascular",info:"Riegan el propio músculo cardíaco. Su oclusión produce el infarto agudo de miocardio."}]},higado:{nombre:"Hígado",sistema:"Sistema digestivo / hepatobiliar",icono:"🟤",resumen:"Metaboliza nutrientes y fármacos, detoxifica y sintetiza proteínas y factores de coagulación. Su fallo altera la coagulación y el nivel de conciencia.",cuidados:["Vigilar ictericia, color de orina y heces, y el estado de la piel (prurito).","Controlar pruebas de coagulación y signos de sangrado en encías o heces.","Evitar hepatotóxicos (alcohol, paracetamol en exceso) y ajustar dosis."],estructuras:[{nombre:"Vesícula biliar",sistema:"Sistema digestivo",info:"Almacena y concentra la bilis para digerir las grasas. Su inflamación produce dolor en hipocondrio derecho tras las comidas."},{nombre:"Vena porta",sistema:"Sistema cardiovascular",info:"Lleva sangre del intestino al hígado. En la cirrosis la presión aumenta y aparece ascitis y varices esofágicas."}]},estomago:{nombre:"Estómago",sistema:"Sistema digestivo",icono:"🟠",resumen:"Realiza la digestión química y mecánica y actúa como primera barrera frente a fármacos irritantes. Se valora la tolerancia oral, el dolor y las características del vómito.",cuidados:["Valorar tolerancia oral, náuseas, vómitos y su aspecto.","Fraccionar las comidas y evitar AINE, alcohol y tabaco.","Vigilar signos de sangrado digestivo: melena y hematemesis."],estructuras:[{nombre:"Páncreas",sistema:"Digestivo + endocrino",info:"Produce enzimas digestivas e insulina. Su afectación explica la diabetes tipo 2 y la pancreatitis aguda."},{nombre:"Intestino delgado",sistema:"Sistema digestivo",info:"Absorbe la mayor parte de los nutrientes. Su alteración produce diarrea, distensión y déficit nutricional."}]},rinones:{nombre:"Riñones",sistema:"Sistema urinario",icono:"🫘",resumen:"Filtran la sangre y regulan líquidos, electrolitos y el equilibrio ácido-base. Cuando fallan hay que ajustar las dosis de los fármacos.",cuidados:["Balance hídrico estricto y peso diario en la misma báscula.","Vigilar diuresis, creatinina, electrolitos y potasio.","Ajustar los fármacos al eGFR y evitar nefrotóxicos."],estructuras:[{nombre:"Uréteres",sistema:"Sistema urinario",info:"Transportan la orina del riñón a la vejiga. Un cálculo impactado produce cólico renal intenso."},{nombre:"Vejiga",sistema:"Sistema urinario",info:"Almacena la orina hasta la micción. Su retención se detecta con globo vesical y dolor suprapúbico."}]}},yr=["cerebro","pulmones","corazon","higado","estomago","rinones"],fa=[{id:"iam",organo:"corazon",nombre:"Infarto agudo de miocardio",resumen:"Oclusión de una arteria coronaria con necrosis del músculo cardíaco. El tiempo de reperfusión define el pronóstico.",cuidados:["ECG en los primeros 10 minutos y vía venosa permeable.","Monitorizar ritmo, dolor y tiempos puerta-balón."],prioridad:!0},{id:"hta",organo:"corazon",nombre:"Hipertensión arterial",resumen:"Presión arterial mantenida en 140/90 mmHg o más. Suele ser asintomática y el daño aparece en los órganos diana.",cuidados:["Educar en dieta baja en sodio, peso y actividad física.","Verificar la técnica de medición y la adherencia."]},{id:"ic",organo:"corazon",nombre:"Insuficiencia cardíaca",resumen:"El corazón no bombea lo suficiente para la demanda del organismo, con congestión pulmonar o sistémica.",cuidados:["Balance hídrico estricto y peso diario.","Posición semi-Fowler y vigilancia de disnea y edemas."]},{id:"epoc",organo:"pulmones",nombre:"EPOC",resumen:"Obstrucción crónica y poco reversible del flujo aéreo, casi siempre ligada al consumo de tabaco.",cuidados:["Enseñar la técnica inhalatoria y el uso del espaciador.","Oxigenoterapia controlada (1-2 L/min) y vacunación."]},{id:"asma",organo:"pulmones",nombre:"Asma bronquial",resumen:"Inflamación reversible de la vía aérea con broncoconstricción episódica y sibilancias.",cuidados:["Reforzar el plan de acción escrito y el inhalador de rescate.","Identificar y evitar desencadenantes: polvo, humo, frío."]},{id:"neumonia",organo:"pulmones",nombre:"Neumonía",resumen:"Infección del parénquima pulmonar con fiebre, tos y consolidación en la radiografía.",cuidados:["Vigilar FR, SpO₂ y temperatura; fomentar la hidratación.","Fisioterapia respiratoria y antibiótico a la hora indicada."]},{id:"acv",organo:"cerebro",nombre:"Accidente cerebrovascular",resumen:"Interrupción del flujo sanguíneo cerebral. Cada minuto sin tratamiento destruye tejido nervioso.",cuidados:["Registrar la hora exacta de inicio de los síntomas.","No dar nada por boca hasta valorar la deglución."],prioridad:!0},{id:"epilepsia",organo:"cerebro",nombre:"Crisis epiléptica",resumen:"Descarga neuronal anormal y sincrónica que produce convulsión, pérdida de conciencia o ausencias.",cuidados:["Proteger la cabeza y no introducir nada en la boca.","Registrar duración, tipo de movimiento y estado posterior."]},{id:"cirrosis",organo:"higado",nombre:"Cirrosis hepática",resumen:"Fibrosis progresiva del hígado con pérdida de función, hipertensión portal y riesgo de sangrado.",cuidados:["Vigilar ictericia, ascitis y signos de sangrado digestivo.","Controlar coagulación y nivel de conciencia (encefalopatía)."]},{id:"colelitiasis",organo:"higado",nombre:"Colelitiasis y colecistitis",resumen:"Cálculos en la vesícula que pueden inflamarla y obstruir la vía biliar.",cuidados:["Valorar dolor en hipocondrio derecho y signo de Murphy.","Dieta baja en grasas y vigilancia de ictericia o fiebre."]},{id:"gastritis",organo:"estomago",nombre:"Gastritis y úlcera péptica",resumen:"Inflamación o lesión de la mucosa gástrica, a menudo por Helicobacter pylori o por AINE.",cuidados:["Comidas fraccionadas y evitar AINE, alcohol y tabaco.","Vigilar melena, hematemesis y dolor epigástrico."]},{id:"dm2",organo:"estomago",nombre:"Diabetes mellitus tipo 2",resumen:"Resistencia a la insulina con hiperglucemia sostenida; el páncreas pierde la capacidad de compensar.",cuidados:["Glucemia capilar y educación sobre la hipoglucemia.","Revisión diaria de los pies y cuidado de la piel."]},{id:"erc",organo:"rinones",nombre:"Insuficiencia renal crónica",resumen:"Pérdida progresiva del filtrado glomerular con retención de toxinas y alteración de electrolitos.",cuidados:["Balance hídrico, peso diario y control de la diuresis.","Ajustar fármacos al eGFR y vigilar potasio y creatinina."]},{id:"itu",organo:"rinones",nombre:"Infección urinaria",resumen:"Infección de la vía urinaria, desde la cistitis hasta la pielonefritis con fiebre y dolor lumbar.",cuidados:["Fomentar la ingesta de líquidos y la micción frecuente.","Vigilar fiebre, dolor lumbar y aspecto de la orina."]}];function uS(){return yr.map(n=>`
      <button type="button" class="anat-chip" data-org-chip="${n}" aria-pressed="false">
        <span aria-hidden="true">${cn[n].icono}</span>
        ${L(cn[n].nombre)}
      </button>`).join("")}function hS(){return`
    <div class="anat-fallback">
      <p class="anat-fallback__title">Este dispositivo no puede mostrar el modelo 3D</p>
      <div class="anat-fallback__grid">
        ${yr.map(n=>`
          <button type="button" class="anat-fallback__btn" data-org-chip="${n}" aria-pressed="false">
            <span class="anat-fallback__icon" aria-hidden="true">${cn[n].icono}</span>
            <strong>${L(cn[n].nombre)}</strong>
            <small>${L(cn[n].sistema)}</small>
          </button>`).join("")}
      </div>
    </div>`}function fS(n){const e=cn[n],t=fa.filter(i=>i.organo===n);return`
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
  `}function pS(n){const e=cn[n.organo];return`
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
    </article>`}function mS(n){const e=typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;n.innerHTML=`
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
          ${uS()}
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
  `;const t=n.querySelector("#anatomia-3d-host"),i=n.querySelector("[data-anat-hero]"),a=n.querySelector(".anat-panel"),s=n.querySelector("[data-anat-ficha]"),r=n.querySelector("[data-anat-status]"),o=n.querySelector("[data-pathos-filtros]"),l=n.querySelector("[data-pathos-grid]"),c=n.querySelector("[data-pathos-resumen]"),d=n.querySelector(".anat-pathos"),h=n.querySelector("[data-3d-rotate]"),u=n.querySelector("[data-3d-reset]");let f=null,g=null,x=null,m=null;const p=()=>e?"auto":"smooth";function w(C,D="start"){C&&typeof C.scrollIntoView=="function"&&C.scrollIntoView({behavior:p(),block:D})}function E(C){n.querySelectorAll("[data-org-chip]").forEach(D=>{D.setAttribute("aria-pressed",String(D.dataset.orgChip===C))})}function b(C,{desdeUsuario:D=!1}={}){const O=cn[C];O&&(g=C,s.innerHTML=fS(C),E(C),r&&(r.textContent=`Órgano seleccionado: ${O.nombre}. ${O.sistema}.`),f&&f.select(C),D&&(_(C),M()))}function M(){!window.matchMedia||!window.matchMedia("(max-width: 980px)").matches||w(a,"nearest")}function A(){const C=[{key:null,label:"Todas",icono:"✦"}].concat(yr.map(D=>({key:D,label:cn[D].nombre,icono:cn[D].icono})));o.innerHTML=C.map(D=>`
      <button type="button" class="anat-filter" data-filtro="${D.key||""}" aria-pressed="${(x||"")===(D.key||"")}">
        <span aria-hidden="true">${D.icono}</span>${L(D.label)}
      </button>`).join("")}function P(){const C=x?fa.filter(D=>D.organo===x):fa;c.textContent=x?`${C.length} de ${fa.length} patologías · ${cn[x].nombre}`:`${fa.length} patologías sobre ${yr.length} órganos`,l.innerHTML=C.map(pS).join("")}function _(C){x=C&&cn[C]?C:null,A(),P()}function S(C){const D=l.querySelector(`[data-pat="${C}"]`);if(!D)return;w(D,"center"),D.classList.remove("is-flash"),D.offsetWidth,D.classList.add("is-flash"),m&&window.clearTimeout(m),m=window.setTimeout(()=>D.classList.remove("is-flash"),1800);const O=D.querySelector("[data-ver-organo]");O&&O.focus({preventScroll:!0})}n.addEventListener("click",C=>{const D=C.target,O=D.closest("[data-filtro]");if(O){_(O.dataset.filtro||null);return}const $=D.closest("[data-org-chip]");if($){b($.dataset.orgChip,{desdeUsuario:!0});return}const U=D.closest("[data-ver-organo]");if(U){const z=U.dataset.verOrgano;b(z,{desdeUsuario:!0}),w(i,"start");return}const W=D.closest("[data-goto-pat]");if(W){const z=fa.find(Y=>Y.id===W.dataset.gotoPat);if(!z)return;g!==z.organo&&b(z.organo),_(z.organo),w(d,"start"),S(z.id)}});function R(C){h&&h.setAttribute("aria-pressed",String(!!C))}if(sS()&&(f=dS(t,{onSelect:C=>b(C,{desdeUsuario:!0}),onRotateChange:R,autoRotate:!e})),f)R(!e),h.addEventListener("click",()=>{const C=h.getAttribute("aria-pressed")==="true";f.setAutoRotate(!C)}),u.addEventListener("click",()=>f.resetView());else{t&&(t.classList.add("anat-stage__canvas--fallback"),t.innerHTML=hS());const C=n.querySelector("#anat-stage-hint");C&&(C.textContent="Elige un órgano de la lista para leer su ficha y sus patologías."),h.hidden=!0,u.hidden=!0}return A(),P(),b("pulmones"),function(){m&&window.clearTimeout(m),m=null,f&&f.dispose(),f=null}}const gS=Object.freeze(Object.defineProperty({__proto__:null,render:mS},Symbol.toStringTag,{value:"Module"}));function vS(n){return n<18.5?{label:"Bajo peso",color:"is-warn",desc:"IMC inferior a 18.5 kg/m²."}:n<25?{label:"Rango habitual",color:"is-ok",desc:"IMC entre 18.5 y 24.9 kg/m²."}:n<30?{label:"Sobrepeso",color:"is-warn",desc:"IMC entre 25.0 y 29.9 kg/m²."}:n<35?{label:"Obesidad clase I",color:"is-crit",desc:"IMC entre 30.0 y 34.9 kg/m²."}:n<40?{label:"Obesidad clase II",color:"is-crit",desc:"IMC entre 35.0 y 39.9 kg/m²."}:{label:"Obesidad clase III",color:"is-crit",desc:"IMC igual o superior a 40 kg/m²."}}function da(n){const e=Number(n);return n===""||!Number.isFinite(e)?null:e}function _S(n){n.innerHTML=`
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
  `,n.querySelector("#calc-dosis-btn").addEventListener("click",()=>{const e=da(n.querySelector("#calc-dosis").value),t=da(n.querySelector("#calc-conc").value),i=da(n.querySelector("#calc-vol").value),a=n.querySelector("[data-result-dosis]");if(e===null||t===null||i===null||e<=0||t<=0||i<=0){a.innerHTML='<div class="calc-result calc-result--error">Ingresa valores mayores que cero en los tres campos.</div>';return}const s=e*i/t;a.innerHTML=`<div class="calc-result"><span class="calc-result__label">Volumen calculado</span><strong>${s.toFixed(2)} mL</strong><small>Resultado matemático: (${e} × ${i}) ÷ ${t}.</small></div>`}),n.querySelector("[data-clear-dosis]").addEventListener("click",()=>{["#calc-dosis","#calc-conc","#calc-vol"].forEach(e=>{n.querySelector(e).value=""}),n.querySelector("[data-result-dosis]").innerHTML=""}),n.querySelector("#calc-imc-btn").addEventListener("click",()=>{const e=da(n.querySelector("#calc-peso").value),t=da(n.querySelector("#calc-talla").value),i=da(n.querySelector("#calc-edad").value),a=n.querySelector("#calc-sexo").value,s=n.querySelector("[data-result-imc]");if(e===null||t===null||e<=0||t<=0||i===null||i<0){s.innerHTML='<div class="calc-result calc-result--error">Ingresa peso, talla y edad válidos.</div>';return}const r=e/(t/100)**2;let o;if(i<2)o="Para menores de 2 años no interpretes el IMC con los rangos adultos. Utiliza los indicadores antropométricos recomendados para esta edad y la curva correspondiente.";else if(i<20)a?i<5?o="Etapa: 2 a 4 años. Contrasta este resultado con la curva OMS de IMC para la edad (0–5 años), según sexo. No se aplican los rangos adultos.":o="Etapa: niño/adolescente. OMS 5–19 años: delgadez < −2 DE; delgadez severa < −3 DE; sobrepeso > +1 DE; obesidad > +2 DE. El puntaje Z debe obtenerse con edad y sexo exactos.":o="Selecciona el sexo utilizado por la curva de referencia y consulta el gráfico OMS de IMC para la edad.";else{const l=vS(r);o=`${l.label}: ${l.desc}`}s.innerHTML=`<div class="calc-result"><span class="calc-result__label">IMC calculado · ${L(i<20?"Evaluación por edad":"Adulto")}</span><strong>${r.toFixed(1)} kg/m²</strong><small>${L(o)}</small></div>`}),n.querySelector("[data-clear-imc]").addEventListener("click",()=>{["#calc-peso","#calc-talla","#calc-edad"].forEach(e=>{n.querySelector(e).value=""}),n.querySelector("#calc-sexo").value="",n.querySelector("[data-result-imc]").innerHTML=""})}function Yn(n=new Date){const e=n.getFullYear(),t=String(n.getMonth()+1).padStart(2,"0"),i=String(n.getDate()).padStart(2,"0");return`${e}-${t}-${i}`}function su(n=new Date){const e=t=>String(t).padStart(2,"0");return`${Yn(n)}T${e(n.getHours())}:${e(n.getMinutes())}`}function jt(n,e,t=""){return`<div class="view-head"><span class="eyebrow">${L(n)}</span><h1>${L(e)}</h1>${t?`<p>${L(t)}</p>`:""}</div>`}function Yt(n="Herramienta de apoyo. Verifica la información con la normativa vigente, el protocolo institucional y el criterio del profesional responsable."){return`<div class="clinical-disclaimer" role="note"><strong>Importante</strong><span>${L(n)}</span></div>`}function Nr(n){return Wt().filter(e=>!n||e.tipo===n)}function Ur(n){return Ua({fecha:Yn(),...n})}function bS(n,e){$i(n),re("Registro eliminado de este dispositivo.","info"),typeof e=="function"&&e()}function yS(n,e="Todavía no hay registros."){return n.length?`<div class="clinical-record-list">${n.map(t=>{var i;return`
    <article class="clinical-record"><div><strong>${L(t.titulo||t.tipo||"Registro")}</strong><small>${L(t.fecha||new Date(t.creado||Date.now()).toLocaleDateString("es-PE"))}</small></div>
    <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-delete-record="${L(t.id)}">Eliminar</button>
    ${(i=t.datos)!=null&&i.resumen?`<p>${L(t.datos.resumen)}</p>`:""}
  </article>`}).join("")}</div>`:`<div class="lib-empty"><p>${L(e)}</p></div>`}function vc(n,e){n.querySelectorAll("[data-delete-record]").forEach(t=>t.addEventListener("click",()=>{bS(t.dataset.deleteRecord,e)}))}function va(n){return ki().filter(e=>e.type===n)}function wo(n,e=t=>`${t.code||""} ${t.title}`.trim()){return n.map(t=>`<option value="${L(t.id)}">${L(e(t))}</option>`).join("")}const ru=[{id:"agua",name:"Agua diaria",desc:"Estimación configurable por peso y factor indicado por el protocolo.",html:'<div class="field-row"><div class="field"><label for="agua-peso">Peso (kg)</label><input id="agua-peso" type="number" min="0.1" step="0.1"></div><div class="field"><label for="agua-factor">Factor validado (mL/kg/día)</label><input id="agua-factor" type="number" min="0.1" step="0.1" placeholder="Ingresa el factor indicado"></div></div>',calc:()=>{const n=Number(Tt("agua-peso")),e=Number(Tt("agua-factor"));return n>0&&e>0?`${sn(n*e)} mL/día`:"Ingresa peso y factor mayores que cero."}},{id:"glucosa",name:"Conversión de glucosa",desc:"Conversión de mg/dL a mmol/L y viceversa.",html:'<div class="field-row"><div class="field"><label for="glu-valor">Valor</label><input id="glu-valor" type="number" min="0" step="0.1"></div><div class="field"><label for="glu-tipo">Unidad de origen</label><select id="glu-tipo"><option value="mg">mg/dL</option><option value="mmol">mmol/L</option></select></div></div>',calc:()=>{const n=Number(Tt("glu-valor"));return n>=0?Tt("glu-tipo")==="mg"?`${sn(n/18,2)} mmol/L`:`${sn(n*18,1)} mg/dL`:"Ingresa un valor válido."}},{id:"presion",name:"Presión arterial media",desc:"Cálculo orientativo a partir de PA sistólica y diastólica.",html:'<div class="field-row"><div class="field"><label for="pa-s">Sistólica (mmHg)</label><input id="pa-s" type="number" min="1"></div><div class="field"><label for="pa-d">Diastólica (mmHg)</label><input id="pa-d" type="number" min="1"></div></div>',calc:()=>{const n=Number(Tt("pa-s")),e=Number(Tt("pa-d"));return n>e&&e>0?`PAM ≈ ${sn((n+2*e)/3,1)} mmHg · presión de pulso ${sn(n-e,1)} mmHg`:"Revisa que la sistólica sea mayor que la diastólica."}},{id:"colesterol",name:"Estimación LDL (Friedewald)",desc:"Solo mg/dL y triglicéridos menores de 400 mg/dL.",html:'<div class="field-row"><div class="field"><label for="col-tc">Colesterol total (mg/dL)</label><input id="col-tc" type="number" min="0"></div><div class="field"><label for="col-hdl">HDL (mg/dL)</label><input id="col-hdl" type="number" min="0"></div><div class="field"><label for="col-tg">Triglicéridos (mg/dL)</label><input id="col-tg" type="number" min="0"></div></div>',calc:()=>{const n=Number(Tt("col-tc")),e=Number(Tt("col-hdl")),t=Number(Tt("col-tg"));return n>0&&e>=0&&t>=0&&n>e&&t<400?`LDL estimado ≈ ${sn(n-e-t/5,1)} mg/dL`:"Revisa los valores; la fórmula no se aplica con triglicéridos ≥400 mg/dL."}},{id:"imc",name:"Índice de masa corporal",desc:"El valor se calcula en todas las edades, pero la interpretación requiere curvas por edad y sexo.",html:'<div class="field-row"><div class="field"><label for="imc-p">Peso (kg)</label><input id="imc-p" type="number" min="0.1" step="0.1"></div><div class="field"><label for="imc-t">Talla (cm)</label><input id="imc-t" type="number" min="1" step="0.1"></div><div class="field"><label for="imc-edad">Edad (años)</label><input id="imc-edad" type="number" min="0" max="120" step="0.1"></div><div class="field"><label for="imc-sexo">Sexo para curva pediátrica</label><select id="imc-sexo"><option value="">No especificado</option><option value="f">Femenino</option><option value="m">Masculino</option></select></div></div>',calc:()=>{const n=Number(Tt("imc-p")),e=Number(Tt("imc-t"))/100,t=Number(Tt("imc-edad"));if(!(n>0&&e>0&&t>=0))return"Completa peso, talla y edad.";const i=n/(e*e);return t>=20?`IMC ${sn(i,1)} kg/m². Adulto: interpreta con criterios aplicables y contexto clínico.`:`IMC ${sn(i,1)} kg/m². Menor de 20 años: no aplicar categorías de adulto; requiere percentil o puntuación Z de IMC/edad por sexo.`}},{id:"goteo",name:"Goteo intravenoso",desc:"Gotas por minuto, tiempo de infusión o volumen administrado. Indica el factor de goteo del equipo.",html:'<div class="field"><label for="got-modo">Modalidad</label><select id="got-modo"><option value="gpm">Gotas por minuto</option><option value="tiempo">Tiempo de infusión</option><option value="volumen">Volumen administrado</option></select></div><div class="field-row"><div class="field"><label for="got-vol">Volumen (mL)</label><input id="got-vol" type="number" min="0.1"></div><div class="field"><label for="got-horas">Tiempo (horas)</label><input id="got-horas" type="number" min="0.01" step="0.01"></div><div class="field"><label for="got-vel">Velocidad (mL/h)</label><input id="got-vel" type="number" min="0.1"></div><div class="field"><label for="got-factor">Factor (gotas/mL)</label><input id="got-factor" type="number" min="0.1" value="20"></div></div>',calc:()=>{const n=Tt("got-modo"),e=Number(Tt("got-vol")),t=Number(Tt("got-horas")),i=Number(Tt("got-factor")),a=Number(Tt("got-vel"));if(n==="gpm")return e>0&&t>0&&i>0?`${sn(e*i/(t*60),0)} gotas/min (redondeado).`:"Completa volumen, tiempo y factor.";if(n==="tiempo"){if(!(e>0&&a>0))return"Completa volumen y velocidad.";const s=e/a;return`Tiempo de infusión: ${sn(s,2)} h (${sn(s*60,0)} min).`}return a>0&&t>0?`Volumen administrado: ${sn(a*t,1)} mL.`:"Completa velocidad y tiempo."}},{id:"glasgow",name:"Escala de Glasgow",desc:"Suma de respuestas ocular, verbal y motora; no sustituye la valoración completa.",html:'<div class="field"><label for="gl-o">Respuesta ocular</label><select id="gl-o"><option value="4">4 · Espontánea</option><option value="3">3 · A la voz</option><option value="2">2 · A presión</option><option value="1">1 · Ninguna</option></select></div><div class="field"><label for="gl-v">Respuesta verbal</label><select id="gl-v"><option value="5">5 · Orientada</option><option value="4">4 · Confusa</option><option value="3">3 · Palabras inapropiadas</option><option value="2">2 · Sonidos incomprensibles</option><option value="1">1 · Ninguna</option></select></div><div class="field"><label for="gl-m">Respuesta motora</label><select id="gl-m"><option value="6">6 · Obedece órdenes</option><option value="5">5 · Localiza</option><option value="4">4 · Retira</option><option value="3">3 · Flexión anormal</option><option value="2">2 · Extensión anormal</option><option value="1">1 · Ninguna</option></select></div>',calc:()=>`Glasgow: ${Number(Tt("gl-o"))+Number(Tt("gl-v"))+Number(Tt("gl-m"))}/15. Documenta cada componente por separado y condiciones que limiten la evaluación.`}];let Qs="agua";function Tt(n){var e;return((e=document.getElementById(n))==null?void 0:e.value)??""}function sn(n,e=0){return Number(n).toLocaleString("es-PE",{maximumFractionDigits:e,minimumFractionDigits:e})}function Jh(n){n.innerHTML=`${jt("Herramientas","Calculadoras clínicas","Calculadoras de apoyo con entradas explícitas y límites de uso visibles.")}
    <div class="clinical-calc-layout"><nav class="clinical-calc-nav">${ru.map(t=>`<button type="button" data-calc="${t.id}" class="clinical-tab${t.id===Qs?" is-active":""}">${L(t.name)}</button>`).join("")}</nav><section class="stu-panel" data-calc-panel></section></div>
    ${Yt("Los resultados son cálculos matemáticos, no decisiones clínicas. Verifica unidades, calibración, fórmulas y protocolos. La estimación de agua no recomienda un volumen universal; debes introducir el factor validado para el caso.")}`;const e=()=>{const t=ru.find(i=>i.id===Qs);n.querySelector("[data-calc-panel]").innerHTML=`<h2>${L(t.name)}</h2><p class="muted">${L(t.desc)}</p><div class="clinical-form">${t.html}</div><button class="btn btn--primary" type="button" data-calculate>Calcular</button><div class="clinical-result" data-calc-result aria-live="polite">Ingresa los datos para calcular.</div>`,n.querySelectorAll("[data-calc]").forEach(i=>i.classList.toggle("is-active",i.dataset.calc===Qs)),n.querySelector("[data-calculate]").addEventListener("click",()=>{n.querySelector("[data-calc-result]").textContent=t.calc()})};n.querySelectorAll("[data-calc]").forEach(t=>t.addEventListener("click",()=>{Qs=t.dataset.calc,e()})),e()}const xS=Object.freeze(Object.defineProperty({__proto__:null,render:Jh},Symbol.toStringTag,{value:"Module"}));function SS(n){n.innerHTML=`
    <div id="calc-basicas"></div>
    <div class="calc-divider" aria-hidden="true"></div>
    <div id="calc-clinicas"></div>
  `;const e=n.querySelector("#calc-basicas"),t=n.querySelector("#calc-clinicas");return e&&_S(e),t&&Jh(t),()=>{}}const Co=Object.freeze(Object.defineProperty({__proto__:null,render:SS},Symbol.toStringTag,{value:"Module"})),MS=["Medicina general","Pediatría","Ginecología / Obstetricia","Cirugía","Emergencia","UCi / UCI","Geriatría","Salud pública","Otra"];function ES(n){if(!n)return"";const e=new Date(n);return`${String(e.getDate()).padStart(2,"0")}/${String(e.getMonth()+1).padStart(2,"0")}/${e.getFullYear()}`}function ua(n){if(n===""||n===null||n===void 0)return null;const e=Number(n);return Number.isFinite(e)?e:null}function AS(n,e,t){return`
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
      <span class="lib-card__type">Creado ${ES(n.creado)}</span>
    </article>
  `}function TS(n){let e=rs();n.innerHTML=`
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
              <select id="caso-area" name="area">${MS.map(o=>`<option>${o}</option>`).join("")}</select>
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
  `;const t=n.querySelector("[data-casos-list]"),i=n.querySelector("[data-casos-count]"),a=n.querySelector("#casos-backdrop");function s(){e=rs(),i.textContent=e.length,t.innerHTML=e.length?e.map((o,l)=>AS(o,l,e.length)).join(""):'<div class="lib-empty"><p>Sube tu primer caso clínico para empezar a practicar.</p></div>',t.querySelectorAll("[data-ver-caso]").forEach(o=>{o.addEventListener("click",()=>{const l=e.find(c=>c.id===o.dataset.verCaso);l&&r(l)})}),t.querySelectorAll("[data-del-caso]").forEach(o=>{o.addEventListener("click",()=>{jf(o.dataset.delCaso),re("Caso eliminado.","info"),s()})})}function r(o){a.hidden=!1,a.innerHTML=`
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
    `,a.querySelectorAll("[data-cerrar-sim]").forEach(l=>l.addEventListener("click",()=>{a.hidden=!0}))}n.querySelector("[data-nuevo-caso]").addEventListener("click",()=>{a.hidden=!1}),a.querySelectorAll("[data-cerrar-caso]").forEach(o=>o.addEventListener("click",()=>{a.hidden=!0})),a.addEventListener("click",o=>{o.target===a&&(a.hidden=!0)}),a.querySelector("#caso-form").addEventListener("submit",o=>{o.preventDefault();const l=new FormData(o.currentTarget);Xf({titulo:String(l.get("titulo")||"").trim(),area:String(l.get("area")||"General"),paciente:String(l.get("paciente")||"").trim(),signosVitales:{fc:ua(l.get("fc")),fr:ua(l.get("fr")),paSistolica:ua(l.get("paSistolica")),paDiastolica:ua(l.get("paDiastolica")),spo2:ua(l.get("spo2")),temperatura:ua(l.get("temperatura"))},situacion:String(l.get("situacion")||"").trim(),preguntas:String(l.get("preguntas")||"").trim(),respuesta:String(l.get("respuesta")||"").trim()}),o.currentTarget.reset(),a.hidden=!0,re("Caso clínico guardado.","ok"),s()}),s()}const wS=Object.freeze(Object.defineProperty({__proto__:null,render:TS},Symbol.toStringTag,{value:"Module"})),Za=[{id:"sep-01",specialty:"Emergencias",difficulty:"Intermedio",title:"Paciente con fiebre y signos de hipoperfusión",patient:"Hombre, 65 años. Antecedente de hipertensión.",vitals:{fc:110,fr:25,pa:"90/60",spo2:91,temp:38.5},questions:[{q:"¿Qué alteraciones identificas en los signos vitales?",answer:"Taquicardia, taquipnea, hipotensión, hipoxemia e hipertermia: sugieren infección con compromiso hemodinámico."},{q:"¿Qué información adicional necesitas?",answer:"Historia de síntomas, foco infeccioso, diuresis, lactato, hemograma, función renal y comorbilidades."},{q:"¿Qué necesidades están comprometidas?",answer:"Oxigenación, perfusión tisular, termorregulación y eliminación."},{q:"¿Qué diagnósticos de enfermería considerarías?",answer:"Deterioro del intercambio gaseoso, perfusión tisular inefectiva, riesgo de shock y déficit de volumen."},{q:"¿Qué intervenciones priorizarías?",answer:"Oxigenoterapia, monitorización, accesos venosos, líquidos según prescripción, control de temperatura y aviso al equipo médico."}]},{id:"ped-01",specialty:"Pediatría",difficulty:"Básico",title:"Lactante con dificultad respiratoria",patient:"Niña, 8 meses. Cuadro de 3 días de tos y fiebre.",vitals:{fc:150,fr:52,pa:"85/50",spo2:93,temp:38.2},questions:[{q:"¿Qué alteraciones identificas?",answer:"Taquipnea, taquicardia e hipoxemia leves; fiebre. Posible infección respiratoria baja."},{q:"¿Qué información adicional necesitas?",answer:"Retracciones, sibilancias, alimentación, hidratación, vacunas y antecedentes de prematuridad."},{q:"¿Qué necesidades están comprometidas?",answer:"Oxigenación, alimentación/hidratación y confort."},{q:"¿Qué diagnósticos de enfermería considerarías?",answer:"Deterioro del intercambio gaseoso, riesgo de deshidratación y ansiedad familiar."},{q:"¿Qué intervenciones priorizarías?",answer:"Oxigenoterapia, control de temperatura, hidratación, posición semi-Fowler y educación a cuidadores."}]},{id:"ger-01",specialty:"Geriatría",difficulty:"Avanzado",title:"Adulto mayor con caída y confusión",patient:"Mujer, 82 años. Encontrada en el suelo; confusa.",vitals:{fc:96,fr:20,pa:"138/82",spo2:95,temp:36.8},questions:[{q:"¿Qué alteraciones identificas?",answer:"Confusión aguda; signos vitales relativamente estables. Posible causa traumática, infecciosa o metabólica."},{q:"¿Qué información adicional necesitas?",answer:"Hora de caída, medicación, anticoagulantes, glucemia, dolor, fracturas, infección urinaria."},{q:"¿Qué necesidades están comprometidas?",answer:"Seguridad, cognición y movilidad."},{q:"¿Qué diagnósticos de enfermería considerarías?",answer:"Riesgo de lesión, confusión aguda y deterioro de la movilidad física."},{q:"¿Qué intervenciones priorizarías?",answer:"Valoración neurológica, inmovilización si sospecha fractura, monitorización, prevención de caídas y coordinación médica."}]}];function CS(n){let e=Za[0],t=0,i=[];const a=[...new Set(Za.map(d=>d.specialty))];n.innerHTML=`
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
  `;const s=n.querySelector("#sim-specialty"),r=n.querySelector("#sim-case");function o(){const d=s.value,h=Za.filter(u=>u.specialty===d);r.innerHTML=h.map(u=>`<option value="${L(u.id)}">${L(u.title)} (${L(u.difficulty)})</option>`).join("")}s.addEventListener("change",o),o();function l(){const d=n.querySelector("#sim-body");d.innerHTML=`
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
        `,n.querySelector("#sim-restart").addEventListener("click",()=>{t=0,i=[],l()})):l()})}n.querySelector("#sim-start").addEventListener("click",()=>{const d=r.value;e=Za.find(h=>h.id===d)||Za[0],t=0,i=[],l()})}const RS=Object.freeze(Object.defineProperty({__proto__:null,render:CS},Symbol.toStringTag,{value:"Module"}));function PS(n){return`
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
  `}function LS(n){let e=mi();n.innerHTML=`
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
  `;const t=n.querySelector("#fc-backdrop");function i(){e=mi();const a=e.filter(o=>!o.estudiada),s=e.filter(o=>o.estudiada),r={pend:a,estd:s};n.querySelector("[data-fc-total]").textContent=e.length,n.querySelectorAll("[data-fc-count]").forEach(o=>{const l=o.dataset.fcCount;o.textContent=r[l].length}),Object.entries(r).forEach(([o,l])=>{const c=n.querySelector(`[data-board="${o}"]`);c.innerHTML=l.length?l.map(PS).join(""):`<p class="stu-hint">${o==="pend"?"Sin tarjetas pendientes.":"Aún no estudias ninguna."}</p>`,c.querySelectorAll(".flip").forEach(d=>{d.addEventListener("click",h=>{h.target.closest("button")||d.classList.toggle("is-flipped")})}),c.querySelectorAll("[data-del-fc]").forEach(d=>{d.addEventListener("click",()=>{$f(d.dataset.delFc),re("Flashcard eliminada.","info"),i()})}),c.querySelectorAll("[data-state-fc]").forEach(d=>{d.addEventListener("click",()=>{const h=e.find(u=>u.id===d.dataset.stateFc);h&&(Ru(h.id,{estudiada:!h.estudiada,repasos:h.repasos+(h.estudiada?0:1)}),re(h.estudiada?"Marcada como pendiente.":"¡Estudiada! Sigue así.","ok"),i())})})})}n.querySelector("[data-nueva-fc]").addEventListener("click",()=>{t.hidden=!1,t.querySelector("#fc-form").reset()}),t.querySelectorAll("[data-cerrar-fc]").forEach(a=>a.addEventListener("click",()=>{t.hidden=!0})),t.addEventListener("click",a=>{a.target===t&&(t.hidden=!0)}),t.querySelector("#fc-form").addEventListener("submit",a=>{a.preventDefault();const s=new FormData(a.currentTarget);Gf({pregunta:String(s.get("pregunta")||"").trim(),respuesta:String(s.get("respuesta")||"").trim(),tema:String(s.get("tema")||"").trim()}),a.currentTarget.reset(),t.hidden=!0,re("Flashcard creada.","ok"),i()}),i()}const xr=[{key:"genial",emoji:"😄",label:"Genial",color:"#4E7A5C"},{key:"bien",emoji:"🙂",label:"Bien",color:"#7FA07F"},{key:"neutro",emoji:"😐",label:"Neutro",color:"#B59A5C"},{key:"estres",emoji:"😟",label:"Estresado",color:"#B07818"},{key:"triste",emoji:"😢",label:"Triste",color:"#4F63A8"},{key:"agotado",emoji:"😴",label:"Agotado",color:"#A64A5A"}],DS=[{nombre:"Respiración 4-7-8",desc:"Inhala 4 s, sostén 7 s, exhala 8 s. Repite 4 veces para reducir la activación.",icon:"🌬️"},{nombre:"Técnica Pomodoro",desc:"25 minutos de estudio enfocado + 5 de pausa. Cada 4 ciclos, pausa larga de 15-20 min.",icon:"🍅"},{nombre:"Pausa activa",desc:"Cada hora, estira cuello, hombros y espalda durante 3-5 minutos.",icon:"🧘"},{nombre:"Diario de emociones",desc:"Escribe 2-3 líneas al final del día: qué sentiste y qué te ayudó.",icon:"✍️"},{nombre:"Contacto social",desc:"Hablar con un compañero o familiar reduce la sensación de una carga individual.",icon:"💬"},{nombre:"Higiene del sueño",desc:"Horario fijo para dormir, sin pantallas 30-60 min antes y ambiente oscuro.",icon:"🌙"}];function Sr(n){return String(n).padStart(2,"0")}function ou(){const n=new Date;return`${n.getFullYear()}-${Sr(n.getMonth()+1)}-${Sr(n.getDate())}`}function IS(n){const[e,t,i]=String(n||"").split("-").map(Number);return`${Sr(i)}/${Sr(t)}/${e}`}function lu(n){var e;return((e=xr.find(t=>t.key===n))==null?void 0:e.emoji)||"🙂"}function cu(n){var e;return((e=xr.find(t=>t.key===n))==null?void 0:e.label)||"—"}function Qh(n){const e=s(),t=[...No()].sort((r,o)=>o.fecha.localeCompare(r.fecha));n.innerHTML=`
    <div class="view-head">
      <span class="eyebrow">State of Mind</span>
      <h1>¿Cómo me siento hoy?</h1>
      <p>Un minuto para ti. Registrar emociones también es parte del cuidado.</p>
    </div>

    <div class="stu-panel mood">
      <h2 class="h2-inline">Estado de hoy</h2>
      <div class="mood__picker" data-mood-picker>
        ${xr.map(r=>`
          <button type="button" class="mood__btn${(e==null?void 0:e.emoji)===r.emoji?" is-active":""}" data-mood="${r.key}" style="--c:${r.color}" title="${r.label}">
            <span>${r.emoji}</span>
            <small>${r.label}</small>
          </button>`).join("")}
      </div>
      <textarea id="mood-nota" rows="2" placeholder="¿Qué está pasando? (opcional)…">${L((e==null?void 0:e.nota)||"")}</textarea>
      <div class="lib-form__actions">
        <button type="button" class="btn btn--primary" id="mood-guardar">Guardar cómo me siento</button>
      </div>
      ${e?`<p class="stu-hint">Registrado el día de hoy: ${lu(e.emoji)} ${cu(e.emoji)}.</p>`:'<p class="stu-hint">Aún no registras tu estado de hoy.</p>'}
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
                         <span class="mood-hist__emoji">${lu(r.emoji)}</span>
                         <div>
                           <strong>${cu(r.emoji)}</strong>
                           <span class="mood-hist__nota">${L(r.nota||"")}</span>
                         </div>
                         <time>${IS(r.fecha)}</time>
                       </li>`).join("")}
                 </ul>`:'<div class="lib-empty"><p>Tu diario emocional aparecerá aquí.</p></div>'}
        </div>
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <h2 class="h2-inline">Técnicas para el estrés académico</h2>
          <div class="stu-links">
            ${DS.map(r=>`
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
  `;const i=n.querySelector("[data-mood-picker]");let a=(e==null?void 0:e.emoji)||null;n.querySelectorAll("[data-mood]").forEach(r=>{r.addEventListener("click",()=>{a=r.dataset.mood,i.querySelectorAll("[data-mood]").forEach(o=>o.classList.toggle("is-active",o===r))})}),n.querySelector("#mood-guardar").addEventListener("click",()=>{if(!a){re("Elige un estado de ánimo primero.","error");return}const r=n.querySelector("#mood-nota").value.trim();Wf({fecha:ou(),emoji:xr.find(o=>o.key===a).emoji,nota:r}),re("Estado registrado. ¡Cuídate!","ok"),Qh(n)});function s(){return No().find(o=>o.fecha===ou())||null}}const NS=Object.freeze(Object.defineProperty({__proto__:null,render:Qh},Symbol.toStringTag,{value:"Module"})),US=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"],Dl=["Medicina","Cirugía","Pediatría","Gineco-obstetricia","UCI / Cuidados críticos","Emergencia","Atención primaria","Salud mental","Otro"];let Dt={userId:null,inicio:null,acumulado:0},Ni=null;function ef(){const n=new Date,e=t=>String(t).padStart(2,"0");return`${n.getFullYear()}-${e(n.getMonth()+1)}-${e(n.getDate())}`}function Fr(n){const[e,t,i]=String(n||"").split("-").map(Number);return!e||!t||!i?"—":`${i} ${US[t-1]} ${String(e).slice(2)}`}function Mr(n){const e=Math.max(0,Math.floor(n/1e3)),t=i=>String(i).padStart(2,"0");return`${t(Math.floor(e/3600))}:${t(Math.floor(e/60)%60)}:${t(e%60)}`}function Oi(n){const e=Math.round(n/6e4);if(e<60)return`${e} min`;const t=Math.floor(e/60),i=e%60;return i?`${t} h ${i} min`:`${t} h`}function lr(){return Dt.acumulado+(Dt.inicio?Date.now()-Dt.inicio:0)}function FS(n){return OS(),BS(n),()=>{Ni&&clearInterval(Ni),Ni=null}}function OS(){const n=Ct(),e=n?n.id:null;Dt.userId!==e&&(Dt={userId:e,inicio:null,acumulado:0})}function BS(n){const e=Kn(),t=Oa();n.innerHTML=`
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
        <strong data-count="${Ta()}">0</strong>
        <span>Horas clínicas</span>
      </div>
      <div class="stu-kpi">
        <strong>${Oi(ur())}</strong>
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
            <span class="prc-estado${Dt.inicio?" is-running":""}" data-cron-estado>
              ${Dt.inicio?"En marcha":"En pausa"}
            </span>
          </div>

          <div class="prc-cron" data-cron-display>${Mr(lr())}</div>

          <div class="prc-cron__controls">
            <button type="button" class="btn btn--primary" data-cron-toggle>${Dt.inicio?"Pausar":"Iniciar"}</button>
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
            <dd>${Ta()} h</dd>
            <dt>Tiempo de estudio</dt>
            <dd>${t.length?Oi(ur()):"Sin sesiones"}</dd>
            <dt>Última práctica</dt>
            <dd>${e[0]?L(e[0].lugar||e[0].area||"—"):"—"}</dd>
            <dt>Última sesión</dt>
            <dd>${t[0]?`${Fr(t[0].fecha)} · ${Oi(t[0].ms)}`:"—"}</dd>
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
              <select id="prc-area" name="area">${Dl.map(i=>`<option>${i}</option>`).join("")}</select>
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
  `,kS(n),HS(n),bc(n),_c(n)}function kS(n){const e=n.querySelector("[data-cron-display]"),t=n.querySelector("[data-cron-estado]"),i=n.querySelector("[data-cron-toggle]");function a(){const s=!!Dt.inicio;e.textContent=Mr(lr()),t.textContent=s?"En marcha":"En pausa",t.classList.toggle("is-running",s),i.textContent=s?"Pausar":"Iniciar",Ni&&(clearInterval(Ni),Ni=null),s&&(Ni=setInterval(()=>{e.isConnected&&(e.textContent=Mr(lr()))},1e3))}i.addEventListener("click",()=>{Dt.inicio?(Dt.acumulado+=Date.now()-Dt.inicio,Dt.inicio=null):Dt.inicio=Date.now(),a()}),n.querySelector("[data-cron-reset]").addEventListener("click",()=>{Dt={userId:Dt.userId,inicio:null,acumulado:0},a(),re("Cronómetro reiniciado.","info")}),n.querySelector("[data-cron-save]").addEventListener("click",()=>{const s=lr();if(s<6e4){re("Anota sesiones de al menos 1 minuto.","error");return}const r=n.querySelector("#prc-nota");Lu({ms:s,nota:String(r.value||"").trim(),fecha:ef()}),Dt={userId:Dt.userId,inicio:null,acumulado:0},r.value="",a(),_c(n),Or(n),re(`Sesión guardada: ${Oi(s)}.`,"ok")}),a()}function _c(n){const e=Oa(),t=n.querySelector("[data-sesiones-list]"),i=n.querySelector("[data-sesiones-count]");t.isConnected&&(i.textContent=`${e.length}`,t.innerHTML=e.length?`<ul class="prc-lista">${e.map(a=>`
        <li class="prc-item">
          <div class="prc-item__body">
            <strong>${Mr(a.ms)}</strong>
            <span>${L(a.nota||"Sesión de estudio")}</span>
            <em>${Fr(a.fecha)}</em>
          </div>
          <button type="button" class="prc-item__del" data-borrar-sesion="${a.id}" aria-label="Eliminar sesión">×</button>
        </li>`).join("")}</ul>`:'<div class="lib-empty"><p>Todavía no cronometras ninguna sesión.</p></div>',t.querySelectorAll("[data-borrar-sesion]").forEach(a=>{a.addEventListener("click",()=>{Jf(a.dataset.borrarSesion),_c(n),Or(n),re("Sesión eliminada.","info")})}))}function zS(n){return`
    <div class="ficha">
      <span class="ficha__sub">${L(n.area||"Práctica")} · ${L(n.fecha?Fr(n.fecha):"sin fecha")}</span>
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
    </div>`}function bc(n){const e=Kn(),t=n.querySelector("[data-practicas-list]"),i=n.querySelector("[data-practicas-count]");t.isConnected&&(i.textContent=`${e.length} · ${Ta()} h`,t.innerHTML=e.length?`<div class="lib-grid">${e.map(zS).join("")}</div>`:'<div class="lib-empty"><p>Aún no registras prácticas clínicas.</p><p class="muted">Usa «Nueva práctica» para anotar la primera.</p></div>',t.querySelectorAll("[data-editar]").forEach(a=>{a.addEventListener("click",()=>tf(n,a.dataset.editar))}),t.querySelectorAll("[data-borrar]").forEach(a=>{a.addEventListener("click",()=>{Kf(a.dataset.borrar),bc(n),Or(n),re("Práctica eliminada.","info")})}))}function tf(n,e){const t=n.querySelector("#prc-modal"),i=n.querySelector("#prc-form"),a=e?Kn().find(s=>s.id===e):null;i.querySelector('[name="id"]').value=a?a.id:"",i.querySelector("#prc-lugar").value=a&&a.lugar||"",i.querySelector("#prc-area").value=a&&a.area||Dl[0],i.querySelector("#prc-fecha").value=a?a.fecha||"":ef(),i.querySelector("#prc-horas").value=a?a.horas??"":"",i.querySelector("#prc-docente").value=a&&a.docente||"",i.querySelector("#prc-notas").value=a&&a.notas||"",t.querySelector("[data-prc-modal-titulo]").textContent=a?"Editar práctica":"Nueva práctica",t.hidden=!1}function HS(n){const e=n.querySelector("#prc-modal"),t=n.querySelector("#prc-form"),i=()=>{e.hidden=!0};n.querySelector("[data-nueva-practica]").addEventListener("click",()=>tf(n)),e.querySelectorAll("[data-prc-cerrar]").forEach(a=>a.addEventListener("click",i)),e.addEventListener("click",a=>{a.target===e&&i()}),t.addEventListener("submit",a=>{a.preventDefault();const s=new FormData(t),r=String(s.get("id")||""),o={lugar:String(s.get("lugar")||"").trim(),area:String(s.get("area")||"").trim(),fecha:String(s.get("fecha")||""),horas:Number(s.get("horas"))||0,docente:String(s.get("docente")||"").trim(),notas:String(s.get("notas")||"").trim()};if(!o.lugar){re("Escribe el hospital o la institución.","error");return}r?(Zf(r,o),re("Práctica actualizada.","ok")):(Yf(o),re("Práctica registrada.","ok")),i(),bc(n),Or(n)})}function Or(n){const e=Kn(),t=Oa(),i=n.querySelectorAll(".stu-kpi");if(i.length<4)return;i[0].querySelector("strong").textContent=e.length,i[1].querySelector("strong").textContent=Ta(),i[2].querySelector("strong").textContent=Oi(ur()),i[3].querySelector("strong").textContent=t.length;const a=n.querySelectorAll(".stu-academic dd");a.length>=4&&(a[0].textContent=`${Ta()} h`,a[1].textContent=t.length?Oi(ur()):"Sin sesiones",a[2].textContent=e[0]&&(e[0].lugar||e[0].area)||"—",a[3].textContent=t[0]?`${Fr(t[0].fecha)} · ${Oi(t[0].ms)}`:"—")}let Ne={userId:null,modo:"trabajo",fin:null,restante:25*60*1e3,trabajo:25,descanso:5},Ui=null;function nf(){const n=new Date;return`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}function du(n){return String(n).padStart(2,"0")}function Il(n){const e=Math.max(0,Math.ceil(n/1e3));return`${du(Math.floor(e/60))}:${du(e%60)}`}function cr(){return Ne.fin?Math.max(0,Ne.fin-Date.now()):Ne.restante}function VS(n,e={}){const t=Ct();Ne.userId!==(t==null?void 0:t.id)&&(Ne={userId:(t==null?void 0:t.id)||null,modo:"trabajo",fin:null,restante:25*60*1e3,trabajo:25,descanso:5});const i=["practicas","flashcards","metodos"].includes(e.tab)?e.tab:"practicas";n.innerHTML=`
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
  `;const a=n.querySelector("[data-study-content]");return i==="practicas"?FS(a):i==="flashcards"?LS(a):(GS(a),()=>{Ui&&clearInterval(Ui),Ui=null})}function GS(n){Wt().filter(e=>e.tipo==="resumen-estudio"),n.innerHTML=`
    <div class="study-method-grid">
      <section class="stu-panel">
        <div class="stu-panel__head"><h2 class="h2-inline">Pomodoro</h2><span class="pill" data-pomo-state>${Ne.modo==="trabajo"?"Enfoque":"Descanso"}</span></div>
        <p class="muted">Alterna periodos de concentración y pausas. Personaliza la duración de cada ciclo.</p>
        <div class="field-row">
          <div class="field"><label for="pomo-work">Enfoque (min)</label><input id="pomo-work" type="number" min="1" max="180" value="${Ne.trabajo}" /></div>
          <div class="field"><label for="pomo-break">Descanso (min)</label><input id="pomo-break" type="number" min="1" max="60" value="${Ne.descanso}" /></div>
        </div>
        <div class="pomo-clock" data-pomo-clock>${Il(cr())}</div>
        <div class="study-actions">
          <button class="btn btn--primary" type="button" data-pomo-toggle>${Ne.fin?"Pausar":"Iniciar"}</button>
          <button class="btn btn--ghost" type="button" data-pomo-reset>Reiniciar</button>
          <button class="btn btn--ghost" type="button" data-pomo-switch>Cambiar a ${Ne.modo==="trabajo"?"descanso":"enfoque"}</button>
        </div>
        <p class="stu-hint">Al completar un ciclo de enfoque, la sesión se registra en tu historial de estudio.</p>
      </section>

      <section class="stu-panel">
        <div class="stu-panel__head"><h2 class="h2-inline">Cuestionario rápido</h2><span class="pill">Basado en tus flashcards</span></div>
        <p class="muted">Genera preguntas de opción múltiple usando las tarjetas que ya creaste.</p>
        <div class="study-actions"><button class="btn btn--primary" type="button" data-quiz-start>Generar cuestionario</button><span class="stu-hint" data-quiz-status>${mi().length} tarjetas disponibles</span></div>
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
  `,$S(n),qS(n),WS(n)}function $S(n){const e=n.querySelector("[data-pomo-clock]"),t=n.querySelector("[data-pomo-state]"),i=n.querySelector("[data-pomo-toggle]"),a=n.querySelector("#pomo-work"),s=n.querySelector("#pomo-break"),r=()=>{const c=cr();e.textContent=Il(c),t.textContent=Ne.modo==="trabajo"?"Enfoque":"Descanso",i.textContent=Ne.fin?"Pausar":"Iniciar"},o=()=>{Ui&&clearInterval(Ui),Ui=null},l=()=>{o(),Ne.fin&&(Ui=setInterval(()=>{if(!e.isConnected){o();return}const c=cr();if(e.textContent=Il(c),c<=0){const d=Ne.modo;Ne.fin=null,d==="trabajo"?(Lu({ms:Ne.trabajo*6e4,nota:"Pomodoro · sesión de enfoque",fecha:nf()}),re("Ciclo Pomodoro completado. Tu sesión quedó registrada.","ok"),Ne.modo="descanso",Ne.restante=Ne.descanso*6e4):(re("Pausa completada. Puedes iniciar otro ciclo.","info"),Ne.modo="trabajo",Ne.restante=Ne.trabajo*6e4),o(),r()}},250))};i.addEventListener("click",()=>{Ne.fin?(Ne.restante=cr(),Ne.fin=null,o()):(Ne.trabajo=Math.min(180,Math.max(1,Number(a.value)||25)),Ne.descanso=Math.min(60,Math.max(1,Number(s.value)||5)),Ne.restante<=0&&(Ne.restante=(Ne.modo==="trabajo"?Ne.trabajo:Ne.descanso)*6e4),Ne.fin=Date.now()+Ne.restante,l()),r()}),n.querySelector("[data-pomo-reset]").addEventListener("click",()=>{o(),Ne.fin=null,Ne.modo="trabajo",Ne.trabajo=Math.min(180,Math.max(1,Number(a.value)||25)),Ne.descanso=Math.min(60,Math.max(1,Number(s.value)||5)),Ne.restante=Ne.trabajo*6e4,r()}),n.querySelector("[data-pomo-switch]").addEventListener("click",()=>{o(),Ne.fin=null,Ne.modo=Ne.modo==="trabajo"?"descanso":"trabajo",Ne.restante=(Ne.modo==="trabajo"?Ne.trabajo:Ne.descanso)*6e4,r()}),[a,s].forEach(c=>c.addEventListener("change",()=>{Ne.trabajo=Math.min(180,Math.max(1,Number(a.value)||25)),Ne.descanso=Math.min(60,Math.max(1,Number(s.value)||5)),Ne.fin||(Ne.restante=(Ne.modo==="trabajo"?Ne.trabajo:Ne.descanso)*6e4,r())})),Ne.fin?l():r()}function qS(n){const e=n.querySelector("[data-quiz-area]"),t=n.querySelector("[data-quiz-status]");let i=[],a=0,s=0;const r=()=>mi().filter(c=>{var d,h;return((d=c.pregunta)==null?void 0:d.trim())&&((h=c.respuesta)==null?void 0:h.trim())});function o(){if(!i.length){e.innerHTML='<p class="stu-hint">No hay suficientes tarjetas válidas. Crea al menos dos desde la pestaña Flashcards.</p>';return}if(a>=i.length){e.innerHTML=`<div class="quiz-feedback"><strong>Cuestionario finalizado</strong><p>Resultado: ${s} de ${i.length} respuestas correctas.</p><button type="button" class="btn btn--ghost btn--sm" data-quiz-again>Intentar otro</button></div>`,e.querySelector("[data-quiz-again]").addEventListener("click",l);return}const c=i[a];e.innerHTML=`
      <div class="quiz-progress">Pregunta ${a+1} de ${i.length}</div>
      <h3>${L(c.pregunta)}</h3>
      <div class="quiz-options">${c.opciones.map((d,h)=>`<button type="button" class="quiz-option" data-answer="${h}">${L(d.texto)}</button>`).join("")}</div>
      <div data-quiz-feedback aria-live="polite"></div>
    `,e.querySelectorAll("[data-answer]").forEach(d=>d.addEventListener("click",()=>{var g;if(e.dataset.answered)return;e.dataset.answered="1";const u=c.opciones[Number(d.dataset.answer)].id===c.id;u&&(s+=1,Ru(c.id,{estudiada:!0,repasos:(((g=mi().find(x=>x.id===c.id))==null?void 0:g.repasos)||0)+1})),d.classList.add(u?"is-correct":"is-wrong");const f=e.querySelector("[data-quiz-feedback]");f.innerHTML=`<p class="quiz-feedback ${u?"is-correct":"is-wrong"}">${u?"Correcto.":"No es correcto."} Respuesta: ${L(c.respuesta)}</p><button type="button" class="btn btn--primary btn--sm" data-quiz-next>${a+1===i.length?"Ver resultado":"Siguiente"}</button>`,f.querySelector("[data-quiz-next]").addEventListener("click",()=>{a+=1,e.dataset.answered="",o()})}))}function l(){const c=r();if(c.length<2){t.textContent=`${c.length} tarjetas válidas`,e.innerHTML='<p class="stu-hint">Agrega al menos dos flashcards con pregunta y respuesta para practicar.</p>';return}i=[...c].sort(()=>Math.random()-.5).slice(0,Math.min(5,c.length)).map(h=>{const u=c.filter(g=>g.id!==h.id).sort(()=>Math.random()-.5).slice(0,3),f=[{id:h.id,texto:h.respuesta},...u.map(g=>({id:g.id,texto:g.respuesta}))].sort(()=>Math.random()-.5);return{id:h.id,pregunta:h.pregunta,respuesta:h.respuesta,opciones:f}}),a=0,s=0,t.textContent=`${i.length} preguntas`,e.dataset.answered="",o()}n.querySelector("[data-quiz-start]").addEventListener("click",l)}function WS(n){const e=n.querySelector("[data-summary-list]"),t=()=>{const i=Wt().filter(a=>a.tipo==="resumen-estudio");e.innerHTML=i.length?i.map(a=>{var s;return`
      <article class="study-summary-card"><div><strong>${L(a.titulo)}</strong><small>${L(a.fecha||"")}</small></div>
      <p>${L(((s=a.datos)==null?void 0:s.contenido)||"")}</p><button type="button" class="btn btn--danger-text btn--sm" data-summary-delete="${a.id}">Eliminar</button></article>`}).join(""):'<p class="stu-hint">Todavía no guardaste resúmenes.</p>',e.querySelectorAll("[data-summary-delete]").forEach(a=>a.addEventListener("click",()=>{$i(a.dataset.summaryDelete),t(),re("Resumen eliminado.","info")}))};n.querySelector("[data-summary-form]").addEventListener("submit",i=>{i.preventDefault();const a=new FormData(i.currentTarget);Ua({tipo:"resumen-estudio",titulo:String(a.get("titulo")||"").trim(),fecha:nf(),datos:{contenido:String(a.get("contenido")||"").trim()}}),i.currentTarget.reset(),t(),re("Resumen guardado.","ok")}),t()}const XS=Object.freeze(Object.defineProperty({__proto__:null,render:VS},Symbol.toStringTag,{value:"Module"}));function af(n){const e=Ct();if(!e)return;const t=dn(),i=t.foto||"";n.innerHTML=`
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
  `;let a=i;n.querySelector("#pf-foto").addEventListener("change",s=>{const r=s.target.files&&s.target.files[0];if(!r)return;const o=new FileReader;o.onload=()=>{a=String(o.result||"")},o.readAsDataURL(r)}),n.querySelector("#perfil-form").addEventListener("submit",s=>{s.preventDefault();const r=new FormData(s.currentTarget),o=String(r.get("nombre")||"").trim();if(a&&!a.startsWith("data:image")){re("Formato de foto no válido.","error");return}Hl({universidad:String(r.get("universidad")||"").trim(),semestre:String(r.get("semestre")||"").trim(),codigo:String(r.get("codigo")||"").trim(),foto:a}),o&&o!==e.nombre&&Bu(o),re("Perfil actualizado.","ok"),af(n)})}const jS=Object.freeze(Object.defineProperty({__proto__:null,render:af},Symbol.toStringTag,{value:"Module"})),YS=[{id:"rn",title:"Recién nacido",sub:"Atención inmediata, valoración neonatal, lactancia y cuidados básicos.",terms:["neonato","recién nacido","neonatal","cordón","lactancia"]},{id:"nino",title:"Niño y adolescente",sub:"Valoración pediátrica, administración segura y educación familiar.",terms:["niño","niña","pediatr","adolescente","vacunación","crecimiento"]},{id:"adulto",title:"Adulto",sub:"Procedimientos generales, cuidados médico-quirúrgicos y urgencias.",terms:["adulto","cateter","sonda","curación","venopunción","quirúrg","presión"]},{id:"mayor",title:"Adulto mayor",sub:"Cuidados integrales, movilidad, prevención de lesiones y funcionalidad.",terms:["adulto mayor","geriatr","dependencia","caídas","movilidad"]}];function ZS(n){const e=va("manual");n.innerHTML=`${jt("Consulta profesional","Guías de procedimientos","Material organizado por etapa de vida. Consulta la ficha original para revisar su alcance y referencias.")}
    <div class="clinical-grid">${YS.map(t=>{const i=e.filter(a=>{const s=`${a.title} ${(a.tags||[]).join(" ")} ${(a.sections||[]).map(r=>`${r.h} ${r.p}`).join(" ")}`.toLowerCase();return t.terms.some(r=>s.includes(r))});return`<section class="clinical-card"><span class="eyebrow">Etapa de vida</span><h2>${L(t.title)}</h2><p>${L(t.sub)}</p>
        ${i.length?`<ul class="clinical-link-list">${i.map(a=>`<li><a href="#/biblioteca/ver/${encodeURIComponent(a.id)}">${L(a.title)} →</a></li>`).join("")}</ul>`:'<p class="muted">No se encontraron fichas específicas para esta etapa en la biblioteca actual.</p>'}
      </section>`}).join("")}</div>
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Biblioteca completa de procedimientos</h2><a class="stu-inline-link" href="#/biblioteca">Abrir biblioteca →</a></div><p class="muted">${e.length} guías o manuales disponibles en el contenido local.</p><div class="clinical-link-list">${e.map(t=>`<a href="#/biblioteca/ver/${encodeURIComponent(t.id)}">${L(t.title)} →</a>`).join("")}</div></section>
    ${Yt("La clasificación por etapa de vida es orientativa y depende del contenido disponible. Antes de ejecutar un procedimiento, verifica indicaciones, contraindicaciones, competencias y protocolo institucional.")}`}const KS=Object.freeze(Object.defineProperty({__proto__:null,render:ZS},Symbol.toStringTag,{value:"Module"}));function JS(n){const e=va("nanda"),t=va("noc"),i=va("nic"),a=()=>{const s=Nr("pae"),r=n.querySelector("[data-pae-list]");r&&(r.innerHTML=yS(s,"Aún no has guardado planes de cuidados."),vc(n,a))};n.innerHTML=`${jt("Proceso de Atención de Enfermería","PAE · NANDA, NOC y NIC","Construye y conserva un plan de cuidados relacionando valoración, diagnóstico, resultados e intervenciones.")}
    <form class="stu-panel clinical-form" data-pae-form>
      <div class="field-row"><div class="field"><label for="pae-paciente">Identificador o iniciales del paciente</label><input id="pae-paciente" name="paciente" maxlength="80" placeholder="Evita datos identificativos innecesarios"></div><div class="field"><label for="pae-fecha">Fecha</label><input id="pae-fecha" name="fecha" type="date" value="${Yn()}" required></div></div>
      <div class="field"><label for="pae-valoracion">Valoración / datos relevantes</label><textarea id="pae-valoracion" name="valoracion" rows="3" required placeholder="Datos subjetivos y objetivos relevantes…"></textarea></div>
      <div class="field"><label for="pae-nanda">Diagnóstico NANDA</label><select id="pae-nanda" name="nanda">${wo(e)}</select></div>
      <div class="field"><label for="pae-noc">Resultado esperado NOC</label><select id="pae-noc" name="noc">${wo(t)}</select></div>
      <div class="field"><label for="pae-indicador">Indicadores / meta / plazo</label><textarea id="pae-indicador" name="indicador" rows="2" placeholder="Indicadores seleccionados y meta acordada…"></textarea></div>
      <div class="field"><label for="pae-nic">Intervención NIC</label><select id="pae-nic" name="nic">${wo(i)}</select></div>
      <div class="field"><label for="pae-actividades">Actividades y frecuencia</label><textarea id="pae-actividades" name="actividades" rows="3" placeholder="Actividades concretas, responsable y frecuencia…"></textarea></div>
      <div class="field"><label for="pae-evaluacion">Evaluación</label><textarea id="pae-evaluacion" name="evaluacion" rows="2" placeholder="Respuesta del paciente y revisión del resultado…"></textarea></div>
      <button class="btn btn--primary" type="submit">Guardar plan de cuidados</button>
      <p class="stu-hint">Catálogos locales disponibles: ${e.length} NANDA · ${t.length} NOC · ${i.length} NIC.</p>
    </form>
    <section class="stu-panel"><h2 class="h2-inline">Planes guardados</h2><div data-pae-list></div></section>
    ${Yt("Este formulario ayuda a documentar el razonamiento enfermero; no valida automáticamente la pertinencia ni reemplaza la edición oficial vigente de NANDA-I, NOC o NIC. Los códigos y descripciones deben comprobarse en fuentes autorizadas.")}`,n.querySelector("[data-pae-form]").addEventListener("submit",s=>{s.preventDefault();const r=new FormData(s.currentTarget),o=u=>String(r.get(u)||"").trim(),l=(u,f)=>va(u).find(g=>g.id===f),c=l("nanda",o("nanda")),d=l("noc",o("noc")),h=l("nic",o("nic"));Ur({tipo:"pae",titulo:`PAE · ${o("paciente")||"Paciente sin identificador"}`,fecha:o("fecha"),datos:{paciente:o("paciente"),valoracion:o("valoracion"),nanda:c?{id:c.id,codigo:c.code,titulo:c.title}:null,noc:d?{id:d.id,codigo:d.code,titulo:d.title}:null,indicador:o("indicador"),nic:h?{id:h.id,codigo:h.code,titulo:h.title}:null,actividades:o("actividades"),evaluacion:o("evaluacion")}}),s.currentTarget.reset(),n.querySelector("#pae-fecha").value=Yn(),re("Plan de cuidados guardado.","ok"),a()}),a()}const QS=Object.freeze(Object.defineProperty({__proto__:null,render:JS},Symbol.toStringTag,{value:"Module"})),Ro=[{id:"rn",title:"Recién nacido",note:"Valorar edad gestacional, horas/días de vida, transición neonatal y condiciones perinatales."},{id:"nino",title:"Niño y adolescente",note:"Interpretar frecuencia cardiaca, respiratoria y presión según edad, talla y contexto."},{id:"adulto",title:"Adulto",note:"Valorar tendencias, situación basal, síntomas, tratamiento y contexto clínico."},{id:"mayor",title:"Adulto mayor",note:"Considerar fragilidad, comorbilidades, fármacos, ortostatismo y objetivos individualizados."}],eM=[["FC","lpm"],["FR","rpm"],["PA sistólica","mmHg"],["PA diastólica","mmHg"],["SpO₂","%"],["Temperatura","°C"]];function tM(n){n.innerHTML=`${jt("Valoración clínica","Signos vitales por etapa de vida","Guía de registro estructurado. La referencia numérica debe ser seleccionada según edad y protocolo clínico.")}
    <div class="clinical-tabs">${Ro.map((i,a)=>`<button class="clinical-tab${a===0?" is-active":""}" type="button" data-stage="${i.id}">${L(i.title)}</button>`).join("")}</div>
    <section class="stu-panel" data-stage-panel></section>
    <section class="stu-panel"><h2 class="h2-inline">Registro de signos vitales</h2><p class="muted">Para registrar un control del paciente utiliza la vista de signos vitales ya integrada.</p><a class="btn btn--primary" href="#/signos-vitales">Abrir registro de pacientes y controles →</a></section>
    ${Yt("No mostramos rangos numéricos universales en esta pantalla para evitar aplicar un valor de adulto a un recién nacido o niño. Consulta tablas institucionales validadas y considera edad gestacional, edad exacta, altitud, dispositivo, estado clínico y método de medición.")}`;let e=Ro[0].id;const t=()=>{const i=Ro.find(a=>a.id===e);n.querySelector("[data-stage-panel]").innerHTML=`<h2>${L(i.title)}</h2><p>${L(i.note)}</p><div class="clinical-vitals-grid">${eM.map(([a,s])=>`<div><span>${L(a)}</span><strong>Registrar según protocolo</strong><small>${L(s)}</small></div>`).join("")}</div><p class="stu-hint">La frecuencia y el método de control deben ajustarse a la condición del paciente y al procedimiento local.</p>`,n.querySelectorAll("[data-stage]").forEach(a=>a.classList.toggle("is-active",a.dataset.stage===e))};n.querySelectorAll("[data-stage]").forEach(i=>i.addEventListener("click",()=>{e=i.dataset.stage,t()})),t()}const nM=Object.freeze(Object.defineProperty({__proto__:null,render:tM},Symbol.toStringTag,{value:"Module"})),Nl=[{id:"soapie",title:"SOAPIE",fields:[["S · Subjetivo","subjetivo"],["O · Objetivo","objetivo"],["A · Análisis / valoración","analisis"],["P · Plan","plan"],["I · Intervención","intervencion"],["E · Evaluación","evaluacion"]]},{id:"signos-registro",title:"Registro de signos vitales",fields:[["Frecuencia cardiaca (lpm)","fc","number"],["Frecuencia respiratoria (rpm)","fr","number"],["Presión sistólica (mmHg)","pas","number"],["Presión diastólica (mmHg)","pad","number"],["SpO₂ (%)","spo2","number"],["Temperatura (°C)","temp","number"],["Observaciones","obs"]]},{id:"balance",title:"Balance hídrico",fields:[["Ingresos (mL)","ingresos","number"],["Egresos (mL)","egresos","number"],["Periodo","periodo"],["Detalle de ingresos / egresos","detalle"]]},{id:"turno",title:"Entrega y recepción de turno",fields:[["Situación actual","situacion"],["Antecedentes relevantes","antecedentes"],["Valoración","valoracion"],["Pendientes y riesgos","pendientes"],["Receptor / responsable","responsable"]]},{id:"nota",title:"Notas de enfermería",fields:[["Nota","nota"]]},{id:"evolucion",title:"Evolución de enfermería",fields:[["Evolución / respuesta","evolucion"],["Cuidados realizados","cuidados"],["Plan / pendientes","pendientes"]]},{id:"checklist",title:"Lista de verificación de procedimientos",fields:[["Procedimiento","procedimiento"],["Identificación y consentimiento","identificacion"],["Higiene de manos y EPP","bioseguridad"],["Material y equipo","material"],["Ejecución según protocolo","ejecucion"],["Evaluación y registro","evaluacion"],["Observaciones","observaciones"]]}],iM=Object.fromEntries(Nl.map(n=>[n.id,n.title]));function aM(n){const e="soapie";n.innerHTML=`${jt("Registro clínico","Documentación de enfermería","Plantillas de apoyo para elaborar registros estructurados. Selecciona el formato y conserva el registro en tu cuenta.")}
    <div class="clinical-tabs">${Nl.map(s=>`<button class="clinical-tab${s.id===e?" is-active":""}" type="button" data-doc-tab="${s.id}">${L(s.title)}</button>`).join("")}</div>
    <section class="stu-panel"><form data-doc-form><div class="field-row"><div class="field"><label for="doc-paciente">Identificador o iniciales del paciente</label><input id="doc-paciente" name="paciente" maxlength="80" placeholder="Evita datos identificativos innecesarios"></div><div class="field"><label for="doc-fecha">Fecha y hora</label><input id="doc-fecha" name="fecha" type="datetime-local" required></div></div><div data-doc-fields></div><button class="btn btn--primary" type="submit">Guardar documentación</button></form></section>
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Registros guardados</h2><span class="stu-hint">Almacenados en este perfil</span></div><div data-doc-list></div></section>
    ${Yt("No se envía información a una historia clínica oficial. Usa identificadores mínimos en esta herramienta de demostración; protege la confidencialidad y realiza el registro definitivo en el sistema autorizado de tu institución.")}`;let t=e;const i=()=>{const s=Nl.find(r=>r.id===t);n.querySelector("[data-doc-fields]").innerHTML=s.fields.map(([r,o,l="text"])=>`<div class="field"><label for="doc-${o}">${L(r)}</label>${["nota","detalle","observaciones","pendientes","evolucion","cuidados","situacion","antecedentes","valoracion","subjetivo","objetivo","analisis","plan","intervencion","evaluacion"].includes(o)?`<textarea id="doc-${o}" name="${o}" rows="3"></textarea>`:`<input id="doc-${o}" name="${o}" type="${l}" step="any">`}</div>`).join(""),n.querySelectorAll("[data-doc-tab]").forEach(r=>r.classList.toggle("is-active",r.dataset.docTab===t))},a=()=>{const s=Nr(t),r=n.querySelector("[data-doc-list]");r.innerHTML=s.length?`<div class="clinical-record-list">${s.map(o=>{var l;return`<article class="clinical-record"><div><strong>${L(o.titulo)}</strong><small>${L(o.fecha||"")}</small></div><p>${L(((l=o.datos)==null?void 0:l.resumen)||Object.entries(o.datos||{}).filter(([c])=>c!=="paciente").map(([c,d])=>`${c}: ${d}`).join(" · ").slice(0,300))}</p><button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-delete-record="${L(o.id)}">Eliminar</button></article>`}).join("")}</div>`:'<div class="lib-empty"><p>No hay registros de este formato.</p></div>',vc(n,a)};n.querySelectorAll("[data-doc-tab]").forEach(s=>s.addEventListener("click",()=>{t=s.dataset.docTab,i(),a()})),n.querySelector("[data-doc-form]").addEventListener("submit",s=>{var d;s.preventDefault();const r=new FormData(s.currentTarget),o=String(r.get("paciente")||"").trim(),l=String(r.get("fecha")||"").slice(0,10)||Yn(),c={};for(const[h,u]of r.entries())h!=="paciente"&&h!=="fecha"&&(c[h]=u===""?null:["number"].includes((d=n.querySelector(`[name="${h}"]`))==null?void 0:d.type)?Number(u):String(u).trim());t==="balance"&&(c.balanceNetoMl=Number(c.ingresos||0)-Number(c.egresos||0)),Ur({tipo:t,titulo:`${iM[t]} · ${o||"Sin identificador"}`,fecha:l,datos:{paciente:o,...c}}),s.currentTarget.reset(),n.querySelector("#doc-fecha").value=su(),re("Registro guardado.","ok"),a()}),n.querySelector("#doc-fecha").value=su(),i(),a()}const sM=Object.freeze(Object.defineProperty({__proto__:null,render:aM},Symbol.toStringTag,{value:"Module"})),rM=[["Analgésicos",["paracetamol","acetaminofen","tramadol","morfina","analgesico"]],["Antiinflamatorios (AINE)",["ibuprofeno","naproxeno","diclofenaco","ketorolaco","aine","antiinflamatorio"]],["Antibióticos",["amoxicilina","azitromicina","ceftriaxona","antibiotico","penicilina"]],["Antivirales",["aciclovir","oseltamivir","antiviral"]],["Antiparasitarios",["albendazol","metronidazol","ivermectina","antiparasitario"]],["Antifúngicos",["fluconazol","nistatina","antifungico"]],["Antidepresivos",["sertralina","fluoxetina","antidepresivo"]],["Ansiolíticos",["diazepam","clonazepam","ansiolitico"]],["Antihipertensivos",["losartan","enalapril","amlodipino","antihipertensivo"]],["Anticoagulantes",["warfarina","heparina","apixaban","anticoagulante"]],["Anticonvulsivos",["valproato","carbamazepina","levetiracetam","anticonvulsivo"]],["Antipsicóticos",["risperidona","quetiapina","haloperidol","antipsicotico"]],["Hipolipemiantes",["atorvastatina","simvastatina","hipolipemiante"]],["Diuréticos",["furosemida","hidroclorotiazida","espironolactona","diuretico"]]];function uu(n){return String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}function oM(n){const e=va("vademecum"),t=rM.map(([i,a])=>{const s=e.filter(r=>{const o=uu(`${r.title} ${(r.tags||[]).join(" ")} ${(r.sections||[]).map(l=>`${l.h} ${l.p}`).join(" ")}`);return a.some(l=>o.includes(uu(l)))});return{name:i,matches:s}});n.innerHTML=`${jt("Referencia farmacológica","Farmacología","Consulta los grupos terapéuticos y abre las fichas que están disponibles en el vademécum local.")}
    ${Yt("No prescribas ni calcules dosis usando esta clasificación. La indicación depende del diagnóstico, edad, peso, embarazo, función renal/hepática, alergias, interacciones y normativa local. No se han añadido dosis inventadas.")}
    <div class="clinical-grid">${t.map(i=>`<section class="clinical-card"><h2>${L(i.name)}</h2><span class="pill">${i.matches.length} ficha(s) local(es)</span>${i.matches.length?`<ul class="clinical-link-list">${i.matches.map(a=>`<li><a href="#/biblioteca/ver/${encodeURIComponent(a.id)}">${L(a.title)} →</a></li>`).join("")}</ul>`:'<p class="muted">Grupo identificado; todavía no hay fichas locales verificadas.</p>'}</section>`).join("")}</div>
    <section class="stu-panel"><h2 class="h2-inline">Vademécum completo</h2><p class="muted">${e.length} fichas disponibles.</p><div class="clinical-link-list">${e.map(i=>`<a href="#/biblioteca/ver/${encodeURIComponent(i.id)}">${L(i.title)} →</a>`).join("")}</div><a href="#/biblioteca" class="btn btn--ghost btn--sm">Abrir biblioteca completa</a></section>`}const lM=Object.freeze(Object.defineProperty({__proto__:null,render:oM},Symbol.toStringTag,{value:"Module"})),cM=[["Afasia","Alteración de la capacidad para producir o comprender lenguaje."],["Anamnesis","Entrevista para recoger antecedentes y datos de salud."],["Anuria","Ausencia o producción prácticamente nula de orina; requiere valoración clínica."],["Cianosis","Coloración azulada de piel o mucosas asociada a alteración de oxigenación o perfusión."],["Disnea","Sensación subjetiva de dificultad respiratoria."],["Edema","Acumulación de líquido en el espacio intersticial."],["Hematemesis","Vómito con sangre."],["Hematuria","Presencia de sangre en la orina."],["Hipoxemia","Disminución del oxígeno en sangre arterial."],["Ictericia","Coloración amarillenta de piel y mucosas por aumento de bilirrubina."],["Isquemia","Disminución del flujo sanguíneo a un tejido."],["Oliguria","Disminución del volumen urinario."],["Perfusión","Paso de sangre a través de los tejidos y capilares."],["Taquipnea","Aumento de la frecuencia respiratoria respecto del rango esperado."],["Triage / triaje","Proceso de priorización según gravedad y urgencia."]],dM=[["FC","Frecuencia cardiaca"],["FR","Frecuencia respiratoria"],["PA","Presión arterial"],["SpO₂","Saturación periférica de oxígeno"],["T°","Temperatura"],["VO","Vía oral"],["IV","Intravenosa"],["IM","Intramuscular"],["SC","Subcutánea"],["NPO","Nada por vía oral (uso frecuente en ciertos entornos; confirmar orden vigente)"],["PRN","Según necesidad; debe acompañarse de indicación clara"],["EVA","Escala visual analógica del dolor"],["EPP","Equipo de protección personal"],["RCP","Reanimación cardiopulmonar"],["BH","Balance hídrico: registro de ingresos y egresos de líquidos"]];function uM(n){n.innerHTML=`${jt("Consulta rápida","Terminología y abreviaturas médicas","Glosario básico orientativo. Busca por término o abreviatura.")}
    <section class="stu-panel"><div class="field"><label for="term-search">Buscar</label><input id="term-search" type="search" placeholder="Ej. disnea, FC, intravenosa…"></div><div class="clinical-tabs"><button class="clinical-tab is-active" type="button" data-term-tab="terms">Terminología</button><button class="clinical-tab" type="button" data-term-tab="abbr">Abreviaturas</button></div><div data-term-list></div></section>
    ${Yt("Las abreviaturas pueden variar entre instituciones y algunas son ambiguas o desaconsejadas. Evita abreviaturas no aprobadas y confirma siempre el contexto de una orden clínica.")}`;let e="terms";const t=()=>{const i=(n.querySelector("#term-search").value||"").trim().toLowerCase(),a=(e==="terms"?cM:dM).filter(([s,r])=>`${s} ${r}`.toLowerCase().includes(i));n.querySelector("[data-term-list]").innerHTML=a.length?`<div class="clinical-glossary">${a.map(([s,r])=>`<article><strong>${L(s)}</strong><p>${L(r)}</p></article>`).join("")}</div>`:'<p class="muted">No se encontraron coincidencias.</p>',n.querySelectorAll("[data-term-tab]").forEach(s=>s.classList.toggle("is-active",s.dataset.termTab===e))};n.querySelector("#term-search").addEventListener("input",t),n.querySelectorAll("[data-term-tab]").forEach(i=>i.addEventListener("click",()=>{e=i.dataset.termTab,t()})),t()}const hM=Object.freeze(Object.defineProperty({__proto__:null,render:uM},Symbol.toStringTag,{value:"Module"})),fM=[{title:"Ministerio de Salud del Perú (MINSA)",desc:"Normas técnicas, documentos normativos, alertas y publicaciones oficiales.",url:"https://www.gob.pe/minsa",query:"enfermería norma técnica"},{title:"Biblioteca Virtual en Salud (BVS)",desc:"Literatura científica y recursos de salud para búsquedas bibliográficas.",url:"https://bvsalud.org/",query:"enfermería"},{title:"PubMed",desc:"Base bibliográfica biomédica; filtra por fecha, tipo de estudio y población.",url:"https://pubmed.ncbi.nlm.nih.gov/",query:"nursing"},{title:"Organización Mundial de la Salud (OMS)",desc:"Guías, fichas técnicas y publicaciones internacionales.",url:"https://www.who.int/es",query:"nursing"}];function pM(n){const e=new Date().toLocaleDateString("es-PE",{day:"2-digit",month:"long",year:"numeric"}),t=()=>{const i=n.querySelector("[data-update-list]"),a=Nr("resumen-cientifico");i.innerHTML=a.length?`<div class="clinical-record-list">${a.map(s=>{var r,o;return`<article class="clinical-record"><div><strong>${L(s.titulo)}</strong><small>${L(s.fecha||"")}</small></div><p>${L(((r=s.datos)==null?void 0:r.resumen)||"")}</p>${(o=s.datos)!=null&&o.url?`<a href="${L(s.datos.url)}" target="_blank" rel="noopener">Abrir fuente →</a>`:""}<button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-delete-record="${L(s.id)}">Eliminar</button></article>`}).join("")}</div>`:'<p class="muted">Aún no guardaste resúmenes en este dispositivo.</p>',vc(n,t)};n.innerHTML=`${jt("Vigilancia del conocimiento","Actualización científica","Accede a fuentes primarias y registra resúmenes propios de artículos, alertas o cambios de protocolo.")}
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Directorio de fuentes</h2><span class="pill">Consulta: ${L(e)}</span></div><p class="muted">La fecha corresponde a la consulta de este directorio; no significa que cada portal haya publicado contenido hoy ni que exista un feed sincronizado.</p><div class="clinical-grid">${fM.map(i=>`<article class="clinical-card"><h3>${L(i.title)}</h3><p>${L(i.desc)}</p><a href="${i.url}" target="_blank" rel="noopener">Visitar fuente →</a><a class="stu-inline-link" href="${i.url}${i.url.includes("pubmed")?"?term=":"?search="}${encodeURIComponent(i.query)}" target="_blank" rel="noopener">Buscar enfermería →</a></article>`).join("")}</div></section>
    <section class="stu-panel"><h2 class="h2-inline">Registrar una lectura o revisión de protocolo</h2><form data-update-form><div class="field"><label for="upd-title">Título del artículo / protocolo</label><input id="upd-title" name="titulo" required maxlength="180"></div><div class="field-row"><div class="field"><label for="upd-type">Tipo</label><select id="upd-type" name="tipo"><option>Artículo</option><option>Revisión de protocolo</option><option>Alerta sanitaria</option><option>Actualización normativa</option></select></div><div class="field"><label for="upd-date">Fecha de lectura</label><input id="upd-date" name="fecha" type="date" value="${Yn()}" required></div></div><div class="field"><label for="upd-source">URL de la fuente</label><input id="upd-source" name="url" type="url" placeholder="https://…"></div><div class="field"><label for="upd-summary">Resumen y relevancia clínica</label><textarea id="upd-summary" name="resumen" rows="4" required></textarea></div><button class="btn btn--primary" type="submit">Guardar resumen</button></form></section>
    <section class="stu-panel"><h2 class="h2-inline">Mis resúmenes</h2><div data-update-list></div></section>
    ${Yt("NurseCore no descarga ni valida artículos automáticamente en esta versión. Verifica fecha, diseño, población, limitaciones, conflictos de interés y vigencia del protocolo antes de trasladar conclusiones a la práctica.")}`,n.querySelector("[data-update-form]").addEventListener("submit",i=>{i.preventDefault();const a=new FormData(i.currentTarget);String(a.get("titulo")).trim(),Ur({tipo:"resumen-cientifico",titulo,fecha:String(a.get("fecha")||""),datos:{tipo:String(a.get("tipo")||""),url:String(a.get("url")||""),resumen:String(a.get("resumen")||"").trim()}}),i.currentTarget.reset(),n.querySelector("#upd-date").value=Yn(),re("Resumen guardado.","ok"),t()}),t()}const mM=Object.freeze(Object.defineProperty({__proto__:null,render:pM},Symbol.toStringTag,{value:"Module"}));function hu(n,e){const t=new Date(`${n}T12:00:00`),i=new Date(`${e}T12:00:00`);if(Number.isNaN(t.getTime())||Number.isNaN(i.getTime())||i<t)return null;let a=i.getFullYear()-t.getFullYear(),s=i.getMonth()-t.getMonth(),r=i.getDate()-t.getDate();if(r<0){s--;const o=new Date(i.getFullYear(),i.getMonth(),0);r+=o.getDate()}return s<0&&(a--,s+=12),{years:a,months:s,days:r,totalMonths:a*12+s}}function er(){return"Consultar el cronograma vigente de la NTS CRED del MINSA"}function gM(n){const e=()=>{const i=Nr("cred-control"),a=n.querySelector("[data-cred-list]");a.innerHTML=i.length?`<div class="clinical-record-list">${i.map(s=>{var r,o,l,c,d;return`<article class="clinical-record"><div><strong>${L(s.titulo)}</strong><small>${L(s.fecha||"")}</small></div><p>Edad: ${L(((r=s.datos)==null?void 0:r.edad)||"—")} · Peso: ${L(((o=s.datos)==null?void 0:o.peso)||"—")} kg · Talla: ${L(((l=s.datos)==null?void 0:l.talla)||"—")} cm · Seguimiento: ${L(((c=s.datos)==null?void 0:c.frecuencia)||er())}</p><p>${L(((d=s.datos)==null?void 0:d.observaciones)||"")}</p><button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-remove-cred="${L(s.id)}">Eliminar</button></article>`}).join("")}</div>`:'<p class="muted">No hay controles CRED registrados.</p>',a.querySelectorAll("[data-remove-cred]").forEach(s=>s.addEventListener("click",()=>{$i(s.dataset.removeCred),e(),re("Control eliminado.","info")}))};n.innerHTML=`${jt("Atención integral infantil","Control de Crecimiento y Desarrollo (CRED)","Registro de controles, antropometría y seguimiento para niñas y niños.")}
    <section class="stu-panel"><form data-cred-form><div class="field-row"><div class="field"><label for="cred-id">Código / iniciales del niño o niña</label><input id="cred-id" name="identificador" required maxlength="80" placeholder="No uses nombre completo si no es necesario"></div><div class="field"><label for="cred-sexo">Sexo para curvas de crecimiento</label><select id="cred-sexo" name="sexo" required><option value="">Seleccionar</option><option value="f">Femenino</option><option value="m">Masculino</option></select></div></div><div class="field-row"><div class="field"><label for="cred-nac">Fecha de nacimiento</label><input id="cred-nac" name="nacimiento" type="date" required></div><div class="field"><label for="cred-fecha">Fecha del control</label><input id="cred-fecha" name="fecha" type="date" value="${Yn()}" required></div></div><div class="field-row"><div class="field"><label for="cred-peso">Peso (kg)</label><input id="cred-peso" name="peso" type="number" min="0.1" step="0.001" required></div><div class="field"><label for="cred-talla">Longitud / talla (cm)</label><input id="cred-talla" name="talla" type="number" min="1" step="0.1" required></div><div class="field"><label for="cred-pc">Perímetro cefálico (cm)</label><input id="cred-pc" name="pc" type="number" min="1" step="0.1"></div></div><div class="field"><label for="cred-desarrollo">Hitos y desarrollo / evaluación</label><textarea id="cred-desarrollo" name="desarrollo" rows="3" placeholder="Registrar hallazgos y evaluación con instrumento oficial…"></textarea></div><div class="field"><label for="cred-orientacion">Consejería y acuerdos con cuidador</label><textarea id="cred-orientacion" name="orientacion" rows="2"></textarea></div><div class="field"><label for="cred-obs">Observaciones / signos de alarma / referencia</label><textarea id="cred-obs" name="observaciones" rows="3"></textarea></div><div class="clinical-result" data-cred-age>Ingresa nacimiento y fecha de control para calcular la edad exacta.</div><button class="btn btn--primary" type="submit">Guardar control CRED</button></form></section>
    <section class="stu-panel"><h2 class="h2-inline">Historial de controles</h2><div data-cred-list></div></section>
    <section class="stu-panel"><h2 class="h2-inline">Referencias oficiales</h2><p>La Norma Técnica de Salud para el Control del Crecimiento y Desarrollo de la Niña y el Niño Menores de 12 Años se aprobó mediante NTS N.° 238-MINSA/DGIESP-2025. Revisa el documento íntegro y sus anexos para protocolos, periodicidad, evaluación y derivación.</p><a href="https://www.gob.pe/institucion/minsa/noticias/1373070-minsa-aprueba-nueva-norma-tecnica-para-el-control-del-crecimiento-y-desarrollo-de-ninas-y-ninos-menores-de-12-anos" target="_blank" rel="noopener">Consultar información del MINSA →</a></section>
    ${Yt("Este módulo guarda medidas ingresadas y muestra una orientación general de periodicidad; no calcula percentiles, puntuaciones Z, diagnósticos nutricionales ni hitos estandarizados. La valoración debe realizarse con las curvas e instrumentos oficiales según edad y sexo, así como con la NTS vigente.")}`;const t=()=>{const i=hu(n.querySelector("#cred-nac").value,n.querySelector("#cred-fecha").value),a=n.querySelector("[data-cred-age]");if(!i){a.textContent="Verifica fecha de nacimiento y control.";return}const s=`${i.years} años, ${i.months} meses y ${i.days} días`;a.textContent=`Edad al control: ${s}. Cronograma: ${er()}.`,a.dataset.age=s,a.dataset.frequency=er()};["#cred-nac","#cred-fecha"].forEach(i=>n.querySelector(i).addEventListener("change",t)),n.querySelector("[data-cred-form]").addEventListener("submit",i=>{i.preventDefault(),t();const a=new FormData(i.currentTarget),s=hu(a.get("nacimiento"),a.get("fecha"));if(!s||s.years>=12){re("El módulo registra controles hasta antes de cumplir 12 años; revisa el rango CRED.","warn");return}const r=`${s.years} años, ${s.months} meses y ${s.days} días`;Ur({tipo:"cred-control",titulo:`CRED · ${String(a.get("identificador"))}`,fecha:String(a.get("fecha")),datos:{identificador:String(a.get("identificador")),sexo:String(a.get("sexo")),nacimiento:String(a.get("nacimiento")),edad:r,peso:Number(a.get("peso")),talla:Number(a.get("talla")),pc:a.get("pc")?Number(a.get("pc")):null,desarrollo:String(a.get("desarrollo")||""),orientacion:String(a.get("orientacion")||""),observaciones:String(a.get("observaciones")||""),frecuencia:er()}}),i.currentTarget.reset(),n.querySelector("#cred-fecha").value=Yn(),t(),re("Control CRED guardado.","ok"),e()}),t(),e()}const vM=Object.freeze(Object.defineProperty({__proto__:null,render:gM},Symbol.toStringTag,{value:"Module"}));function _M(n){const e=en();n.innerHTML=`${jt("Atención clínica","Kardex de enfermería","Registros organizados por paciente y horario. Selecciona un paciente para ver o crear su Kardex.")}
    <div class="field-row">
      <div class="field"><label for="kardex-paciente">Paciente (HC o nombre)</label>
        <select id="kardex-paciente"><option value="">— Selecciona —</option>${e.map(a=>`<option value="${L(a.id)}">${L([a.nombres,a.apellidoPaterno,a.apellidoMaterno].filter(Boolean).join(" "))} · HC ${L(a.hc)}</option>`).join("")}</select></div>
      <div class="field"><button class="btn btn--primary" type="button" id="kardex-nuevo">+ Nuevo registro</button></div>
    </div>
    <div id="kardex-list"></div>
    ${Yt("El Kardex es un registro de apoyo. Las prescripciones y validaciones clínicas deben realizarse conforme a la normativa institucional.")}`;const t=n.querySelector("#kardex-list"),i=()=>{const a=n.querySelector("#kardex-paciente").value,s=Wt().filter(r=>{var o;return r.tipo==="kardex"&&(!a||((o=r.datos)==null?void 0:o.patientId)===a)});if(!s.length){t.innerHTML='<div class="lib-empty"><p>No hay registros de Kardex para este paciente.</p></div>';return}t.innerHTML=`<div class="clinical-record-list">${s.map(r=>`
      <article class="clinical-record">
        <div><strong>${L(r.titulo)}</strong><small>${L(r.fecha||"")}</small></div>
        <p>${L(Object.entries(r.datos||{}).filter(([o])=>o!=="patientId").map(([o,l])=>`${o}: ${l}`).join(" · ").slice(0,400))}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(r.id)}">Eliminar</button>
      </article>`).join("")}</div>`,t.querySelectorAll("[data-del]").forEach(r=>r.addEventListener("click",()=>{$i(r.dataset.del),re("Registro eliminado.","info"),i()}))};n.querySelector("#kardex-paciente").addEventListener("change",i),n.querySelector("#kardex-nuevo").addEventListener("click",async()=>{const a=n.querySelector("#kardex-paciente").value;if(!a){re("Selecciona un paciente primero.","error");return}const s=en().find(l=>l.id===a),r=prompt("Título del registro (ej. Kardex ingreso):");if(!r)return;const o={patientId:a,servicio:prompt("Servicio:",(s==null?void 0:s.servicio)||"")||"",medicamento:prompt("Medicamento:","")||"",dosis:prompt("Dosis prescrita:","")||"",via:prompt("Vía:","")||"",frecuencia:prompt("Frecuencia:","")||"",horario:prompt("Horario:","")||"",intervenciones:prompt("Intervenciones:","")||"",alergias:(s==null?void 0:s.alergias)||"",dieta:prompt("Dieta:","")||"",observaciones:prompt("Observaciones:","")||""};Ua({tipo:"kardex",titulo:`${r} · ${[s==null?void 0:s.nombres,s==null?void 0:s.apellidoPaterno].filter(Boolean).join(" ")}`,fecha:new Date().toISOString().slice(0,10),datos:o}),re("Kardex guardado.","ok"),i()}),i()}const bM=Object.freeze(Object.defineProperty({__proto__:null,render:_M},Symbol.toStringTag,{value:"Module"}));function yM(n){const e=en();n.innerHTML=`${jt("Salud infantil / atención","Vacunación por paciente","Historial y próximas dosis. Los registros se guardan por cuenta.")}
    <div class="field-row">
      <div class="field"><label for="vac-paciente">Paciente</label><select id="vac-paciente"><option value="">— Selecciona —</option>${e.map(a=>`<option value="${L(a.id)}">${L([a.nombres,a.apellidoPaterno].filter(Boolean).join(" "))} · HC ${L(a.hc)}</option>`).join("")}</select></div>
      <div class="field"><button class="btn btn--primary" type="button" id="vac-nuevo">+ Registrar vacuna</button></div>
    </div>
    <div id="vac-list"></div>
    <div class="notice notice--copy"><strong>Fuentes oficiales:</strong> consulta los esquemas del MINSA en <a href="https://minsadigital.minsa.gob.pe/login#/auth" target="_blank" rel="noopener">MINSA Digital</a> y <a href="https://sihce.minsa.gob.pe/login/accounts/login/" target="_blank" rel="noopener">SIHCE</a>. No existe integración automática sin API/autorización oficial.</div>
    ${Yt()}`;const t=n.querySelector("#vac-list"),i=()=>{const a=n.querySelector("#vac-paciente").value,s=Wt().filter(r=>{var o;return r.tipo==="vacunacion"&&(!a||((o=r.datos)==null?void 0:o.patientId)===a)});if(!s.length){t.innerHTML='<div class="lib-empty"><p>No hay vacunas registradas.</p></div>';return}t.innerHTML=`<div class="clinical-record-list">${s.map(r=>`
      <article class="clinical-record">
        <div><strong>${L(r.titulo)}</strong><small>${L(r.fecha||"")}</small></div>
        <p>${L(Object.entries(r.datos||{}).filter(([o])=>o!=="patientId").map(([o,l])=>`${o}: ${l}`).join(" · ").slice(0,400))}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(r.id)}">Eliminar</button>
      </article>`).join("")}</div>`,t.querySelectorAll("[data-del]").forEach(r=>r.addEventListener("click",()=>{$i(r.dataset.del),re("Eliminado.","info"),i()}))};n.querySelector("#vac-paciente").addEventListener("change",i),n.querySelector("#vac-nuevo").addEventListener("click",()=>{const a=n.querySelector("#vac-paciente").value;if(!a){re("Selecciona un paciente.","error");return}const s=en().find(u=>u.id===a),r=prompt("Vacuna aplicada:");if(!r)return;const o=prompt("Fecha de aplicación (AAAA-MM-DD):",new Date().toISOString().slice(0,10))||new Date().toISOString().slice(0,10),l=prompt("Lote:","")||"",c=prompt("Establecimiento:","")||"",d=prompt("Observaciones:","")||"",h=prompt("Próxima dosis (AAAA-MM-DD):","")||"";Ua({tipo:"vacunacion",titulo:`${r} · ${[s==null?void 0:s.nombres,s==null?void 0:s.apellidoPaterno].filter(Boolean).join(" ")}`,fecha:o,datos:{patientId:a,vacuna:r,fechaAplicacion:o,lote:l,establecimiento:c,observaciones:d,proximaDosis:h}}),re("Vacuna registrada.","ok"),i()}),i()}const xM=Object.freeze(Object.defineProperty({__proto__:null,render:yM},Symbol.toStringTag,{value:"Module"}));function SM(n){n.innerHTML=`${jt("Organización","Recordatorios y notificaciones","Alertas vinculadas a pacientes, medicamentos y agenda.")}
    <div class="field-row">
      <div class="field"><label for="rec-titulo">Título</label><input id="rec-titulo" type="text" placeholder="Ej. Administrar medicamento X"></div>
      <div class="field"><label for="rec-fecha">Fecha</label><input id="rec-fecha" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
      <div class="field"><label for="rec-hora">Hora</label><input id="rec-hora" type="time" value="08:00"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="rec-prioridad">Prioridad</label><select id="rec-prioridad"><option value="normal">Normal</option><option value="alta">Alta</option><option value="critica">Crítica</option></select></div>
      <div class="field"><label for="rec-paciente">Paciente (opcional)</label><select id="rec-paciente"><option value="">—</option>${en().map(i=>`<option value="${L(i.id)}">${L([i.nombres,i.apellidoPaterno].filter(Boolean).join(" "))}</option>`).join("")}</select></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="rec-add">+ Agregar</button></div>
    </div>
    <div class="field"><label for="rec-detalle">Detalle</label><textarea id="rec-detalle" rows="2" placeholder="Detalle del recordatorio"></textarea></div>
    <div id="rec-list"></div>
    ${Yt("Las notificaciones del navegador requieren permiso. No sustituyen protocolos institucionales.")}`;const e=n.querySelector("#rec-list"),t=()=>{const i=Wt().filter(a=>a.tipo==="recordatorio");if(!i.length){e.innerHTML='<div class="lib-empty"><p>No hay recordatorios.</p></div>';return}e.innerHTML=`<div class="clinical-record-list">${i.map(a=>{var s,r,o;return`
      <article class="clinical-record">
        <div><strong>${L(a.titulo)}</strong><small>${L(a.fecha||"")} ${L(((s=a.datos)==null?void 0:s.hora)||"")} · ${L(((r=a.datos)==null?void 0:r.prioridad)||"normal")}</small></div>
        <p>${L(((o=a.datos)==null?void 0:o.detalle)||"")}</p>
        <div class="lib-form__actions">
          <button class="btn btn--ghost btn--sm" type="button" data-done="${L(a.id)}">Completado</button>
          <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(a.id)}">Eliminar</button>
        </div>
      </article>`}).join("")}</div>`,e.querySelectorAll("[data-del]").forEach(a=>a.addEventListener("click",()=>{$i(a.dataset.del),re("Eliminado.","info"),t()})),e.querySelectorAll("[data-done]").forEach(a=>a.addEventListener("click",()=>{re("Marcado como completado.","ok")}))};n.querySelector("#rec-add").addEventListener("click",()=>{const i=n.querySelector("#rec-titulo").value.trim();if(!i){re("El título es obligatorio.","error");return}const a=n.querySelector("#rec-fecha").value,s=n.querySelector("#rec-hora").value,r=n.querySelector("#rec-prioridad").value,o=n.querySelector("#rec-paciente").value,l=n.querySelector("#rec-detalle").value.trim();Ua({tipo:"recordatorio",titulo:i,fecha:a,datos:{hora:s,prioridad:r,paciente:o,detalle:l,completado:!1}}),re("Recordatorio guardado.","ok"),n.querySelector("#rec-titulo").value="",n.querySelector("#rec-detalle").value="",t(),"Notification"in window&&Notification.permission==="granted"?new Notification(i,{body:l||"Recordatorio NurseCore"}):"Notification"in window&&Notification.permission!=="denied"&&Notification.requestPermission()}),t()}const MM=Object.freeze(Object.defineProperty({__proto__:null,render:SM},Symbol.toStringTag,{value:"Module"}));function EM(n){n.innerHTML=`${jt("Inteligencia artificial","NurseCore AI","Asistente clínico de apoyo. No sustituye al profesional ni genera prescripciones autónomas.")}
    <div class="notice notice--copy"><strong>Privacidad:</strong> no envíes datos identificables de pacientes. El servicio requiere configuración de API en el servidor.</div>
    <div class="clinical-form">
      <div class="field"><label for="ai-prompt">Consulta</label><textarea id="ai-prompt" rows="4" placeholder="Ej. Diferencias entre diagnósticos NANDA para dolor agudo y crónico..."></textarea></div>
      <div class="field-row">
        <div class="field"><label for="ai-mode">Modo</label><select id="ai-mode"><option value="asistente">Asistente clínico</option><option value="pae">Apoyo PAE</option><option value="caso">Caso simulado</option></select></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="ai-send">Consultar</button></div>
      </div>
    </div>
    <div class="stu-panel"><h2 class="h2-inline">Respuesta</h2><div id="ai-response" class="muted">Sin consultas aún.</div></div>
    ${Yt("La IA puede cometer errores. Verifica con fuentes oficiales y tu criterio profesional.")}`,n.querySelector("#ai-send").addEventListener("click",async()=>{const e=n.querySelector("#ai-prompt").value.trim();if(!e){re("Escribe una consulta.","error");return}const t=n.querySelector("#ai-mode").value,i=n.querySelector("#ai-response");i.textContent="Consultando...";try{const a=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:e,mode:t})}),s=await a.json().catch(()=>({}));if(!a.ok){i.innerHTML=`<p class="muted">${L(s.error||"El servicio de IA necesita configuración (OPENAI_API_KEY) en el servidor.")}</p>`;return}i.innerHTML=`<p>${L(s.answer||"Sin respuesta.")}</p>${s.source?`<p class="stu-hint">Fuente: ${L(s.source)}</p>`:""}`}catch{i.innerHTML='<p class="muted">No se pudo conectar con el servidor. Modo offline: servicio de IA no disponible.</p>'}})}const AM=Object.freeze(Object.defineProperty({__proto__:null,render:EM},Symbol.toStringTag,{value:"Module"}));function TM(n){n.innerHTML=`${jt("Medicamentos","Inventario de medicamentos","Control de existencias, lotes y vencimientos.")}
    <div class="field-row">
      <div class="field"><label for="inv-nombre">Medicamento</label><input id="inv-nombre" type="text" placeholder="Nombre"></div>
      <div class="field"><label for="inv-cant">Cantidad</label><input id="inv-cant" type="number" min="0" value="0"></div>
      <div class="field"><label for="inv-lote">Lote</label><input id="inv-lote" type="text"></div>
      <div class="field"><label for="inv-venc">Vencimiento</label><input id="inv-venc" type="date"></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="inv-add">+ Registrar</button></div>
    </div>
    <div id="inv-list"></div>
    ${Yt("Inventario de apoyo; no sustituye el control institucional.")}`;const e=n.querySelector("#inv-list"),t=()=>{const i=Wt().filter(a=>a.tipo==="inventario");if(!i.length){e.innerHTML='<div class="lib-empty"><p>No hay medicamentos en inventario.</p></div>';return}e.innerHTML=`<div class="clinical-record-list">${i.map(a=>{var s,r,o;return`
      <article class="clinical-record">
        <div><strong>${L(a.titulo)}</strong><small>Vence: ${L(((s=a.datos)==null?void 0:s.vencimiento)||"—")}</small></div>
        <p>Cantidad: ${L(((r=a.datos)==null?void 0:r.cantidad)??"—")} · Lote: ${L(((o=a.datos)==null?void 0:o.lote)||"—")}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${L(a.id)}">Eliminar</button>
      </article>`}).join("")}</div>`,e.querySelectorAll("[data-del]").forEach(a=>a.addEventListener("click",()=>{$i(a.dataset.del),re("Eliminado.","info"),t()}))};n.querySelector("#inv-add").addEventListener("click",()=>{const i=n.querySelector("#inv-nombre").value.trim();if(!i){re("Nombre obligatorio.","error");return}const a=Number(n.querySelector("#inv-cant").value||0),s=n.querySelector("#inv-lote").value.trim(),r=n.querySelector("#inv-venc").value;Ua({tipo:"inventario",titulo:i,fecha:new Date().toISOString().slice(0,10),datos:{nombre:i,cantidad:a,lote:s,vencimiento:r}}),re("Registrado.","ok"),n.querySelector("#inv-nombre").value="",t()}),t()}const wM=Object.freeze(Object.defineProperty({__proto__:null,render:TM},Symbol.toStringTag,{value:"Module"})),sf=new Set(["/inicio","/biblioteca","/biblioteca/ver","/anatomia","/calculadora","/calculadoras-clinicas","/casos","/simulador-casos","/estudio","/estado-animo","/perfil","/cuenta","/configuracion","/sobre-nosotros","/nursecore-ai"]),rf=new Set(["/inicio","/biblioteca","/biblioteca/ver","/guias","/pae","/signos-etapas","/signos-vitales","/documentacion","/farmacologia","/terminologia","/calculadoras-clinicas","/actualizacion","/cred","/cuenta","/configuracion","/preferencias","/sobre-nosotros","/kardex","/vacunacion","/recordatorios","/nursecore-ai","/inventario"]);function CM(n){return n&&n.rol==="estudiante"?sf:rf}const Ul={"/inicio":"Panel","/biblioteca":"Biblioteca","/anatomia":"Anatomía","/calculadora":"Calculadoras","/calculadoras":"Calculadoras","/casos":"Casos clínicos","/simulador-casos":"Simulador de casos clínicos","/estudio":"Prácticas y estudio","/estado-animo":"State of mind","/perfil":"Mi perfil","/cuenta":"Mi cuenta","/configuracion":"Configuración","/signos-vitales":"Signos vitales","/guias":"Guías de procedimientos","/pae":"Proceso de Atención de Enfermería","/signos-etapas":"Signos vitales por etapa","/documentacion":"Documentación de enfermería","/farmacologia":"Farmacología","/terminologia":"Terminología médica","/calculadoras-clinicas":"Calculadoras clínicas","/actualizacion":"Actualización científica","/cred":"Control CRED","/kardex":"Kardex de enfermería","/vacunacion":"Vacunación","/recordatorios":"Recordatorios","/nursecore-ai":"NurseCore AI","/inventario":"Inventario de medicamentos","/preferencias":"Personalización","/sobre-nosotros":"Sobre nosotros"};let ha=null,Fi=!1;function RM(){const e=((window.location.hash||"").replace(/^#/,"")||"/inicio").split("/").filter(Boolean);if(!e.length)return{path:"/inicio",params:{}};const t=`/${e[0]}`;return t==="/biblioteca"&&e[1]==="ver"?{path:"/biblioteca/ver",params:{id:e[2]||""}}:t==="/estudio"?{path:"/estudio",params:{tab:e[1]||"practicas"}}:t==="/practicas"?{path:"/estudio",params:{tab:"practicas"}}:t==="/flashcards"?{path:"/estudio",params:{tab:"flashcards"}}:{path:t,params:{}}}function PM(n,e){if(e&&e.rol==="estudiante"){const i={"/inicio":$m,"/biblioteca":Wc,"/biblioteca/ver":Wc,"/anatomia":gS,"/calculadora":Co,"/calculadoras":Co,"/calculadoras-clinicas":Co,"/casos":wS,"/simulador-casos":RS,"/estudio":XS,"/estado-animo":NS,"/perfil":jS,"/configuracion":Vr,"/cuenta":$c};if(i[n.path])return i[n.path]}return{"/inicio":Kp,"/biblioteca":zc,"/biblioteca/ver":zc,"/signos-vitales":wm,"/guias":KS,"/pae":QS,"/signos-etapas":nM,"/documentacion":sM,"/farmacologia":lM,"/terminologia":hM,"/calculadoras-clinicas":xS,"/actualizacion":mM,"/cred":vM,"/kardex":bM,"/inventario":wM,"/vacunacion":xM,"/recordatorios":MM,"/nursecore-ai":AM,"/cuenta":$c,"/configuracion":Vr,"/preferencias":Vr,"/sobre-nosotros":Dm,"/login":jp}[n.path]||null}function LM(){Fi=!1}function ps(n){window.location.hash===`#${n}`?Er():window.location.hash=n}function Er(){gi();const{path:n,params:e}=RM(),t=Ct(),i=CM(t),a=PM({path:n},t);if((sf.has(n)||rf.has(n))&&!t){window.location.hash="/login";return}if(n==="/login"&&t){window.location.hash="/inicio";return}if(t&&!i.has(n)){window.location.hash="/inicio";return}if(!a){window.location.hash=t?"/inicio":"/login";return}if(ha){try{ha()}catch(l){console.error(l)}ha=null}const s=document.getElementById("app");if(n==="/sobre-nosotros"&&t){s.className="app app--fullscreen",s.innerHTML="";const l=document.createElement("div");l.id="fs-view",s.appendChild(l),Fi=!1,ha=a.render(l),l.classList.add("route-in")}else if((n==="/login"||n==="/sobre-nosotros")&&!t){s.className="app",s.innerHTML="";const l=document.createElement("div");l.id="fs-view",s.appendChild(l),Fi=!1,ha=a.render(l),l.classList.add("route-in")}else{s.className="app",Fi?UM(t):(NM(t),FM());const l=document.getElementById("view");Fi=!0,ha=a.render(l,e),Bp(l),Fp(l),l.classList.remove("route-in"),l.offsetWidth,l.classList.add("route-in"),window.scrollTo(0,0)}const r=n==="/biblioteca/ver"?"/biblioteca":n;document.querySelectorAll(".app-nav__link").forEach(l=>{l.classList.toggle("active",(l.getAttribute("data-route")||"")===r)});const o=document.getElementById("topbar-title");o&&Ul[r]&&(o.textContent=Ul[r])}function ct(n){const e={inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',biblioteca:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',signos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',nosotros:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7.5 18a4.6 4.6 0 0 1 9 0"/></svg>',anatomia:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V20"/><path d="M12 9c-2.5 0-4.5.8-6 2.4"/><path d="M12 9c2.5 0 4.5.8 6 2.4"/><path d="M12 15c-3 0-5.5.8-7 2.4"/><path d="M12 15c3 0 5.5.8 7 2.4"/></svg>',calculadora:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>',casos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3.5 3.5-2.3-2.3Z"/><path d="m9.5 14.5 4-4"/></svg>',flashcards:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M9 3v18"/></svg>',estado:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="15.5" cy="10" r="1"/><path d="M8.5 15a4.2 4.2 0 0 0 7 0"/></svg>',perfil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',practicas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.6 2.6"/><path d="M9.5 2.5h5M12 2.5v3.5M18.6 5.9 20.4 4.1"/></svg>',config:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a1.5 1.5 0 0 1 3 .1 9 9 0 0 1 4 2.3A1.5 1.5 0 0 1 19.6 8 9 9 0 0 1 21 12a9 9 0 0 1-1.4 4A1.5 1.5 0 0 1 19 19.6a9 9 0 0 1-4 2.3 1.5 1.5 0 0 1-3-3V3Z" opacity="0"/><circle cx="12" cy="12" r="3"/><path d="M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M2 12h2M20 12h2M4.9 19.1 3.5 20.5M20.5 3.5l-1.4 1.4"/></svg>'};return e[n]||e.inicio}function DM(n){return n&&n.rol==="estudiante"?[{section:"Aprendizaje"},{route:"/inicio",label:"Panel",icon:ct("inicio")},{route:"/estudio",label:"Centro de Estudio",icon:ct("practicas")},{route:"/casos",label:"Casos clínicos",icon:ct("casos")},{route:"/simulador-casos",label:"Simulador de casos",icon:ct("casos")},{route:"/calculadora",label:"Calculadoras",icon:ct("calculadora")},{section:"Exploración"},{route:"/anatomia",label:"Anatomía 3D",icon:ct("anatomia")},{route:"/biblioteca",label:"Biblioteca",icon:ct("biblioteca")},{section:"Bienestar"},{route:"/estado-animo",label:"State of mind",icon:ct("estado")},{section:"Inteligencia artificial"},{route:"/nursecore-ai",label:"NurseCore AI",icon:ct("casos")},{section:"Información"},{route:"/sobre-nosotros",label:"Sobre nosotros",icon:ct("nosotros")}]:[{section:"Atención clínica"},{route:"/inicio",label:"Panel",icon:ct("inicio")},{route:"/signos-vitales",label:"Pacientes y controles",icon:ct("signos"),em:"EN11"},{route:"/kardex",label:"Kardex de enfermería",icon:ct("practicas")},{route:"/pae",label:"PAE · NANDA/NOC/NIC",icon:ct("casos")},{route:"/documentacion",label:"Documentación clínica",icon:ct("biblioteca")},{section:"Medicamentos"},{route:"/farmacologia",label:"Vademécum",icon:ct("biblioteca")},{route:"/inventario",label:"Inventario",icon:ct("biblioteca")},{section:"Organización"},{route:"/recordatorios",label:"Recordatorios",icon:ct("practicas")},{route:"/actualizacion",label:"Actualización científica",icon:ct("biblioteca")},{section:"Salud infantil"},{route:"/cred",label:"Control CRED",icon:ct("casos")},{route:"/vacunacion",label:"Vacunación",icon:ct("signos")},{section:"Herramientas clínicas"},{route:"/calculadoras-clinicas",label:"Calculadoras",icon:ct("calculadora")},{route:"/signos-etapas",label:"Signos por etapa",icon:ct("signos")},{route:"/terminologia",label:"Terminología",icon:ct("anatomia")},{section:"Biblioteca"},{route:"/guias",label:"Guías clínicas",icon:ct("biblioteca")},{route:"/biblioteca",label:"Biblioteca completa",icon:ct("biblioteca"),em:"EN10"},{section:"Inteligencia artificial"},{route:"/nursecore-ai",label:"NurseCore AI",icon:ct("casos")},{section:"Información"},{route:"/sobre-nosotros",label:"Sobre nosotros",icon:ct("nosotros")}]}function IM(n){return n.map(e=>e.section?(e.section,`<div class="app-nav__section">${L(e.section)}</div>`):`
      <a href="#${e.route}" class="app-nav__link" data-route="${e.route}">
        ${e.icon}
        <span>${e.label}</span>
        ${e.em?`<em>${e.em}</em>`:""}
      </a>`).join("")}function NM(n){const e=document.getElementById("app"),t=DM(n);e.innerHTML=`
    <div class="app-shell">
      <aside class="app-sidebar">
        <a href="#/inicio" class="app-brand" aria-label="NurseCore inicio">
          <span class="app-brand__mark" aria-hidden="true">${Cr({animate:!1,showWordmark:!1})}</span>
          <span class="app-brand__name">NurseCore</span>
        </a>

        <nav class="app-nav">
          ${IM(t)}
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
          <span class="app-topbar__title" id="topbar-title">${Ul["/inicio"]}</span>
          <span class="network-state" id="network-state" aria-live="polite"></span>

          <div class="app-consult">
            <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos…" autocomplete="off" />
            <div class="app-consult__results" hidden></div>
          </div>

          <div class="app-user-menu" id="user-menu">
            <button type="button" class="app-user app-user--trigger" id="user-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-label="Abrir menú de cuenta">
              <span class="app-user__rol">${yu(n.rol)}</span>
              <span class="app-user__name">${L(n.nombre)}</span>
              <span class="app-user__avatar" aria-hidden="true">${(()=>{const a=dn(),s=a&&a.foto;return s?'<img src="'+L(s)+'" alt="" class="app-user__avatar-img" />':L((n.nombre||"?").trim().charAt(0).toUpperCase())})()}</span>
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
  `;const i=e.querySelector('[data-action="logout"]');i&&i.addEventListener("click",()=>{Xl(),Fi=!1,re("Sesión cerrada. ¡Hasta pronto!","info"),window.location.hash="/login"}),OM(e),Po(),window.__nursecoreNetworkBound||(window.addEventListener("online",Po),window.addEventListener("offline",Po),window.__nursecoreNetworkBound=!0)}function Po(){const n=document.getElementById("network-state");if(!n)return;const e=typeof navigator>"u"||navigator.onLine;n.textContent=e?"En línea":"Sin internet · modo local",n.classList.toggle("is-offline",!e)}function UM(n=Ct()){if(!n)return;const e=document.querySelector(".app-user__name"),t=document.querySelector(".app-user__avatar"),i=document.querySelector(".app-user__rol");if(e&&(e.textContent=n.nombre||""),i&&(i.textContent=yu(n.rol)),t){const a=dn();a&&a.foto?t.innerHTML='<img src="'+L(a.foto)+'" alt="" class="app-user__avatar-img" />':t.textContent=(n.nombre||"?").trim().charAt(0).toUpperCase()}}function FM(){const n=document.getElementById("user-menu-trigger"),e=document.getElementById("user-menu-dropdown"),t=document.getElementById("user-menu");if(!n||!e||!t)return;const i=()=>{e.hidden=!0,n.setAttribute("aria-expanded","false"),t.classList.remove("is-open")},a=()=>{e.hidden=!1,n.setAttribute("aria-expanded","true"),t.classList.add("is-open")};n.addEventListener("click",s=>{s.stopPropagation(),e.hidden?a():i()}),e.addEventListener("click",s=>{const r=s.target.closest("[data-user-menu]");if(!r)return;const o=r.getAttribute("data-user-menu");if(i(),o==="cuenta"){ps("/cuenta");return}if(o==="configuracion"){ps("/configuracion");return}o==="logout"&&(Xl(),Fi=!1,re("Sesión cerrada. ¡Hasta pronto!","info"),window.location.hash="/login")}),window.__ncUserMenuBound||(window.__ncUserMenuBound=!0,document.addEventListener("click",s=>{const r=document.getElementById("user-menu"),o=document.getElementById("user-menu-dropdown"),l=document.getElementById("user-menu-trigger");!r||!o||!l||r.contains(s.target)||(o.hidden=!0,l.setAttribute("aria-expanded","false"),r.classList.remove("is-open"))}),document.addEventListener("keydown",s=>{if(s.key!=="Escape")return;const r=document.getElementById("user-menu"),o=document.getElementById("user-menu-dropdown"),l=document.getElementById("user-menu-trigger");!o||o.hidden||(o.hidden=!0,l==null||l.setAttribute("aria-expanded","false"),r==null||r.classList.remove("is-open"),l==null||l.focus())}))}function OM(n){const e=n.querySelector("#quick-search"),t=n.querySelector(".app-consult__results");if(!e||!t)return;function i(){t.hidden=!0,t.innerHTML=""}function a(r){const o=zu(r,"all").slice(0,8),l=(r||"").trim();if(!l){i();return}t.innerHTML="",o.length&&o.forEach(d=>{const h=document.createElement("button");h.type="button",h.className="app-consult__item",h.innerHTML=`
          <span class="app-consult__badge app-consult__badge--${d.type}">${d.code||d.type}</span>
          <span class="app-consult__title">${L(d.title)}</span>
        `,h.addEventListener("click",()=>{zr(l),e.value="",i(),window.location.hash=`#/biblioteca/ver/${d.id}`}),t.appendChild(h)});const c=document.createElement("a");c.className="app-consult__google",c.href=`https://www.google.com/search?q=${encodeURIComponent(l)}`,c.addEventListener("click",()=>zr(l)),c.target="_blank",c.rel="noopener",c.innerHTML=`
      <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1.6 4.6c.8.5 1.5 1 2.1 1.6-.3.2-.5.4-.7.7-.8.8-1.8 1.9-2.2 2.9.6.5 1.4.7 2.2.5.4 1.1.7 2.3.8 3.6-.4.6-1 1-1.6 1.3-.2-.4-.4-.8-.5-1.3 0-.9.1-1.9.3-2.8-1.1 1.3-2.1 2.8-2.8 4.4-.6.1-1.2-.1-1.7-.4.3-.3.6-.6.8-.9.9-1.6 1.7-3.3 2.3-5-.6-.5-1.2-.9-1.9-.9-1.7-.1-3.5.3-5.1 1.2-.1-.3-.2-.6-.2-1 .7-.7 1.5-1.3 2.4-1.7 1.9-.9 4-1.2 6-.8Zm-6.9 8.2c.4 1.1.6 2.3.5 3.5-.2.4-.4.8-.7 1.2a6.6 6.6 0 0 1-1.9-4.7c0-.3 0-.7.1-1 .6.4 1.3.7 2 1Z"/></svg>
      <span>Buscar en Google: " ${L(l)} "</span>
    `,t.appendChild(c),t.hidden=!1}let s=null;e.addEventListener("input",()=>{clearTimeout(s),s=setTimeout(()=>a(e.value),120)}),e.addEventListener("focus",()=>{e.value.trim()&&a(e.value)}),document.addEventListener("click",r=>{!t.contains(r.target)&&r.target!==e&&i()}),e.addEventListener("keydown",r=>{r.key==="Escape"&&i(),r.key==="Enter"&&e.value.trim()&&zr(e.value.trim())})}function L(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function BM(){const n=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,e=document.createElement("div");e.className="nc-splash",e.setAttribute("aria-label","Cargando NurseCore"),e.innerHTML=`<div class="nc-splash__inner">${Cr({animate:!n,showWordmark:!0,size:"lg",showReplay:!1})}</div>`,document.body.appendChild(e),Yl(e);const t=n?350:2400;return new Promise(i=>{window.setTimeout(()=>{e.classList.add("is-hiding"),window.setTimeout(()=>{e.remove(),i()},460)},t)})}async function kM(){"serviceWorker"in navigator&&/^https?:$/.test(window.location.protocol)&&navigator.serviceWorker.register("/sw.js").catch(e=>{console.warn("NurseCore offline: no se pudo registrar el Service Worker.",e)});const n=BM();try{await np()}catch(e){console.warn("initStorage fallback:",e)}try{gi()}catch(e){console.error("applyPrefs error:",e)}try{await _p()||Af()}catch(e){console.error("arranque de datos:",e)}if(window.addEventListener("hashchange",Er),await n,!window.location.hash)try{const e=Ct();window.location.hash=e?"/inicio":"/login";return}catch{window.location.hash="/login";return}Er()}kM();window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{const n=document.documentElement.dataset;n.themePreference==="auto"&&(n.theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")});
