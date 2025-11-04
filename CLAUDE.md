# Adrenal Washout Calculator — Astro

## About

An educational project demonstrating Astro's ability to create **academic-style interactive documents** that blend rich clinical content with interactive tools.

This medical calculator helps radiologists differentiate benign adenomas from other adrenal masses using CT washout analysis (APW and RPW calculations).

## Features

- **Interactive Calculator** (React) - Real-time APW/RPW calculations with validation and sample cases
- **Clinical Content** (Astro) - Educational sections covering background, formulas, and interpretation guidelines
- **Responsive Design** - Desktop sticky sidebar, mobile stacked layout
- **TypeScript** - Type-safe calculation logic with comprehensive validation
- **Tailwind CSS** - Professional medical UI with color-coded results

## Tech Stack

- Astro 5.15.3 (Islands architecture)
- React 19.2.0 (Calculator component)
- TypeScript (Strict mode)
- Tailwind CSS 4.x (Vite plugin)

## Project Structure

```
src/
├── lib/                    # TypeScript logic (calculations, types, validation)
├── components/
│   ├── calculator/         # React interactive components
│   └── sections/           # Astro static content sections
├── layouts/               # Base layout with metadata
└── pages/                 # Main index page
```

## Development

```bash
npm run dev     # Start dev server at http://localhost:4321
npm run build   # Build for production
```

## Clinical Reference

APW threshold: >60% suggests benign adenoma (Sensitivity: 86-88%, Specificity: 92-96%)
RPW threshold: >40% suggests benign adenoma (Sensitivity: 82-84%, Specificity: 92-93%) 