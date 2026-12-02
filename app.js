// --- DONNÉES DE DÉMONSTRATION ---
const GOAL_DT = 1000;   // 1 000 DT = 100% (Bus scolaire)
const TOTAL_KM = 10.0;  // 1 000 DT = 10 km (1 DT = 10 mètres)

let collectedDT = 420;  // Départ démo à 42% (reste 5,80 km)
let backpack = { pens: 0, notebooks: 0, books: 0 };
let currentDonation = null;
let typingTimer = null;

// --- RÉFÉRENCES AUX 3 PAGES ---
const pageScan = document.getElementById('page-scan');
const pageThanks = document.getElementById('page-thanks');
const pageJourney = document.getElementById('page-journey');

const navStep1 = document.getElementById('nav-step-1');
const navStep2 = document.getElementById('nav-step-2');
const navStep3 = document.getElementById('nav-step-3');

// --- ÉLÉMENTS PAGE 1 ---

const receiptInput = document.getElementById('receiptInput');



// --- ÉLÉMENTS PAGE 2 ---
const thanksAmountBadge = document.getElementById('thanksAmountBadge');
const childTypedMessage = document.getElementById('childTypedMessage');
const writingPencil = document.getElementById('writingPencil');
const childSignature = document.getElementById('childSignature');
const thanksSuppliesText = document.getElementById('thanksSuppliesText');
const thanksMetersText = document.getElementById('thanksMetersText');
const floatingHearts = document.getElementById('floatingHearts');
const goToJourneyBtn = document.getElementById('goToJourneyBtn');
const backFromThanksBtn = document.getElementById('backFromThanksBtn');

// --- ÉLÉMENTS PAGE 3 ---
const childWalker = document.getElementById('childWalker');
const walkerSpeech = document.getElementById('walkerSpeech');
const svgBackpack = document.getElementById('svgBackpack');
const flyingItemsLayer = document.getElementById('flyingItemsLayer');
const journeyKmText = document.getElementById('journeyKmText');
const journeyPercentText = document.getElementById('journeyPercentText');
const journeyProgressBar = document.getElementById('journeyProgressBar');
const journeyCollectedText = document.getElementById('journeyCollectedText');
const journeyHeadline = document.getElementById('journeyHeadline');
const journeyCongratsMsg = document.getElementById('journeyCongratsMsg');
const scanAnotherBtn = document.getElementById('scanAnotherBtn');

// Initialisation
syncAllViews();

// =========================================================
// NAVIGATION ENTRE LES 3 PAGES SÉPARÉES
// =========================================================
function showPage(stepNumber) {
  [pageScan, pageThanks, pageJourney].forEach((p) => p.classList.remove('active'));
  [navStep1, navStep2, navStep3].forEach((n) => n.classList.remove('active', 'done'));

  if (stepNumber === 1) {
    pageScan.classList.add('active');
    navStep1.classList.add('active');
  } else if (stepNumber === 2) {
    pageThanks.classList.add('active');
    navStep1.classList.add('done');
    navStep2.classList.add('active');
  } else if (stepNumber === 3) {
    pageJourney.classList.add('active');
    navStep1.classList.add('done');
    navStep2.classList.add('done');
    navStep3.classList.add('active');
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================
// PAGE 1 : SCAN DU TICKET (F1 & F2)
// =========================================================

// =========================================================
// PAGE 1 : SCAN DU TICKET (logique OCR de Rahma)
// =========================================================
const cameraInput = document.getElementById("cameraInput");
const galleryInput = document.getElementById("galleryInput");
const cameraBtn = document.getElementById("cameraBtn");
const galleryBtn = document.getElementById("galleryBtn");
const previewBox = document.getElementById("previewBox");
const previewImg = document.getElementById("previewImg");
const scanBtn = document.getElementById("scanBtn");
const ocrLoader = document.getElementById("ocrLoader");
const ocrStatusText = document.getElementById("ocrStatusText");
const scanErrorMsg = document.getElementById("scanErrorMsg");
const ocrDebug = document.getElementById("ocrDebug");
const ocrOutput = document.getElementById("ocrOutput");

let selectedFile = null;

// Mémoire des tickets déjà scannés (conservée même si on actualise la page)
const STORAGE_KEY = "sos_scanned_tickets";
let scannedTickets = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function saveScannedTicket(fingerprints) {
  scannedTickets.push(...fingerprints);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scannedTickets));
}

