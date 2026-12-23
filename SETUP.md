# Portfolio setup

Stack: Next.js 16, Bun, Tailwind CSS v4, Motion, Lenis, React Bits.

## 1. Install Bun

- Windows (PowerShell): `powershell -c "irm bun.sh/install.ps1 | iex"`
- macOS / Linux: `curl -fsSL https://bun.com/install | bash`

Restart the terminal, then check with `bun -v`.

## 2. Generate the project

```bash
bunx create-next-app@16 portfolio --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-bun --yes
cd portfolio
bun add motion@15 lenis@1 ogl@1 @emailjs/browser@5 @fontsource-variable/inter@5 @fontsource-variable/space-grotesk@5
```

## 3. Add the site files

Extract the zip into the `portfolio` folder and overwrite when asked.

```
app/         layout.tsx, page.tsx, playground/page.tsx, not-found.tsx, globals.css, favicon.ico
components/  Journey, BlackHole, Fall, Level, Hud, Patches, Voyage, Skills, Wake, Dish, Deck, Starfield, DigitPad, SnakeGame, Nav, Hero, About, Work, Experience, Contact, Reveal
             BlurText, CountUp (from React Bits, unedited)
lib/         content.ts (all text and links), digits.ts, snake.ts
scripts/     train_digits.py (retrains the digit model)
public/      resume.pdf, models/, certificates/
```

If you extracted an earlier zip, delete `components/Playground.tsx`.

## 4. Run

```bash
bun --bun run dev                      # http://localhost:3000
bun --bun run build && bun --bun run start
```

`--bun` makes Next.js run on the Bun runtime instead of Node.

## 5. Deploy

Push to GitHub and import the repository in Vercel. It detects Next.js and Bun from `bun.lock`.

## Before publishing

- `lib/content.ts`: add your email, confirm the internship dates and every number.
- `public/resume.pdf`: replace if you have a newer one.
- Send one test message from the contact form. If it fails, check the allowed domains in your EmailJS dashboard.

`bun run lint` reports a few errors inside the React Bits files. They do not affect the build.

## Swapping the snake model

Replace `public/models/q_table.json`. It must use the same state keys and the board rules at the top of `lib/snake.ts`.
