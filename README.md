# Apni Dukaan — Offline PWA (Step 2 Build)

CDN (`tailwindcss`, `unpkg`, `babel`) hata diya gaya hai. Ab ye ek proper **Vite + React + Tailwind + Offline PWA** project hai jo bina internet ke bhi phone par app ki tarah install hokar chalega.

## Local Run Kaise Karein
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## GitHub Pages (`Apani-Dukan` repo) par Deploy Kaise Karein
1. Is folder ki saari files (including `.github/workflows/deploy.yml`) apne `Apani-Dukan` GitHub repo ke `main` branch mein push karein.
2. GitHub repo mein **Settings → Pages → Build and deployment → Source** ko **GitHub Actions** par set karein.
3. Har push par app automatically build hokar live ho jayegi — aur Android Chrome par **"Install App"** button aur full offline mode chal jayega.