function isTicketAlreadyScanned(fingerprint) {
  return scannedTickets.includes(fingerprint);
}

// Génère une empreinte unique à partir du fichier image
async function getFileFingerprint(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let hash = 2166136261;
  const step = Math.max(1, Math.floor(bytes.length / 10000));
  for (let i = 0; i < bytes.length; i += step) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 16777619);
  }
  return `file_${bytes.length}_${(hash >>> 0).toString(16)}`;
}

// Génère une empreinte unique à partir du texte lu sur le ticket
function getTextFingerprint(text) {
  const cleaned = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length < 35) return null; // Ignore les images coupées à une seule ligne
  let hash = 2166136261;
  for (let i = 0; i < cleaned.length; i++) {
    hash ^= cleaned.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `txt_${(hash >>> 0).toString(16)}`;
}

cameraBtn.addEventListener("click", () => cameraInput.click());
galleryBtn.addEventListener("click", () => galleryInput.click());

function handleReceiptFile(input) {
  const file = input.files[0];
  if (!file) return;

  selectedFile = file;

  if (previewImg.src) URL.revokeObjectURL(previewImg.src);
  previewImg.src = URL.createObjectURL(file);

  previewBox.classList.remove("hidden");
  scanBtn.classList.remove("hidden");
  scanErrorMsg.classList.add("hidden");
  scanErrorMsg.textContent = "";
  ocrOutput.textContent = "";
}

cameraInput.addEventListener("change", () => handleReceiptFile(cameraInput));
galleryInput.addEventListener("change", () => handleReceiptFile(galleryInput));

scanBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  scanBtn.disabled = true;
  cameraBtn.disabled = true;
  galleryBtn.disabled = true;
  scanErrorMsg.classList.add("hidden");
  ocrLoader.classList.remove("hidden");
  ocrStatusText.textContent = "Vérification du ticket...";

  let worker;

  try {
    // 1. Vérifie immédiatement si cette photo a déjà été utilisée
    const fileFingerprint = await getFileFingerprint(selectedFile);
    if (isTicketAlreadyScanned(fileFingerprint)) {
      scanErrorMsg.textContent =
        "⚠️ Ce ticket a déjà été scanné ! Chaque ticket ne peut être validé qu'une seule fois.";
      scanErrorMsg.classList.remove("hidden");
      return;
    }

    // 2. Lecture OCR du ticket
    ocrStatusText.textContent = "Lecture de votre ticket...";
    worker = await Tesseract.createWorker("fra");
    await worker.setParameters({ tessedit_pageseg_mode: "6" });

    const { data } = await worker.recognize(selectedFile);
    ocrOutput.textContent = data.text;
    ocrDebug.classList.remove("hidden");

    // 3. Vérifie si le contenu texte du ticket a déjà été scanné (nouvelle photo du même ticket)
    const textFingerprint = getTextFingerprint(data.text);
    if (textFingerprint && isTicketAlreadyScanned(textFingerprint)) {
      scanErrorMsg.textContent =
        "⚠️ Ce ticket a déjà été scanné ! Chaque ticket ne peut être validé qu'une seule fois.";
      scanErrorMsg.classList.remove("hidden");
      return;
    }

    const donation = extractDonation(data.text);

    if (donation !== null) {
      // 4. Enregistre définitivement le ticket comme utilisé
      const toSave = [fileFingerprint];
      if (textFingerprint) toSave.push(textFingerprint);
      saveScannedTicket(toSave);

      // Réinitialise l'aperçu puis lance la Page 2
      previewBox.classList.add("hidden");
      scanBtn.classList.add("hidden");
      cameraInput.value = "";
      galleryInput.value = "";
      selectedFile = null;

      if (typeof startThankYouPage === "function") {
        startThankYouPage(donation.amount);
      } else if (typeof openThankYouPage === "function") {
        openThankYouPage(donation.amount);
      }
    } else {
      scanErrorMsg.textContent =
        "Nous n'avons pas trouvé le don. Essayez une autre photo, bien droite et bien éclairée.";
      scanErrorMsg.classList.remove("hidden");
    }
  } catch (error) {
    console.error(error);
    scanErrorMsg.textContent = "Une erreur est survenue lors de la lecture. Réessayez.";
    scanErrorMsg.classList.remove("hidden");
  } finally {
    if (worker) await worker.terminate();
    ocrLoader.classList.add("hidden");
    scanBtn.disabled = false;
    cameraBtn.disabled = false;
    galleryBtn.disabled = false;
  }
});

