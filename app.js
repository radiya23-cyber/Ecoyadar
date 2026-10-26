
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, sendEmailVerification, reload
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, collection, addDoc, query, where, orderBy, getDocs,
  doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyAN9maGuZhCS7aaPSld2fnK3iIjys_VaN4",
  authDomain: "ecoradar-escolar.firebaseapp.com",
  projectId: "ecoradar-escolar",
  storageBucket: "ecoradar-escolar.firebasestorage.app",
  messagingSenderId: "66337740192",
  appId: "1:66337740192:web:ba5cff0fa23acce8c180c5"
};

const CONFIG_READY = !Object.values(firebaseConfig).some(v => !v || v.includes("PEGA_AQUI") || v.includes("TU_"));
const $ = (id) => document.getElementById(id);
const state = { user: null, lang: localStorage.getItem("ecoLang") || "es", deferredPrompt: null, points: 0, missions: {} };

const translations = {
  es: {
    skip:"Saltar al contenido",tagline:"Explora. Aprende. Protege.",install:"Instalar app",signOut:"Cerrar sesión",schoolProject:"PROYECTO ESCOLAR · CIENCIA CIUDADANA",heroTitle:"La naturaleza no tiene fronteras.",heroCopy:"Explora especies reales, registra lo que observas y convierte la curiosidad en acción ambiental.",heroPhotoCredit:"Fotografía de naturaleza ilustrativa",featureSpecies:"Biodiversidad",featureReports:"Observaciones",featureGlobal:"Visión global",welcome:"Bienvenido a EcoRadar",authIntro:"Crea una cuenta o inicia sesión para guardar tus observaciones.",email:"Correo electrónico",password:"Contraseña (mínimo 6 caracteres)",login:"Iniciar sesión",register:"Crear cuenta",privacyNote:"Usa una contraseña única. No publiques información personal ni la ubicación exacta de especies sensibles.",yourEcoSpace:"TU ESPACIO ECO",hello:"¡Hola!",welcomeBack:"Cada observación puede ayudar a aprender más sobre nuestro planeta.",ecoPoints:"EcoPuntos",tabExplore:"Explorar especies",tabReport:"Mis observaciones",tabMissions:"Misiones",realData:"DATOS DE UNA FUENTE REAL",exploreTitle:"Explora la biodiversidad",exploreCopy:"Busca especies registradas en iNaturalist. Los resultados dependen de los registros disponibles.",speciesSearchLabel:"Nombre común o científico",search:"Buscar",speciesSource:"Fuente: iNaturalist. EcoRadar no confirma identificaciones científicas; consulta las fuentes originales.",communityScience:"CIENCIA CIUDADANA",reportTitle:"Mis observaciones",reportCopy:"Registra algo que observaste. No es un canal de emergencias y los reportes no se consideran verificados automáticamente.",observationTitle:"¿Qué observaste?",category:"Categoría",catWildlife:"Vida silvestre",catPlant:"Planta / árbol",catLitter:"Basura / residuos",catWater:"Agua / contaminación",catHabitat:"Hábitat",catOther:"Otro",description:"Descripción",approxLocation:"Lugar aproximado (opcional)",photoOptional:"Fotografía (opcional)",photoHelp:"V1 guarda la observación sin subir la foto. Para adjuntar fotos necesitamos configurar un servicio de almacenamiento con reglas y cuotas propias.",reportConsent:"Confirmo que no incluyo información privada y que el reporte describe una observación real.",submitReport:"Guardar observación",yourReports:"Tus observaciones guardadas",refresh:"Actualizar",learnAct:"APRENDE Y ACTÚA",missionsTitle:"Misiones EcoRadar",missionsCopy:"Completa actividades educativas. Las misiones se guardan en tu cuenta.",missionOneTitle:"Explorador de especies",missionOneCopy:"Busca una especie en la sección Explorar y lee su ficha en la fuente original.",missionTwoTitle:"Observador responsable",missionTwoCopy:"Guarda una observación real con descripción y categoría.",missionThreeTitle:"Piensa globalmente",missionThreeCopy:"Investiga cómo afecta un problema ambiental a dos regiones del mundo y anota tus fuentes fuera de la app.",markComplete:"Marcar como completada",pointsNote:"Los EcoPuntos reconocen la finalización declarada de actividades educativas; no certifican una acción ambiental ni una observación científica.",footerText:"Proyecto educativo de ciencia ciudadana",loading:"Cargando…",configMissing:"Falta configurar Firebase. Abre README.md y sigue los pasos antes de crear una cuenta.",authRequired:"Inicia sesión para usar EcoRadar.",loginSuccess:"Sesión iniciada.",registerSuccess:"Cuenta creada. Revisa tu correo y verifica la cuenta antes de entrar.",invalidEmail:"Escribe un correo electrónico válido.",passwordShort:"La contraseña debe tener al menos 6 caracteres.",authError:"No se pudo completar la operación. Revisa el correo, la contraseña y la configuración de Firebase.",searching:"Buscando especies reales…",searchError:"No se pudieron cargar resultados. Revisa tu conexión e inténtalo de nuevo.",searchTooShort:"Escribe al menos 2 caracteres.",noResults:"No encontramos resultados para esa búsqueda. Prueba otro nombre.",noPhoto:"Fotografía no disponible",unknownSpecies:"Especie sin nombre común disponible",openSource:"Ver registro en iNaturalist",observations:"observaciones",photoBy:"Foto",saved:"Observación guardada.",saveError:"No se pudo guardar. Comprueba la conexión y las reglas de Firestore.",loadingReports:"Cargando tus observaciones…",noReports:"Todavía no has guardado observaciones.",reportTitleRequired:"Completa el título y la descripción.",photoNotUploaded:"La fotografía seleccionada no se subió. En esta versión solo se guarda el texto.",unverified:"No verificado",deleteNotAvailable:"La V1 no incluye eliminación desde la interfaz. Solicita al administrador que revise el registro.",missionDone:"Misión completada.",missionSaved:"Misión guardada.",missionError:"No se pudo guardar la misión.",alreadyDone:"Ya completaste esta misión.",points:"EcoPuntos",networkOffline:"Estás sin conexión. Las búsquedas y sincronización requieren internet.",noDate:"Fecha no disponible",categoryWildlife:"Vida silvestre",categoryPlant:"Planta / árbol",categoryLitter:"Basura / residuos",categoryWater:"Agua / contaminación",categoryHabitat:"Hábitat",categoryOther:"Otro",locationLabel:"Lugar aproximado",descriptionLabel:"Descripción",pointsAdded:"EcoPuntos añadidos",signedOut:"Sesión cerrada."
  },
  en: {
    skip:"Skip to content",tagline:"Explore. Learn. Protect.",install:"Install app",signOut:"Sign out",schoolProject:"SCHOOL PROJECT · CITIZEN SCIENCE",heroTitle:"Nature has no borders.",heroCopy:"Explore real species, record what you observe, and turn curiosity into environmental action.",heroPhotoCredit:"Illustrative nature photography",featureSpecies:"Biodiversity",featureReports:"Observations",featureGlobal:"Global outlook",welcome:"Welcome to EcoRadar",authIntro:"Create an account or sign in to save your observations.",email:"Email address",password:"Password (at least 6 characters)",login:"Sign in",register:"Create account",privacyNote:"Use a unique password. Do not publish personal information or exact locations of sensitive species.",yourEcoSpace:"YOUR ECO SPACE",hello:"Hello!",welcomeBack:"Every observation can help us learn more about our planet.",ecoPoints:"EcoPoints",tabExplore:"Explore species",tabReport:"My observations",tabMissions:"Missions",realData:"REAL DATA SOURCE",exploreTitle:"Explore biodiversity",exploreCopy:"Search species recorded on iNaturalist. Results depend on available records.",speciesSearchLabel:"Common or scientific name",search:"Search",speciesSource:"Source: iNaturalist. EcoRadar does not confirm scientific identifications; consult the original sources.",communityScience:"CITIZEN SCIENCE",reportTitle:"My observations",reportCopy:"Record something you observed. This is not an emergency channel and reports are not automatically verified.",observationTitle:"What did you observe?",category:"Category",catWildlife:"Wildlife",catPlant:"Plant / tree",catLitter:"Litter / waste",catWater:"Water / pollution",catHabitat:"Habitat",catOther:"Other",description:"Description",approxLocation:"Approximate location (optional)",photoOptional:"Photo (optional)",photoHelp:"V1 saves the observation without uploading the photo. Photo attachments require a separately configured storage service with its own rules and quotas.",reportConsent:"I confirm this contains no private information and describes a real observation.",submitReport:"Save observation",yourReports:"Your saved observations",refresh:"Refresh",learnAct:"LEARN AND ACT",missionsTitle:"EcoRadar missions",missionsCopy:"Complete learning activities. Missions are saved to your account.",missionOneTitle:"Species explorer",missionOneCopy:"Search for a species in Explore and read its record on the original source.",missionTwoTitle:"Responsible observer",missionTwoCopy:"Save a real observation with a description and category.",missionThreeTitle:"Think globally",missionThreeCopy:"Research how an environmental issue affects two world regions and note your sources outside the app.",markComplete:"Mark as completed",pointsNote:"EcoPoints recognize self-reported completion of learning activities; they do not certify an environmental action or scientific observation.",footerText:"Educational citizen-science project",loading:"Loading…",configMissing:"Firebase is not configured. Open README.md and follow the setup steps before creating an account.",authRequired:"Sign in to use EcoRadar.",loginSuccess:"Signed in.",registerSuccess:"Account created. Check your email and verify your account before signing in.",invalidEmail:"Enter a valid email address.",passwordShort:"Password must be at least 6 characters.",authError:"Could not complete the operation. Check your email, password, and Firebase setup.",searching:"Searching real species records…",searchError:"Could not load results. Check your connection and try again.",searchTooShort:"Enter at least 2 characters.",noResults:"No results found. Try another name.",noPhoto:"Photo unavailable",unknownSpecies:"Species common name unavailable",openSource:"View record on iNaturalist",observations:"observations",photoBy:"Photo",saved:"Observation saved.",saveError:"Could not save. Check your connection and Firestore rules.",loadingReports:"Loading your observations…",noReports:"You have not saved any observations yet.",reportTitleRequired:"Complete the title and description.",photoNotUploaded:"The selected photo was not uploaded. This version only saves text.",unverified:"Unverified",deleteNotAvailable:"V1 does not include deletion in the interface. Ask an administrator to review the record.",missionDone:"Mission completed.",missionSaved:"Mission saved.",missionError:"Could not save the mission.",alreadyDone:"You already completed this mission.",points:"EcoPoints",networkOffline:"You are offline. Search and sync require internet.",noDate:"Date unavailable",categoryWildlife:"Wildlife",categoryPlant:"Plant / tree",categoryLitter:"Litter / waste",categoryWater:"Water / pollution",categoryHabitat:"Habitat",categoryOther:"Other",locationLabel:"Approximate location",descriptionLabel:"Description",pointsAdded:"EcoPoints added",signedOut:"Signed out."
  }
};
const t = key => translations[state.lang][key] || translations.es[key] || key;
function setStatus(id, message, error=false){const el=$(id); if(!el)return;el.textContent=message;el.classList.toggle("error",error);}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function applyLanguage(){
  document.documentElement.lang=state.lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[state.lang][key])el.textContent=translations[state.lang][key];});
  $("lang-toggle").textContent=state.lang==="es"?"EN":"ES";
  $("species-query").placeholder=state.lang==="es"?"Ej. coquí, monarch butterfly...":"e.g. coquí, monarch butterfly...";
  $("report-title").placeholder=state.lang==="es"?"Ej. Residuos plásticos en la playa":"e.g. Plastic waste on the beach";
  $("report-description").placeholder=state.lang==="es"?"Describe lo que viste sin incluir datos personales.":"Describe what you saw without personal information.";
  if(state.user) loadReports();
}
$("lang-toggle").addEventListener("click",()=>{state.lang=state.lang==="es"?"en":"es";localStorage.setItem("ecoLang",state.lang);applyLanguage();});
function showApp(user){
  if(!user?.emailVerified){showAuth();return;}
  $("auth-view").classList.add("hidden");$("app-view").classList.remove("hidden");$("signout-btn").classList.remove("hidden");
  $("user-name").textContent=(user.displayName||user.email||"").split("@")[0];
  loadProfile();loadReports();renderMissionStatuses();
}
function showAuth(){ $("auth-view").classList.remove("hidden");$("app-view").classList.add("hidden");$("signout-btn").classList.add("hidden"); }
const verificationMessage = () => state.lang === "es"
  ? "Debes verificar tu correo antes de acceder. Revisa tu bandeja de entrada y correo no deseado. Después de verificarlo, vuelve a iniciar sesión."
  : "Verify your email before accessing EcoRadar. Check your inbox and spam folder, then sign in again.";

