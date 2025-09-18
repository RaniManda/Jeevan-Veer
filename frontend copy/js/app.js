// Main UI script
const langSelect = document.getElementById('langSelect');
const registerForm = document.getElementById('registerForm');
const nameInput = document.getElementById('name');
const phoneInput = document.getElementById('phone');
const abhaText = document.getElementById('abhaText');
const recordForm = document.getElementById('recordForm');
const recTitle = document.getElementById('recTitle');
const recNotes = document.getElementById('recNotes');
const recordsList = document.getElementById('recordsList');
const syncBtn = document.getElementById('syncBtn');
const syncStatus = document.getElementById('syncStatus');
const checkBtn = document.getElementById('checkBtn');
const symptoms = document.getElementById('symptoms');
const symResult = document.getElementById('symResult');
const consultBtn = document.getElementById('consultBtn');
const videoCard = document.getElementById('videoCard');
const jitsiContainer = document.getElementById('jitsiContainer');
const endCallBtn = document.getElementById('endCallBtn');

let currentLang = localStorage.getItem('lang') || 'en';
langSelect.value = currentLang;
applyLanguage(currentLang);

langSelect.addEventListener('change', () => {
  currentLang = langSelect.value;
  localStorage.setItem('lang', currentLang);
  applyLanguage(currentLang);
});

function applyLanguage(lang){
  const L = {
    en: {
      title:'Telemed Nabha',
      reg:'Register / Login',
      sym:'Symptom Checker',
      records:'My Health Records',
      createID:'Create ABHA-like ID',
      placeholderSym:'Describe symptoms...',
      video:'Video Consultation',
      footer:'Prototype: offline-first telemedicine for Nabha'
    },
    hi: {
      title:'टेलीमेड नाभा',
      reg:'रजिस्टर / लॉग इन',
      sym:'लक्षण जाँच',
      records:'मेरे स्वास्थ्य रिकॉर्ड',
      createID:'ABHA जैसी आईडी बनाएँ',
      placeholderSym:'लक्षण यहाँ लिखें...',
      video:'वीडियो परामर्श',
      footer:'प्रोटोटाइप: ऑफलाइन-प्रथम टेलीमेडिसिन'
    },
    pa: {
      title:'ਟੈਲੀਮੇਡ ਨਾਬ੍ਹਾ',
      reg:'ਰਜਿਸਟਰ / ਲੌਗ ਇਨ',
      sym:'ਲੱਛਣ ਜਾਂਚ',
      records:'ਮੇਰੇ ਸਿਹਤ ਰਿਕਾਰਡ',
      createID:'ABHA ਵਰਗੀ ID ਬਣਾਓ',
      placeholderSym:'ਲੱਛਣ ਦੱਸੋ...',
      video:'ਵੀਡੀਓ ਸਲਾਹ',
      footer:'ਪ੍ਰੋਟੋਟਾਈਪ: ਆਫਲਾਈਨ-ਪਹਿਲਾ ਟੈਲੀਮੇਡ'
    }
  };
  const t = L[lang] || L.en;
  document.getElementById('title').innerText = t.title;
  document.getElementById('regHeading').innerText = t.reg;
  document.getElementById('symHeading').innerText = t.sym;
  document.getElementById('recordsHeading').innerText = t.records;
  document.getElementById('btnRegister').innerText = t.createID;
  document.getElementById('symptoms').placeholder = t.placeholderSym;
  document.getElementById('videoHeading').innerText = t.video;
  document.getElementById('footerText').innerText = t.footer;
}

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const profile = {
    id: 'p-'+(Date.now() + '-' + Math.floor(Math.random()*999)),
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    createdAt: new Date().toISOString()
  };
  await idbPut('profile', profile);
  abhaText.innerText = `Your mock ABHA ID: ${profile.id}`;
  loadRecords();
});

recordForm.addEventListener('submit', async (e)=> {
  e.preventDefault();
  const rec = {
    id: 'r-'+Date.now(),
    title: recTitle.value,
    notes: recNotes.value,
    createdAt: new Date().toISOString(),
    synced: false
  };
  await idbPut('records', rec);
  recTitle.value = '';
  recNotes.value = '';
  loadRecords();
});

async function loadRecords() {
  const list = await idbGetAll('records');
  recordsList.innerHTML = '';
  if (!list.length) recordsList.innerHTML = '<li>No records yet.</li>';
  for (const r of list.sort((a,b)=> b.createdAt.localeCompare(a.createdAt))) {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${escapeHtml(r.title)}</strong>
                    <div>${escapeHtml(r.notes)}</div>
                    <small>${new Date(r.createdAt).toLocaleString()}</small>
                    <div><em>${r.synced ? 'Synced' : 'Not synced'}</em></div>
                    <button class="secondary" data-id="${r.id}">Delete</button>`;
    recordsList.appendChild(li);
    li.querySelector('button').addEventListener('click', async () => {
      await idbDelete('records', r.id);
      loadRecords();
    });
  }
}

syncBtn.addEventListener('click', ()=> {
  syncRecordsUI(msg => { syncStatus.innerText = msg; });
});

// symptom checker
checkBtn.addEventListener('click', () => {
  const text = symptoms.value.trim();
  const res = symptomCheck(text, currentLang);
  symResult.innerText = res;
});

// video consult using Jitsi public instance (demo)
consultBtn.addEventListener('click', async () => {
  // create a room name including user id if exists
  const profiles = await idbGetAll('profile');
  let pid = profiles[0] ? profiles[0].id : ('guest-'+Math.floor(Math.random()*10000));
  startJitsiCall('nabha-room-' + pid.slice(-6));
});

function startJitsiCall(roomName) {
  videoCard.hidden = false;
  jitsiContainer.innerHTML = '';
  // use iframe API for simplicity (works for demo). In production use external API.
  const iframe = document.createElement('iframe');
  iframe.src = `https://meet.jit.si/${encodeURIComponent(roomName)}#userInfo.displayName="${encodeURIComponent(localStorage.getItem('name')||'Patient')}"`;
  iframe.style.border = '0';
  iframe.width = '100%';
  iframe.height = '480';
  jitsiContainer.appendChild(iframe);
}

endCallBtn.addEventListener('click', ()=> {
  jitsiContainer.innerHTML = '';
  videoCard.hidden = true;
});

function escapeHtml(s='') {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]));
}

// initial load
loadRecords();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/service-worker.js')
    .then(() => console.log('SW registered'))
    .catch(() => console.log('SW reg failed'));
}