function extractDonation(text) {
  let total = 0;
  let count = 0;

  for (const line of text.split("\n")) {
    if (!/D[O0]N\s*V[O0]L/i.test(line)) continue;

    const nums = line.match(/\d+(?:[.,]\d{1,3})?/g);
    if (!nums) continue;

    const amount = Number(nums[nums.length - 1].replace(",", "."));
    if (Number.isFinite(amount) && amount > 0 && amount <= 100) {
      total += amount;
      count++;
    }
  }

  return count ? { amount: total, donationRows: count } : null;
}


// Boutons démo (1 DT / 5 DT / 10 DT)
document.querySelectorAll('.btn-demo').forEach((btn) => {
  btn.addEventListener('click', () => {
    const amount = parseFloat(btn.getAttribute('data-amount'));
    startThankYouPage(amount);
  });
});

// Calcul des fournitures : 10 DT = 1 livre | 5 DT = 1 pack cahiers | 1 DT = 2 stylos
function calculateSupplies(amount) {
  const books = Math.floor(amount / 10);
  const remAfterBooks = amount % 10;
  const notebooks = Math.floor(remAfterBooks / 5);
  const remAfterNotebooks = remAfterBooks % 5;

  const pens = Math.max(
    books === 0 && notebooks === 0 ? 2 : 0,
    Math.floor(remAfterNotebooks * 2)
  );

  const parts = [];
  if (books > 0) parts.push(`${books} livre${books > 1 ? 's' : ''}`);
  if (notebooks > 0) parts.push(`${notebooks} pack${notebooks > 1 ? 's' : ''} de cahiers`);
  if (pens > 0) parts.push(`${pens} stylo${pens > 1 ? 's' : ''}`);

  return { books, notebooks, pens, summaryText: parts.join(' + ') };
}

// =========================================================
// PAGE 2 : LETTRE ÉCRITE EN DIRECT PAR L'ENFANT (F3)
// =========================================================
function startThankYouPage(amount) {
  const supplies = calculateSupplies(amount);
  const meters = Math.round((amount / GOAL_DT) * TOTAL_KM * 1000);
  currentDonation = { amount, supplies, meters };

  thanksAmountBadge.textContent = `Don détecté : ${amount} DT`;
  thanksSuppliesText.textContent = supplies.summaryText;
  thanksMetersText.textContent = `+${meters} mètres vers l'école`;

  let fullText = "";
  if (amount < 3) {
    fullText = `Coucou ! Merci beaucoup pour ton don de ${amount} DT ! Avec ça, je vais avoir ${supplies.summaryText} pour écrire mes leçons à l'école. Je te fais un gros cœur !`;
  } else if (amount < 10) {
    fullText = `Merciii ! Grâce à tes ${amount} DT, je range ${supplies.summaryText} dans mon cartable ! Promis, je vais super bien travailler en classe cette année !`;
  } else {
    fullText = `Waaaw ! Merci infiniment pour tes ${amount} DT ! Grâce à toi, j'ai ${supplies.summaryText} et notre bus scolaire se rapproche encore plus de notre village !`;
  }

  showPage(2);
  launchFloatingHearts();
  typeChildMessage(fullText);
}

