# 🎒 Opération 1 Dinar — From Receipt to School
**An interactive, bilingual (French / Arabic) impact & thank-you platform for SOS Villages d'Enfants Tunisie.**

> ⚠️ **Hackathon Prototype Disclaimer:** This web application was built for the **SOS SUP'COM Hackathon**. It is a non-official thank-you and awareness prototype and does **not** collect any payments or financial donations. To support SOS Villages d'Enfants Tunisie officially, please visit [www.sosve.tn](https://www.sosve.tn).

---

## 💡 The Idea
Every day at supermarket checkouts across Tunisia, shoppers voluntarily add **1 Dinar or more** to their bill to support **SOS Villages d'Enfants Tunisie** (*« Don volontaire SOS »*). Five seconds later, that paper receipt goes into a pocket or the trash—leaving the donor disconnected from the real-world impact of their generosity.

**Opération 1 Dinar** transforms that forgotten checkout line into an immediate, emotional, and gamified journey toward education:
1. **Financial to Tangible:** Converts donated Dinars directly into school supplies (`1 DT = 2 pens`, `5 DT = 1 pack of notebooks`, `10 DT = 1 book`) and meters walked toward school.
2. **Individual to Collective:** Every scanned receipt feeds a shared community progress bar that unlocks collective milestones (Pens at 25%, Notebooks at 50%, School Bus at 100%).
3. **Zero Friction:** Mobile-first web app requiring no app download, no login, and no account creation.

---

## ✨ Key Features

* **📷 Client-Side Receipt Scanner (OCR):** Uses **Tesseract.js (v5.1.1)** directly in the browser to scan receipt photos (camera or gallery upload), isolate the `DON VOL` line, and extract the exact donated amount in Dinars—without sending sensitive receipt images to external servers.
* **🛡️ Dual-Fingerprint Anti-Fraud Protection:** Prevents duplicate scans of the same receipt using a double-hashing mechanism stored in `localStorage` (hashing both the image file and the extracted OCR text). Blurry or failed scans are never locked so users can retry smoothly.
* **✍️ Handwritten Thank-You Experience (Ethical Design):** Opens an animated notebook page where a child's thank-you letter writes itself in real time, strictly respecting SOS child protection guidelines (no unauthorized photos of children).
* **🚶 Gamified "Road to School" Animation:** Scanned school supplies drop into the student's backpack while the character physically walks forward along the road toward school and updates collective counters.
* **💬 Built-in SOS Assistant Chatbot:** A discreet floating widget (*« En savoir plus sur SOS »*) available on every screen with quick-reply chips and keyword recognition to educate donors about SOS's mission, its **4 Tunisian villages** (*Gammarth, Siliana, Mahres, and Akouda*), and official donation channels (`sosve.tn`).
* **🌐 Bilingual Support (FR / عربي):** Instant switching between **French (LTR)** and **Arabic (RTL)** across the interface, handwritten letter, animations, and chatbot.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Structure & Layout** | HTML5, CSS3 (Flexbox & Grid) | Responsive, single-action mobile-first screens adhering to SOS visual identity (`#00AEEF`, `#0E0868`, `#0077CC`). |
| **Application Logic** | Vanilla JavaScript (ES6+) | State management, 3-step journey animations, bilingual `I18N` engine, and keyword-based SOS chatbot. |
| **In-Browser OCR** | Tesseract.js v5.1.1 (`fra` model) | Client-side optical character recognition (`PSM 6`) for supermarket receipt text extraction. |
| **Local Persistence** | Web `localStorage` | Stores validated receipt fingerprints, collective demo progress, and user language preference. |

---

## 📂 Project Structure

```text
├── index.html      # 3-step user journey (Scanner, Thank You Letter, Road to School) & SOS Chatbot widget
├── style.css       # SOS brand styling, responsive layouts, RTL Arabic support, and keyframe animations
├── app.js          # Tesseract OCR pipeline, dual-hash anti-duplicate logic, animations, I18N & Chatbot
└── README.md       # Project documentation
```

---

## 🚀 Getting Started (Run Locally)

No build tools, package managers, or backend servers are required:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```
2. **Launch the application:**
   * Open `index.html` directly in any modern browser (Chrome, Edge, Safari, Firefox), **or**
   * Use the **Live Server** extension in VS Code for local development.
3. **Test the Scanner:**
   * Upload a supermarket receipt image containing a `DON VOL` / `Don volontaire SOS` line.
   * Try scanning the same receipt a second time to verify the anti-duplicate protection.
   * Switch between **FR** and **عربي** in the top navigation bar or open the **SOS Assistant** bubble in the bottom-right corner.

---

## 🗺️ Roadmap to Production

To scale this hackathon prototype into a nationwide campaign tool for SOS Villages d'Enfants Tunisie:
1. **Cloud Database Migration (Firebase / Supabase):** Replace `localStorage` with a shared cloud database to block duplicate receipts across *all* devices and synchronize the collective progress bar in real time across Tunisia.
2. **Supermarket POS QR Integration:** Partner with retail chains to print a unique QR code directly beside the *« Don volontaire SOS »* receipt line for instant, zero-error validation.
3. **Social Impact Badges & Seasonal Campaigns:** Enable donors to share anonymized impact milestones on social media and adapt themes for Back-to-School, Ramadan, and Winter Relief.

---

## 👥 Team
Built with 💙 for **SOS Villages d'Enfants Tunisie** during the **SOS SUP'COM Hackathon** by **[Your Team Name]**.