async function authAction(kind){
  if(!CONFIG_READY){setStatus("auth-message",t("configMissing"),true);return;}
  const email=$("auth-email").value.trim(),password=$("auth-password").value;
  if(!email||!email.includes("@")){setStatus("auth-message",t("invalidEmail"),true);return;}
  if(password.length<6){setStatus("auth-message",t("passwordShort"),true);return;}
  setStatus("auth-message",t("loading"));
  try{
    if(kind==="register"){
      const credential=await createUserWithEmailAndPassword(auth,email,password);
      try{
        await sendEmailVerification(credential.user);
        setStatus("auth-message",t("registerSuccess"));
      }catch(mailError){
        console.error("Verification email:",mailError);
        setStatus("auth-message",state.lang==="es"
          ? "La cuenta se creó, pero no se pudo enviar la verificación. Intenta iniciar sesión para reenviar el correo."
          : "Account created, but the verification email could not be sent. Sign in to try sending it again.",true);
      }
    }else{
      const credential=await signInWithEmailAndPassword(auth,email,password);
      await reload(credential.user);
      if(!credential.user.emailVerified){
        try{
          await sendEmailVerification(credential.user);
          setStatus("auth-message",verificationMessage());
        }catch(mailError){
          console.warn("Verification resend:",mailError);
          setStatus("auth-message",verificationMessage() + (state.lang==="es"
            ? " Si ya recibiste un enlace, úsalo; el reenvío puede estar limitado temporalmente."
            : " If you already received a link, use it; resending may be temporarily limited."));
        }
        showAuth();
        return;
      }
      state.user=credential.user;
      showApp(credential.user);
      setStatus("auth-message",t("loginSuccess"));
    }
  }catch(err){console.error(err);setStatus("auth-message",friendlyAuthError(err),true);}
}
function friendlyAuthError(err){
  const code=err?.code||"";
  if(code.includes("email-already-in-use"))return state.lang==="es"?"Ese correo ya tiene cuenta. Inicia sesión.":"That email already has an account. Sign in.";
  if(code.includes("invalid-credential")||code.includes("wrong-password")||code.includes("user-not-found"))return state.lang==="es"?"Correo o contraseña incorrectos.":"Incorrect email or password.";
  if(code.includes("operation-not-allowed"))return state.lang==="es"?"Activa Email/Password en Firebase Authentication.":"Enable Email/Password in Firebase Authentication.";
  if(code.includes("network-request-failed"))return t("networkOffline");
  return t("authError")+" ("+code+")";
}
$("login-btn").addEventListener("click",()=>authAction("login"));
$("register-btn").addEventListener("click",()=>authAction("register"));
$("signout-btn").addEventListener("click",async()=>{if(auth)await signOut(auth);});
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>switchTab(btn.dataset.tab)));
function switchTab(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll(".tab-panel").forEach(p=>p.classList.toggle("hidden",p.id!=="tab-"+tab));if(tab==="collection")loadCollection();if(tab==="map")setTimeout(loadEcoMap,150);}