// Animation machine à écrire manuscrite
function typeChildMessage(text) {
  if (typingTimer) clearInterval(typingTimer);
  childTypedMessage.textContent = "";
  childSignature.classList.remove('visible');
  writingPencil.classList.remove('hidden');

  let index = 0;
  typingTimer = setInterval(() => {
    childTypedMessage.textContent += text.charAt(index);
    index++;
    if (index >= text.length) {
      clearInterval(typingTimer);
      writingPencil.classList.add('hidden');
      childSignature.classList.add('visible');
    }
  }, 28);
}

function launchFloatingHearts() {
  floatingHearts.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const heart = document.createElement('span');
    heart.className = 'float-heart';
    heart.textContent = '♥';
    heart.style.left = `${10 + Math.random() * 80}%`;
    heart.style.animationDelay = `${Math.random() * 0.8}s`;
    floatingHearts.appendChild(heart);
    setTimeout(() => heart.remove(), 3500);
  }
}

backFromThanksBtn.addEventListener('click', () => {
  if (typingTimer) clearInterval(typingTimer);
  showPage(1);
});

// =========================================================
// PAGE 3 : L'ÉLÈVE AVANCE + FOURNITURES DANS LE CARTABLE (F4)
// =========================================================
let visualRoadPos = 42; // Position visuelle de départ sur la route (en %)

goToJourneyBtn.addEventListener('click', () => {
  if (typingTimer) clearInterval(typingTimer);
  if (!currentDonation) return;

  const { amount, supplies, meters } = currentDonation;
  const oldDT = collectedDT;
  const oldKm = Math.max(0, TOTAL_KM * (1 - oldDT / GOAL_DT));
  const oldPct = Math.min(100, (oldDT / GOAL_DT) * 100);
  const startPos = visualRoadPos;

  // 1. Place l'élève à sa position de départ AVANT d'afficher la page
  childWalker.style.transition = 'none';
  childWalker.style.left = `${startPos}%`;
  journeyProgressBar.style.width = `${Math.round(oldPct)}%`;
  journeyKmText.textContent = formatKm(oldKm);
  journeyPercentText.textContent = `${Math.round(oldPct)}%`;
  walkerSpeech.textContent = "Prêt !";

  showPage(3);

  // Force le navigateur à enregistrer la position de départ pour que la glissade s'anime
  void childWalker.offsetWidth;
  childWalker.style.transition = 'left 2.2s cubic-bezier(0.22, 1, 0.36, 1)';

  // Mise à jour des compteurs réels
  collectedDT += amount;
  backpack.pens += supplies.pens;
  backpack.notebooks += supplies.notebooks;
  backpack.books += supplies.books;

  const newKm = Math.max(0, TOTAL_KM * (1 - collectedDT / GOAL_DT));
  const newPct = Math.min(100, (collectedDT / GOAL_DT) * 100);

  // Pas visuel bien visible sur la route (+6% minimum, jusqu'à +20% pour 10 DT)
  const visualStep = Math.max(6, Math.min(20, amount * 2.5));
  visualRoadPos = newPct >= 100 ? 82 : Math.min(80, visualRoadPos + visualStep);

  journeyHeadline.textContent = `Bravo ! +${meters} mètres vers l'école !`;
  journeyCongratsMsg.textContent = `Grâce à vos ${amount} DT, ${supplies.summaryText} viennent d'entrer dans le cartable !`;

  // 2. Les fournitures tombent d'abord dans le cartable
  setTimeout(() => {
    dropSuppliesIntoBackpack(supplies, startPos);
  }, 300);

  // 3. L'élève avance vraiment vers l'école pendant que ses pieds bougent
  setTimeout(() => {
    walkerSpeech.textContent = `Merci ! +${meters} m`;
    childWalker.classList.add('is-walking');
    childWalker.style.left = `${visualRoadPos}%`;

    journeyProgressBar.style.width = `${Math.round(newPct)}%`;
    animateNumber(oldKm, newKm, 1800, (val) => {
      journeyKmText.textContent = formatKm(val);
    });
    animateNumber(oldPct, newPct, 1800, (val) => {
      journeyPercentText.textContent = `${Math.round(val)}%`;
    });
    animateNumber(oldDT, collectedDT, 1800, (val) => {
      journeyCollectedText.textContent = `${Math.round(val)} DT`;
    });

    syncAllViews();

    // Arrête le mouvement des jambes une fois arrivé à sa nouvelle position
    setTimeout(() => {
      childWalker.classList.remove('is-walking');
      walkerSpeech.textContent = newPct >= 100 ? "Arrivé à l'école ! 🎉" : "En route !";
    }, 2200);
  }, 950);

  currentDonation = null;
});

