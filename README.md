# 👑 Princess Palace — Magic Learning Kingdom

An offline-ready, British English educational Progressive Web App (PWA) designed for a confident 4–5 year old on a **Samsung Galaxy Tab S9 FE** (with finger and S Pen support).

## ✨ What's Inside

1. **🍎 Snow White's Woodland Maths** — Interactive tap-to-count up to 20, visual addition, and cheeky-squirrel subtraction.
2. **🏮 Rapunzel's Lantern Spelling** — Spell 3- and 4-letter British phonics words to float golden lanterns into the night sky.
3. **👠 Cinderella's Ballroom Phonics** — Match sparkling glass slippers for starting sounds, rhymes, uppercase/lowercase letters, and missing letters.
4. **❄️ Elsa's Ice Crystal Pop** — Kinetic, satisfying bubble-pop mini-game for numbers up to 20, quick sums, and Reception sight words.
5. **🪄 Magic Wand Tracing Studio** — Trace `A–Z`, `a–z`, `0–20`, and magic shapes with a glittery rainbow wand using a finger or the **Tab S9 FE's S Pen**.
6. **👗 Royal Dress-Up Boutique & 🏰 My Sticker Castle** — Spend earned Magic Gems on crowns, gowns, wands, adorable pets, and draggable castle stickers.
7. **🔒 Grown-Up Corner** — Protected by a quick parent multiplication gate. Personalise her name, pick a British English (`en-GB`) voice, switch difficulty (`Gentle 3–4`, `Confident 4–5`, `Superstar 5–6`), track progress, or enable the gentle **Sleepy Castle** session timer.

## 📱 Installing on the Galaxy Tab S9 FE (Full-Screen Offline App)

### Option A: Quick Local Wi-Fi Test (from your PC)
1. Start the server on your PC:
   ```bash
   cd C:\Users\danst\princess-palace
   npm run preview
   ```
2. Note the **Network URL** shown (e.g. `http://192.168.1.42:4173`) and open it in **Chrome** on the Galaxy Tab S9 FE (on the same Wi-Fi).

### Option B: Permanent Free Hosting for Full Offline PWA Install (Recommended)
Android Chrome enables full **"Install App" / offline mode** over HTTPS. You can deploy the `dist/` folder for free in ~30 seconds:
- Drag-and-drop `C:\Users\danst\princess-palace\dist` onto **Netlify Drop** (`https://app.netlify.com/drop`) or **Cloudflare Pages** / **GitHub Pages**.
- Open the HTTPS link in **Chrome** on the Galaxy Tab S9 FE.
- Tap the **⋮ menu** → **Add to Home screen** → **Install**.
- It now launches **full-screen with no browser bar** and works **100% offline** (even on car journeys or flights)!