// EcoScan: captura local; ninguna fotografía se transmite o almacena remotamente.
let scanStream=null, scanPhotoURL=null, scanSearch=null;
const scanVideo=$('scan-video'), scanPhoto=$('scan-photo');
function scanMessage(es,en){setStatus('scan-status',state.lang==='es'?es:en);}
function stopScan(){if(scanStream){scanStream.getTracks().forEach(track=>track.stop());scanStream=null;}scanVideo.srcObject=null;scanVideo.classList.add('hidden');$('scan-capture').classList.add('hidden');$('scan-stop').classList.add('hidden');}
$('scan-start').addEventListener('click',async()=>{
  stopScan();
  if(!navigator.mediaDevices?.getUserMedia){scanMessage('La cámara requiere HTTPS y un navegador compatible. Usa Subir fotografía.','Camera requires HTTPS and a compatible browser. Use Upload photo.');return;}
  try{scanStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});scanVideo.srcObject=scanStream;scanVideo.classList.remove('hidden');$('scan-capture').classList.remove('hidden');$('scan-stop').classList.remove('hidden');await scanVideo.play();scanMessage('Cámara activa. Enfoca el organismo y toma la foto.','Camera ready. Aim and capture.');}
  catch(err){console.warn('Camera:',err);stopScan();scanMessage('No se pudo abrir la cámara. Revisa el permiso o sube una fotografía.','Cannot open camera. Check permissions or upload a photo.');}
});
$('scan-stop').addEventListener('click',stopScan);
function setScanPhoto(url){if(scanPhotoURL)URL.revokeObjectURL(scanPhotoURL);scanPhotoURL=url;scanPhoto.src=url;scanPhoto.classList.remove('hidden');$('scan-retake').classList.remove('hidden');$('scan-delete').classList.remove('hidden');$('scan-reference-photo').src=url;}
function clearScanPhoto(){stopScan();if(scanPhotoURL)URL.revokeObjectURL(scanPhotoURL);scanPhotoURL=null;scanPhoto.removeAttribute('src');scanPhoto.classList.add('hidden');$('scan-reference-photo').removeAttribute('src');$('scan-compare-reference').classList.add('hidden');$('scan-retake').classList.add('hidden');$('scan-delete').classList.add('hidden');$('scan-file').value='';}
$('scan-delete').addEventListener('click',()=>{clearScanPhoto();scanMessage('Foto eliminada de esta sesión.','Photo removed from this session.');});
$('scan-retake').addEventListener('click',()=>{$('scan-start').click();});
$('scan-capture').addEventListener('click',()=>{if(!scanStream||!scanVideo.videoWidth)return;const canvas=$('scan-canvas');const scale=Math.min(1,1280/scanVideo.videoWidth);canvas.width=Math.round(scanVideo.videoWidth*scale);canvas.height=Math.round(scanVideo.videoHeight*scale);canvas.getContext('2d').drawImage(scanVideo,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(blob){setScanPhoto(URL.createObjectURL(blob));scanMessage('Foto capturada. Elige una categoría para comparar.','Photo captured. Choose a category to compare.');}},'image/jpeg',.85);stopScan();});
$('scan-file').addEventListener('change',event=>{const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){scanMessage('Selecciona una imagen válida.','Select a valid image.');return;}setScanPhoto(URL.createObjectURL(file));stopScan();scanMessage('Fotografía cargada solo en este dispositivo.','Photo loaded on this device only.');});
$('scan-compare').addEventListener('click',()=>{if(!scanPhotoURL){scanMessage('Primero toma o sube una fotografía.','Take or upload a photo first.');return;}$('scan-compare-reference').classList.remove('hidden');scanSearch={taxon:$('scan-category').value,region:$('scan-region').value,color:$('scan-color').value};$('species-query').value=scanSearch.taxon;switchTab('explore');$('scan-filter-note').classList.remove('hidden');$('species-search-form').requestSubmit();scanMessage('Compara visualmente tu foto con las fichas. No es una identificación automática.','Compare your photo with the records. This is not automatic identification.');});
window.addEventListener('pagehide',()=>{stopScan();if(scanPhotoURL)URL.revokeObjectURL(scanPhotoURL);});