function dropSuppliesIntoBackpack(supplies, currentPos) {
  const emojis = [];

  for (let i = 0; i < Math.min(supplies.pens, 4); i++) emojis.push('🖊️');
  for (let i = 0; i < Math.min(supplies.notebooks, 3); i++) emojis.push('📓');
  for (let i = 0; i < Math.min(supplies.books, 3); i++) emojis.push('📘');

  emojis.forEach((icon, idx) => {
    const el = document.createElement('span');
    el.className = 'flying-supply';
    el.textContent = icon;
    el.style.left = `calc(${currentPos}% - 24px + ${(idx - 1) * 12}px)`;
    el.style.animationDelay = `${idx * 0.14}s`;
    flyingItemsLayer.appendChild(el);

    setTimeout(() => {
      svgBackpack.classList.remove('pop');
      void svgBackpack.offsetWidth;
      svgBackpack.classList.add('pop');
    }, 850 + idx * 140);

    setTimeout(() => el.remove(), 1500);
  });
}

scanAnotherBtn.addEventListener('click', () => {
  syncAllViews();
  showPage(1);
});

// =========================================================
// UTILITAIRES : SYNCHRONISATION & COMPTEURS ANIMÉS
// =========================================================
function setWalkerPosition(percent) {
  // Position entre 10% et 82% pour ne pas chevaucher l'école
  const pos = Math.min(82, Math.max(10, percent * 0.82));
  childWalker.style.left = `${pos}%`;
}

function formatKm(val) {
  return `${val.toFixed(2).replace('.', ',')} km`;
}

function animateNumber(start, end, duration, onUpdate) {
  const startTime = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    onUpdate(start + (end - start) * eased);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function syncAllViews() {
  const pct = Math.min(100, Math.round((collectedDT / GOAL_DT) * 100));
  const remKm = Math.max(0, TOTAL_KM * (1 - collectedDT / GOAL_DT));

  // Page 1
  document.getElementById('homePercentText').textContent = `${pct}%`;
  document.getElementById('homeProgressBar').style.width = `${pct}%`;
  document.getElementById('homeCollectedText').textContent = `${collectedDT} DT`;
  document.getElementById('homeKmText').textContent = formatKm(remKm);

  // Cartable Page 3
  document.getElementById('bpPens').textContent = backpack.pens;
  document.getElementById('bpNotebooks').textContent = backpack.notebooks;
  document.getElementById('bpBooks').textContent = backpack.books;

  // Paliers (50% Cahiers, 100% Bus)
  if (pct >= 50) {
    document.getElementById('home-m-50').classList.add('unlocked');
    document.getElementById('home-m-50-status').textContent = "Débloqué";
    document.getElementById('j-m-50').classList.add('unlocked');
  }
  if (pct >= 100) {
    document.getElementById('home-m-100').classList.add('unlocked');
    document.getElementById('home-m-100-status').textContent = "Débloqué !";
    document.getElementById('j-m-100').classList.add('unlocked');
  }
}
// =========================================================
// CHATBOT : ASSISTANT SOS VILLAGES D'ENFANTS TUNISIE
// =========================================================
const toggleChatBtn = document.getElementById('toggleChatBtn');
const closeChatBtn = document.getElementById('closeChatBtn');
const sosChatWindow = document.getElementById('sosChatWindow');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

toggleChatBtn.addEventListener('click', () => {
  sosChatWindow.classList.toggle('hidden');
  if (!sosChatWindow.classList.contains('hidden')) {
    chatInput.focus();
  }
});

closeChatBtn.addEventListener('click', () => {
  sosChatWindow.classList.add('hidden');
});

document.querySelectorAll('.chat-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const question = chip.getAttribute('data-q');
    handleUserQuestion(question);
  });
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  chatInput.value = '';
  handleUserQuestion(question);
});

