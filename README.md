# Gomplast Lucky Draw

Build a polished, production-ready single-page web app called “Gomplast Lucky Draw” for a company dinner prize raffle tomorrow. It will be used live on a laptop connected to a projector. All UI copy must be in Spanish.

CORE EXPERIENCE
- Fewer than 20 participants. The organizer will paste/type names manually.
- Initial setup screen: Gomplast branding, clear heading “Sorteo de Navidad” (keep wording easy to edit), a large multiline textarea with one participant name per line, and a prominent “Preparar sorteo” button. Validate at least 2 non-empty names; trim whitespace and ignore blank lines. Prevent duplicate names case-insensitively and explain duplicates clearly.
- Main draw screen: large, visually striking spinning wheel centered and sized for projector viewing. Each participant gets one equal-sized segment. Use festive but tasteful colors (Gomplast dark blue #2C3E6B, light blue #5FBCF0, orange #E8760A, plus complementary festive accent colors). Ensure labels are high contrast, readable, correctly oriented as much as possible, and never clipped. Add a fixed pointer at the top. Add subtle festive decorative details, not clutter.
- Main CTA “GIRAR RULETA”. On click, animate a convincing spin with several rotations and a smooth deceleration. The pointer must land on the exact participant selected by the app; do not let the visual wheel and winner disagree. Use a robust angle calculation and lock the button during the spin to prevent double clicks.
- When the wheel stops, show a special winner screen/modal overlay: huge readable winner name, “¡ENHORABUENA!”, tasteful confetti animation and a clear “Siguiente sorteo” action. Also show remaining participant count. The winner must be removed from the active wheel immediately after the spin resolves, so they cannot win again. Keep a separate visible winner history/list so the organizer can see who has already won.
- After dismissing the winner screen, show the updated wheel and allow the next draw. When no participants remain, show a clear “Sorteo completado” state and the list of winners.
- Include a small “Editar participantes” control to return to participant editing without losing the winner history; clearly warn if changing the active list. Include a “Reiniciar sorteo” control with a confirmation step that restores the original participant list and clears winners.
- Add a “Pantalla completa” button using the browser Fullscreen API, with graceful fallback if unsupported.
- Persist the participant list, remaining participants, and winner history in localStorage so a refresh does not lose progress on the same laptop. Include safe handling if localStorage is unavailable.
- Add an unobtrusive “Volver a configuración”/edit flow. Do not require sign-in, a database, external APIs, or any account. This is a one-event lightweight tool.

VISUAL DESIGN
- Festive, energetic, premium event aesthetic. Gomplast corporate identity should remain recognizable: dark navy #2C3E6B, sky blue #5FBCF0, orange #E8760A, white. Use a dark navy background with soft gradients/glows, elegant typography, subtle sparkle/confetti motifs, and clear high-contrast controls. Make it feel like a custom company event experience, not a generic admin dashboard.
- Add a simple text-based GOMPLAST wordmark (do not invent or approximate a logo asset). Small subtitle “CENA DE EMPRESA”.
- Responsive for laptop/projector and mobile, but optimize first for 16:9 desktop presentation. Large type and generous spacing.
- Keep the interface in Spanish. Avoid fake participant names or preloaded sample names; start with an empty setup textarea and placeholder examples only as placeholder text.
- Accessibility: keyboard-operable controls, visible focus states, reduced-motion support, readable contrast.

TECHNICAL QUALITY
- Use the existing default Lovable stack. Implement wheel rendering and animation reliably (SVG or canvas). Keep all raffle state client-side. Use TypeScript types and clean component structure.
- Test edge cases: 2 participants, 1 remaining participant, long names, duplicate names, blank lines, rapid repeated clicks, refresh during/after a draw, reset and completion.
- Do not use a backend/database. Ensure no participant is accidentally selected twice.
- Make the finished app immediately usable after publishing; include concise inline instructions on the setup screen.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/885ab996-eabd-40a7-8496-b947c7bc0184).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