async function searchSpecies(event){
  event.preventDefault();
  const term=$("species-query").value.trim();
  const activeScan=scanSearch && term===scanSearch.taxon ? scanSearch : null;
  if(!activeScan){scanSearch=null;$("scan-filter-note").classList.add("hidden");}
  if(term.length<2){setStatus("species-status",t("searchTooShort"),true);return;}
  setStatus("species-status",t("searching"));$("species-results").replaceChildren();
  try{
    const params=new URLSearchParams({per_page:"24",page:"1",order:"desc",order_by:"observations_count"});
    if(activeScan){
      // Resolver el taxón científico a su ID: no buscar solo una palabra en nombres comunes.
      const taxonResponse=await fetch("https://api.inaturalist.org/v1/taxa/autocomplete?"+new URLSearchParams({q:activeScan.taxon,per_page:"10"}));
      if(!taxonResponse.ok)throw new Error("Taxon lookup HTTP "+taxonResponse.status);
      const taxa=(await taxonResponse.json()).results||[];
      const match=taxa.find(x=>x.name?.toLowerCase()===activeScan.taxon.toLowerCase());
      if(!match){setStatus("species-status","No se encontró el grupo taxonómico seleccionado.",true);return;}
      params.set("taxon_id",String(match.id));
      if(activeScan.region==="pr"){
        // Rectángulo aproximado de Puerto Rico e islas cercanas, no coordenadas del usuario.
        Object.entries({swlat:"17.8",swlng:"-67.4",nelat:"18.6",nelng:"-65.1"}).forEach(([k,v])=>params.set(k,v));
      }
      $("scan-filter-note").textContent=(state.lang==="es"?"Grupo: ":"Group: ")+activeScan.taxon+(activeScan.region==="pr"?" · Puerto Rico":" · Global")+(activeScan.color?" · Color observado: "+activeScan.color:"")+". El color no se reconoce automáticamente; compara las fotos manualmente.";
    }else{params.set("q",term);}
    const url="https://api.inaturalist.org/v1/observations/species_counts?"+params;
    const response=await fetch(url,{headers:{"Accept":"application/json"}});
    if(!response.ok)throw new Error("iNaturalist HTTP "+response.status);
    const data=await response.json();
    const results=(data.results||[]).filter(r=>r.taxon && r.taxon.rank==="species");
    if(!results.length){setStatus("species-status",t("noResults"));return;}
    setStatus("species-status","");
    const details=await Promise.all(results.slice(0,18).map(async item=>{
      let photo="",photoAttribution="",urlTaxon=item.taxon.default_photo?.attribution||"";
      const taxon=item.taxon;
      if(taxon.default_photo?.medium_url||taxon.default_photo?.square_url)photo=taxon.default_photo.medium_url||taxon.default_photo.square_url;
      photoAttribution=urlTaxon;
      return {taxon,photo,photoAttribution,count:item.count||0};
    }));
    const grid=$("species-results");
    details.forEach(item=>{
      const tx=item.taxon,card=document.createElement("article");card.className="species-card";
      const img=document.createElement("img");img.loading="lazy";img.alt=tx.preferred_common_name||tx.name||t("unknownSpecies");img.src=item.photo||"";if(!item.photo)img.style.display="none";img.addEventListener("error",()=>img.style.display="none");
      const body=document.createElement("div");body.className="species-card-body";
      const h=document.createElement("h3");h.textContent=tx.preferred_common_name||t("unknownSpecies");
      const sci=document.createElement("p");sci.className="species-scientific";sci.textContent=tx.name||"";
      const meta=document.createElement("p");meta.className="species-meta";meta.textContent=`${item.count.toLocaleString()} ${t("observations")}`;
      const credit=document.createElement("p");credit.className="image-credit";credit.textContent=item.photoAttribution?`${t("photoBy")}: ${item.photoAttribution}`:t("noPhoto");
      const link=document.createElement("a");link.href=tx.id?`https://www.inaturalist.org/taxa/${encodeURIComponent(tx.id)}`:"https://www.inaturalist.org/";link.target="_blank";link.rel="noopener noreferrer";link.textContent=t("openSource");
      const saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="secondary-btn";saveBtn.textContent=state.lang==="es"?"Guardar en mi colección":"Save to collection";
      saveBtn.addEventListener("click",async()=>{if(!state.user?.emailVerified){showToast("Verifica tu correo para guardar.");return;}saveBtn.disabled=true;try{await addDoc(collection(db,"observations"),{uid:state.user.uid,title:(tx.preferred_common_name||tx.name).slice(0,100),category:"wildlife",description:("Identificación tentativa: "+tx.name+". Fuente: https://www.inaturalist.org/taxa/"+tx.id).slice(0,1200),approximateLocation:"",photoUploaded:false,verified:false,kind:"species",scientificName:tx.name||"",taxonId:String(tx.id),createdAt:serverTimestamp()});showToast("Especie guardada como identificación tentativa.");loadCollection();}catch(e){console.error(e);showToast("No se pudo guardar; revisa Firestore.");}finally{saveBtn.disabled=false;}});
      body.append(h,sci,meta,credit,link,saveBtn);card.append(img,body);grid.append(card);
    });
  }catch(err){console.error(err);setStatus("species-status",t("searchError"),true);}
}
$("species-search-form").addEventListener("submit",searchSpecies);

