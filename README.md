# Hybrid Interactive Portfolio

Portfolio starter built with Next.js 16, React 19, GSAP, Framer Motion, and Lenis.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally
1. Extract the ZIP.
2. Open the extracted folder in VS Code.
3. Open the terminal in the project folder.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open http://localhost:3000

## Production build
```bash
npm run build
npm run start
```

## Personalize the portfolio
- Edit profile, skills, education, and contact details in `app/page.tsx`.
- Update project descriptions and highlights in `app/data/projects.ts`.
- Update certificate details in `app/data/certificates.ts`.
- Project cards, organization documentation, and certificate cards open detail pages within the site. Individual project screenshots, event photos, and certificate images are extracted from the source portfolio and stored in `public/docs/images/`.

## Animation notes
- GSAP + ScrollTrigger: reveal and pinned project showcase.
- Framer Motion: page entrance and micro-interactions.
- Lenis: smooth scrolling.
- The site respects `prefers-reduced-motion` for users who request reduced motion.

No environment variables or external API keys are required.
