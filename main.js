/* ...existing code... */
// Splash timing and transition
const splash = document.getElementById('splash');
const main = document.getElementById('main');
const prefs = document.getElementById('prefs');
const orbit = document.querySelector('.orbit');
const getStarted = document.getElementById('getStarted');

// New elements
const opt1 = document.getElementById('opt1');
const opt2 = document.getElementById('opt2');
const opt3 = document.getElementById('opt3');
const opt4 = document.getElementById('opt4');

const opt1screen = document.getElementById('opt1screen');
const opt1Back = document.getElementById('opt1Back');

const opt4screen = document.getElementById('opt4screen');
const opt4Back = document.getElementById('opt4Back');
const regForm = document.getElementById('regForm');
const fullName = document.getElementById('fullName');
const whats = document.getElementById('whats');
const submitWrap = document.getElementById('submitWrap');

let notificationInterval = null;

// Utility: random duration between 2000ms and 5000ms
function randomDuration() {
  return 2000 + Math.floor(Math.random() * 3001);
}

// Slight variance in spin speed so motion feels organic
if (orbit) orbit.style.animationDuration = (1.2 + Math.random() * 1.2).toFixed(2) + 's';

// Prevent focus outlines during splash
document.addEventListener('keydown', (e) => {
  if (!main.classList.contains('hidden') && !prefs.classList.contains('hidden')) return;
  e.preventDefault();
});

// Function to show splash then reveal a target screen element
function showSplashThen(targetEl) {
  // hide main and prefs when showing splash
  main.classList.add('hidden');
  prefs.classList.add('hidden');
  opt1screen.classList.add('hidden');
  opt4screen.classList.add('hidden');

  // show splash
  splash.classList.remove('hidden');
  splash.setAttribute('aria-hidden','false');

  const duration = randomDuration();

  setTimeout(() => {
    // hide splash and show target
    splash.classList.add('hidden');
    splash.setAttribute('aria-hidden','true');

    // reveal target
    if (targetEl === main) {
      main.classList.remove('hidden');
      main.setAttribute('tabindex','-1');
      main.focus();
    } else if (targetEl === prefs) {
      prefs.classList.remove('hidden');
      prefs.setAttribute('tabindex','-1');
      prefs.focus();
    } else if (targetEl === opt1screen) {
      opt1screen.classList.remove('hidden');
      opt1screen.setAttribute('tabindex','-1');
      opt1screen.focus();
    } else if (targetEl === opt4screen) {
      opt4screen.classList.remove('hidden');
      opt4screen.setAttribute('tabindex','-1');
      opt4screen.focus();
    }
  }, duration);
}

// Notifications helper
function ensureNotificationPermission() {
  if (!('Notification' in window)) return Promise.resolve(false);
  if (Notification.permission === 'granted') return Promise.resolve(true);
  if (Notification.permission !== 'denied') {
    return Notification.requestPermission().then(p => p === 'granted');
  }
  return Promise.resolve(false);
}
function startNotificationLoop() {
  if (notificationInterval) return;
  ensureNotificationPermission().then(ok => {
    if (!ok) return;
    notificationInterval = setInterval(() => {
      new Notification('Affiliate Nigeria', { body: 'Come back to the site for updates.' });
    }, 5000);
  });
}
function stopNotificationLoop() {
  if (notificationInterval) {
    clearInterval(notificationInterval);
    notificationInterval = null;
  }
}

// Initial page load: if user previously submitted, start at preferences; otherwise show splash then main
const startAtPrefs = localStorage.getItem('startAtPrefs') === '1';
if (startAtPrefs) {
  showSplashThen(prefs);
  // start notification loop immediately if permission already granted
  startNotificationLoop();
} else {
  showSplashThen(main);
}

// When user clicks Get Started: show splash then preferences
getStarted.addEventListener('click', () => {
  showSplashThen(prefs);
});

/* Option 1 behavior: show splash then message screen; GO BACK returns to prefs */
opt1.addEventListener('click', () => {
  showSplashThen(opt1screen);
});
opt1Back.addEventListener('click', () => {
  // Return to preferences without splash for snappy UX
  opt1screen.classList.add('hidden');
  showSplashThen(prefs);
});

/* Option 2 behavior: show splash then open telegram url, return to prefs after 10s */
opt2.addEventListener('click', () => {
  showSplashThen(prefs); // show splash then proceed (visual)
  const url = "http://t.me/earnbtcbywatchingads_bot?start=6039538909";
  // open in new tab/window
  const w = window.open(url, '_blank');
  // after 10 seconds, ensure prefs visible
  setTimeout(() => {
    // focus back to app and show prefs
    showSplashThen(prefs);
    if (w && !w.closed) try { w.focus(); } catch(e){}
  }, 10000);
});

/* Option 3 behavior: open whatsapp group and return after 10s */
opt3.addEventListener('click', () => {
  showSplashThen(prefs);
  const url = "https://chat.whatsapp.com/HbZJIKIdWChDR7R2efHEsq?mode=wwt";
  const w = window.open(url, '_blank');
  setTimeout(() => {
    showSplashThen(prefs);
    if (w && !w.closed) try { w.focus(); } catch(e){}
  }, 10000);
});

/* Option 4 behavior: show form screen */
opt4.addEventListener('click', () => {
  showSplashThen(opt4screen);
});

/* opt4 back */
opt4Back.addEventListener('click', () => {
  opt4screen.classList.add('hidden');
  showSplashThen(prefs);
});

/* Create submit button dynamically when name length >=3 */
function renderSubmitIfValid() {
  const name = (fullName.value || '').trim();
  if (name.length >= 3) {
    if (!document.getElementById('lineSubmitBtn')) {
      const btn = document.createElement('button');
      btn.id = 'lineSubmitBtn';
      btn.type = 'button';
      btn.textContent = 'Submit';
      btn.addEventListener('click', handleSubmit);
      submitWrap.appendChild(btn);
    }
  } else {
    const existing = document.getElementById('lineSubmitBtn');
    if (existing) existing.remove();
  }
}
fullName.addEventListener('input', renderSubmitIfValid);

/* handle submit logic: persist preference and enable notifications + make site start at prefs on future loads */
function handleSubmit() {
  const name = (fullName.value || '').trim();
  if (name.length < 3) return;
  // store details (lightweight)
  const whatsVal = (whats.value || '').trim();
  localStorage.setItem('registeredName', name);
  if (whatsVal) localStorage.setItem('registeredWhats', whatsVal);
  // set flag to start at preferences on next visit
  localStorage.setItem('startAtPrefs', '1');
  // request notification permission and start loop
  ensureNotificationPermission().then(granted => {
    if (granted) startNotificationLoop();
  });
  // provide immediate feedback: go back to prefs
  opt4screen.classList.add('hidden');
  showSplashThen(prefs);
}

/* ensure notifications stop when user navigates away/unloads */
window.addEventListener('beforeunload', () => {
  stopNotificationLoop();
});