async function saveReport(event){
  event.preventDefault();
  if(!state.user?.emailVerified||!db){setStatus("report-message",t("authRequired"),true);return;}
  const title=$("report-title").value.trim(),description=$("report-description").value.trim();
  if(!title||!description){setStatus("report-message",t("reportTitleRequired"),true);return;}
  const submitButton=$("report-form").querySelector('button[type="submit"]');
  if(submitButton.disabled)return;
  submitButton.disabled=true;
  setStatus("report-message",state.lang==="es"?"Preparando observación…":"Preparing observation…");
  try{
    let coarseCoords=null;
    if($("report-use-location")?.checked){
      if(!navigator.geolocation){setStatus("report-message",state.lang==="es"?"GPS no disponible. Desmarca la casilla de ubicación e inténtalo nuevamente.":"GPS unavailable. Uncheck location and try again.",true);return;}
      try{
        const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:12000,maximumAge:60000}));
        // Solo se guarda una ubicación aproximada, nunca coordenadas exactas.
        coarseCoords={lat:Math.round(pos.coords.latitude*100)/100,lng:Math.round(pos.coords.longitude*100)/100};
      }catch(error){setStatus("report-message",state.lang==="es"?"No se pudo obtener la ubicación. Desmarca GPS para guardar sin ubicación.":"Could not get location. Uncheck GPS to save without it.",true);return;}
    }
    const record={
      uid:state.user.uid,title,category:$("report-category").value,description,
      approximateLocation:$("report-location").value.trim(),
      photoUploaded:false,verified:false,kind:"field",coarseCoords,createdAt:serverTimestamp()
    };
    try{
      await addDoc(collection(db,"observations"),record);
    }catch(err){
      console.error("Firestore write observation:",err);
      setStatus("report-message",state.lang==="es"
        ? "No se pudo guardar la observación en Firebase. Revisa conexión y permisos. ("+(err?.code||"error")+")"
        : "Could not save observation in Firebase. Check connection and permissions. ("+(err?.code||"error")+")",true);
      return;
    }
    const hadPhoto=!!$("report-photo").files?.length;
    $("report-form").reset();
    setStatus("report-message",state.lang==="es"
      ? "Observación guardada en Firebase."+(hadPhoto?" La foto no se subió; solo se guardaron los datos.":"")
      : "Observation saved in Firebase."+(hadPhoto?" The photo was not uploaded; only the data was saved.":""));
    // La lectura es independiente del guardado: un fallo de consulta NO significa que
    // el registro se haya perdido y NO debe inducir al usuario a duplicarlo.
    await loadReports();
    await refreshProfile();
  }finally{submitButton.disabled=false;}
}
$("report-form").addEventListener("submit",saveReport);
$("refresh-reports").addEventListener("click",loadReports);
const categoryKey={wildlife:"categoryWildlife",plant:"categoryPlant",litter:"categoryLitter",water:"categoryWater",habitat:"categoryHabitat",other:"categoryOther"};
async function loadReports(){
  if(!state.user?.emailVerified||!db)return;
  const list=$("reports-list");list.textContent=state.lang==="es"?"Cargando observaciones…":"Loading observations…";
  try{
    // Usar la misma consulta simple que ya funciona en Mi colección.
    // Sin orderBy: no requiere crear un índice compuesto de Firestore.
    const rows=(await ownObservations()).filter(r=>r.kind!=="species");
    list.replaceChildren();
    if(!rows.length){list.textContent=t("noReports");return;}
    rows.forEach(r=>{
      const article=document.createElement("article");article.className="report-card";
      const h=document.createElement("h3");h.textContent=r.title||"";
      const badge=document.createElement("span");badge.className="unverified";badge.textContent=t("unverified");
      const desc=document.createElement("p");desc.textContent=r.description||"";
      const meta=document.createElement("div");meta.className="report-meta";
      const cat=document.createElement("span");cat.textContent=t(categoryKey[r.category]||"categoryOther");
      const loc=document.createElement("span");loc.textContent=r.approximateLocation?`${t("locationLabel")}: ${r.approximateLocation}`:"";
      const date=document.createElement("span");let dateText=t("noDate");
      if(r.createdAt?.toDate)dateText=r.createdAt.toDate().toLocaleDateString(state.lang==="es"?"es-PR":"en-US");
      date.textContent=dateText;meta.append(cat,loc,date);article.append(h,badge,desc,meta);list.append(article);
    });
  }catch(err){
    console.error("Firestore read observations:",err);
    list.textContent=state.lang==="es"
      ? "No se pudo mostrar la lista ("+(err?.code||"error")+"). Si acabas de guardar, no repitas la observación: verifica primero en Firebase."
      : "Could not display the list ("+(err?.code||"error")+"). If you just saved, check Firebase before trying again.";
  }
}
async function ownObservations(){if(!state.user?.emailVerified||!db)return [];const snap=await getDocs(query(collection(db,"observations"),where("uid","==",state.user.uid)));return snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));}
async function loadCollection(){const el=$("collection-list");if(!el)return;el.textContent="Cargando…";try{const rows=(await ownObservations()).filter(r=>r.kind==="species");el.replaceChildren();if(!rows.length){el.textContent="Todavía no has guardado especies. Busca una en EcoScan y pulsa Guardar en mi colección.";return;}rows.forEach(r=>{const card=document.createElement("article");card.className="report-card";const title=document.createElement("h3");title.textContent=r.title||"Especie";const p=document.createElement("p");p.textContent="Identificación tentativa · "+(r.scientificName||"");const a=document.createElement("a");a.href="https://www.inaturalist.org/taxa/"+encodeURIComponent(r.taxonId||"");a.target="_blank";a.rel="noopener noreferrer";a.textContent="Ver fuente científica";card.append(title,p,a);el.append(card);});}catch(e){console.error(e);el.textContent="Error cargando colección. Revisa conexión y permisos.";}}
let ecoMap=null,ecoMarkers=null;
async function loadEcoMap(){
  const status=$("map-status");
  const mapElement=$("eco-map");
  if(!status||!mapElement||!state.user?.emailVerified||!db)return;
  status.textContent=state.lang==="es"?"Consultando tus observaciones…":"Loading your observations…";
  try{
    const rows=(await ownObservations()).filter(r=>r.kind!=="species"&&r.coarseCoords&&Number.isFinite(r.coarseCoords.lat)&&Number.isFinite(r.coarseCoords.lng));
    // No mostramos un mapa de mosaicos parcialmente vacíos cuando no hay registros.
    if(!rows.length){
      if(ecoMarkers)ecoMarkers.clearLayers();
      mapElement.classList.add("hidden");
      status.textContent=state.lang==="es"
        ?"Aún no hay observaciones con ubicación autorizada. Registra una observación real en Mis observaciones, marca la casilla de ubicación y permite el GPS."
        :"No observations with permitted location yet. Save a real observation, enable location, and allow GPS.";
      return;
    }
    if(!window.L){
      mapElement.classList.add("hidden");
      status.textContent=state.lang==="es"?"No se pudo cargar el mapa. Comprueba la conexión a Internet.":"Could not load the map. Check your connection.";
      return;
    }
    mapElement.classList.remove("hidden");
    if(!ecoMap){
      ecoMap=L.map("eco-map").setView([18.22,-66.45],9);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
        attribution:'&copy; OpenStreetMap contributors',maxZoom:18
      }).addTo(ecoMap);
      ecoMarkers=L.layerGroup().addTo(ecoMap);
    }
    ecoMarkers.clearLayers();
    const bounds=[];
    rows.forEach(r=>{
      const coords=[r.coarseCoords.lat,r.coarseCoords.lng];
      bounds.push(coords);
      const marker=L.circleMarker(coords,{radius:9,color:"#137358",fillOpacity:.55});
      const popup=document.createElement("div");
      const strong=document.createElement("strong");strong.textContent=r.title||"Observación";
      const desc=document.createElement("p");desc.textContent=state.lang==="es"?"Ubicación aproximada · Sin verificar":"Approximate location · Unverified";
      popup.append(strong,desc);
      marker.bindPopup(popup);
      marker.addTo(ecoMarkers);
    });
    setTimeout(()=>{
      ecoMap.invalidateSize(true);
      if(bounds.length===1)ecoMap.setView(bounds[0],10);
      else ecoMap.fitBounds(bounds,{padding:[24,24],maxZoom:11});
    },200);
    status.textContent=state.lang==="es"
      ?rows.length+" observación(es) con ubicación aproximada. Los puntos no indican posiciones exactas."
      :rows.length+" observation(s) with approximate location. Points are not exact.";
  }catch(err){
    console.error("EcoMapa records:",err);
    mapElement.classList.add("hidden");
    status.textContent=(state.lang==="es"?"No se pudieron consultar tus observaciones para EcoMapa. (":"Could not read observations for EcoMapa. (")+(err?.code||"error")+")";
  }
}
async function profileRef(){return doc(db,"profiles",state.user.uid);}
async function loadProfile(){
  if(!state.user?.emailVerified||!db)return;
  try{
    const snap=await getDoc(await profileRef());
    if(snap.exists()){const p=snap.data();state.points=p.points||0;state.missions=p.missions||{};}
    else{state.points=0;state.missions={};await setDoc(await profileRef(),{uid:state.user.uid,email:state.user.email||"",points:0,missions:{},createdAt:serverTimestamp()});}
    renderProfile();renderMissionStatuses();
  }catch(err){console.error(err);$("points-total").textContent="—";}
}
async function refreshProfile(){await loadProfile();}
function renderProfile(){$("points-total").textContent=String(state.points||0);}
function renderMissionStatuses(){
  ["species","report","global"].forEach(id=>{const el=$(`mission-${id}-status`);if(el)el.textContent=state.missions?.[id]?(state.lang==="es"?"✓ Completada":"✓ Completed"):"";});
  document.querySelectorAll(".mission-btn").forEach(btn=>{const done=!!state.missions?.[btn.dataset.mission];btn.disabled=done;btn.style.opacity=done?".65":"1";if(done)btn.textContent=state.lang==="es"?"Completada":"Completed";else btn.textContent=t("markComplete");});
}
async function completeMission(id){
  if(!state.user?.emailVerified||!db)return;
  if(state.missions[id]){showToast(t("alreadyDone"));return;}
  if(id==="report"){
    // Una especie guardada en Mi colección no cuenta como reporte de campo.
    const rows=await ownObservations();
    if(!rows.some(r=>r.kind!=="species")){
      showToast(state.lang==="es"?"Guarda primero una observación real.":"Save a real observation first.");return;
    }
  }
  if(id==="species"&&!$("species-results").children.length){showToast(state.lang==="es"?"Busca primero una especie.":"Search for a species first.");return;}
  try{
    const nextMissions={...state.missions,[id]:true};
    const nextPoints=(state.points||0)+10;
    await setDoc(await profileRef(),{uid:state.user.uid,email:state.user.email||"",points:nextPoints,missions:nextMissions,updatedAt:serverTimestamp()},{merge:true});
    state.missions=nextMissions;state.points=nextPoints;renderProfile();renderMissionStatuses();showToast(t("missionDone")+" +10 "+t("points"));
  }catch(err){console.error(err);showToast(t("missionError"));}
}
document.querySelectorAll(".mission-btn").forEach(btn=>btn.addEventListener("click",()=>completeMission(btn.dataset.mission)));
function showToast(message){const el=$("global-message");el.textContent=message;el.classList.remove("hidden");window.setTimeout(()=>el.classList.add("hidden"),3600);}