function handleUserQuestion(question) {
  appendChatMessage(question, 'user');

  setTimeout(() => {
    const reply = getSosBotReply(question);
    appendChatMessage(reply, 'bot');
  }, 300);
}

function appendChatMessage(htmlText, sender) {
  const bubble = document.createElement('div');
  bubble.className = `chat-msg ${sender}`;
  bubble.innerHTML = htmlText;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getSosBotReply(rawText) {
  // Normalise les accents et majuscules pour bien reconnaître les mots-clés
  const q = rawText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (/village|ou|gammarth|siliana|mahres|akouda|tunisie/.test(q)) {
    return "En Tunisie, <strong>SOS Villages d'Enfants</strong> est présente depuis 1981 avec <strong>4 villages d'enfants</strong> : <strong>Gammarth, Siliana, Mahres et Akouda</strong>, ainsi que des programmes de renforcement de la famille pour prévenir l'abandon.";
  }

  if (/1 dinar|operation|supermarche|caisse|ticket|magasin/.test(q)) {
    return "L'<strong>Opération 1 Dinar</strong> permet aux clients des supermarchés partenaires d'ajouter un don volontaire (1 DT ou plus) directement à la caisse. Il s'affiche sur le ticket sous la ligne <em>« Don volontaire SOS »</em>.";
  }

  if (/ecole|fourniture|stylo|cahier|livre|bus|argent|sert/.test(q)) {
    return "Vos dons soutiennent la <strong>scolarisation et l'épanouissement des enfants</strong> : fournitures scolaires (stylos, cahiers, livres), transport scolaire, suivi éducatif et prise en charge familiale au quotidien.";
  }

  if (/vrai don|donner|payer|site officiel|parrain|soutenir/.test(q)) {
    return "⚠️ Ce site est un <strong>prototype de hackathon</strong> et ne collecte aucun paiement. Pour faire un don officiel ou parrainer un enfant, rendez-vous sur le site officiel : <a href='https://www.sosve.tn' target='_blank' rel='noopener'>www.sosve.tn</a>.";
  }

  if (/qui|mission|sos|association|c'est quoi|role/.test(q)) {
    return "<strong>SOS Villages d'Enfants Tunisie</strong> est une association à but non lucratif qui offre un foyer familial stable, une éducation et une protection aux enfants ayant perdu ou risquant de perdre la prise en charge parentale.";
  }

  if (/bonjour|salut|hello|coucou|merci/.test(q)) {
    return "Bonjour et merci pour votre intérêt envers les enfants de SOS ! Vous pouvez me poser une question sur les <strong>4 villages en Tunisie</strong>, l'<strong>Opération 1 Dinar</strong> ou le <strong>site officiel</strong>.";
  }

  return "Bonne question ! Je peux vous renseigner sur la <strong>mission de SOS Villages d'Enfants Tunisie</strong>, ses <strong>4 villages</strong> (Gammarth, Siliana, Mahres, Akouda), l'<strong>Opération 1 Dinar</strong> ou le site officiel <a href='https://www.sosve.tn' target='_blank' rel='noopener'>sosve.tn</a>.";
}