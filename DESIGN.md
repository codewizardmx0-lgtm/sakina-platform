# Sakina Platform — Design System (`DESIGN.md`)

## 1. Visual Identity & Audience Alignment
- **Domain:** Mental Health & Psychological Support Platform (منصة سكينة).
- **Target Users:** Inclusive of **both genders** (men & women).
- **Aesthetic Tone:** Soft Botanical Sage + Muted Lavender Elegance — refined, serene, warm, uncluttered, and emotionally reassuring.

## 2. Color Tokens
- **Canvas (`cream`):**
  - `cream-50`: `#FAF8F5` (Primary Warm Pearl Background)
  - `cream-100`: `#F3EFEA` (Soft Section Surface)
  - `cream-200`: `#E6DFD3` (Subtle Borders & Dividers)
- **Primary Botanical Sage (`sakina`):**
  - `sakina-50`: `#F2F7F5`
  - `sakina-100`: `#E2EFEA`
  - `sakina-500`: `#2A9D8F`
  - `sakina-600`: `#1D6F63`
  - `sakina-700`: `#1B4D3E` (Primary Action / Headings)
  - `sakina-800`: `#153D31` (Deep Executive Accent)
- **Secondary Soft Lavender (`lavender`):**
  - `lavender-50`: `#F6F3FA`
  - `lavender-100`: `#EBE4F4`
  - `lavender-200`: `#D6C9E9`
  - `lavender-500`: `#7C63A6`
  - `lavender-600`: `#654D8E` (Wellness Badges, Secondary Accents, Gradients)
  - `lavender-700`: `#4F3A73`

## 3. Typography (RTL Arabic)
- **Headings:** `'IBM Plex Sans Arabic'`, `'Tajawal'`, sans-serif (`font-extrabold` / `tracking-tight`)
- **Body:** `'Tajawal'`, sans-serif (`leading-relaxed`)

## 4. Living UI & Interaction Rules
- **Icons:** Strictly crisp `lucide-react` vector icons (`strokeWidth={1.65}`), replacing heavy emojis.
- **Motion:** Subtle `framer-motion` transitions (`duration: 0.25–0.4s`, `easeOut`), staggered card entrances, gentle tactile tap feedback (`active:scale-[0.98]`).
- **Notifications:** Stacked RTL-friendly `sonner` toasts.
- **Charts:** Interactive `recharts` responsive charts with custom soft tooltips.
- **Mobile Modals:** Smooth bottom sheet drawers (`vaul`) on mobile screens where appropriate.
