# Makhzany Project Guidelines

1. **Styling & CSS**: 
   - STRICTLY use Vanilla CSS (CSS Modules or global CSS). 
   - DO NOT use TailwindCSS under any circumstances.
   - Design Aesthetic: Premium Dark Mode with Glassmorphism (translucency, backdrop-blur), gradients (violet/cyan), and micro-animations.

2. **Language & UI**:
   - Primary language is Arabic (RTL) using Cairo font.
   - Ensure Logical CSS properties (e.g., `margin-inline-start`) are used instead of physical ones (`margin-left`) for easy LTR toggling.
   - Currency: Egyptian Pound (EGP / ج.م).
   - Use Lucide React for icons.

3. **Database**:
   - SQLite using Prisma.
   - The database file is strictly located outside the workspace at `D:/inventory-data/makhzany.db`.
   - Use Decimal for all quantities and money fields to ensure exact FIFO calculations.

4. **Architecture**:
   - Next.js 16+ App Router with Server Actions.
   - Authentication via `jose` (JWT in HttpOnly cookies), NOT NextAuth.