let app=null,auth=null,db=null;
if(CONFIG_READY){
  try{
    app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
    onAuthStateChanged(auth,async user=>{
      state.user=null;
      showAuth();
      if(!user)return;
      try{
        await reload(user);
        if(auth.currentUser?.uid!==user.uid)return;
        if(!user.emailVerified){
          setStatus("auth-message",verificationMessage());
          return;
        }
        state.user=user;
        showApp(user);
      }catch(err){
        console.error("Verification check:",err);
        setStatus("auth-message",state.lang==="es"
          ? "No se pudo comprobar la verificación. Revisa tu conexión e inténtalo nuevamente."
          : "Could not check email verification. Check your connection and try again.",true);
      }
    });
  }catch(err){console.error(err);setStatus("auth-message",t("configMissing"),true);}
}else{
  showAuth();
  $("auth-message").textContent=t("configMissing");
  $("login-btn").addEventListener("click",()=>setStatus("auth-message",t("configMissing"),true));
}
applyLanguage();

window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();state.deferredPrompt=event;$("install-btn").classList.remove("hidden");});
$("install-btn").addEventListener("click",async()=>{
  if(state.deferredPrompt){state.deferredPrompt.prompt();await state.deferredPrompt.userChoice;state.deferredPrompt=null;$("install-btn").classList.add("hidden");}
  else showToast(state.lang==="es"?"En iPhone: abre en Safari, toca Compartir y luego “Añadir a pantalla de inicio”.":"On iPhone: open in Safari, tap Share, then “Add to Home Screen”.");
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("Service worker:",err)));
}