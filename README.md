# BossForge: Bloodbound
**Play live:** [https://bossforge.netlify.app](https://bossforge.netlify.app)
BossForge: Bloodbound is a 2D top-down boss survival game built using React, JavaScript, and HTML5 Canvas.

The objective is to defeat the Blood Sovereign while surviving its attacks and the enemies that spawn throughout the fight.

## Gameplay

- Move around the arena and dodge incoming attacks.
- Aim and shoot projectiles at the boss and other enemies.
- Use dash to avoid damage.
- Defeat smaller enemies to collect Blood Essence.
- Spend Blood Essence at the altar to unlock upgrades.
- Defeat the boss to win.

## Controls

| Key / Input | Action |
|---|---|
| W, A, S, D | Move |
| Space | Dash |
| Mouse | Aim |
| Left Mouse Button | Shoot |

## Upgrades

Blood Essence can be spent on three upgrades:

- **Bloodlust:** Restore health when defeating enemies.
- **Overdrive:** Increase firing rate.
- **Piercing Soul:** Allow projectiles to pass through multiple enemies.

## Built With

- React
- JavaScript
- HTML5 Canvas
- Tailwind CSS
- Vite

## Running Locally

Make sure Node.js and npm are installed.

1. Clone the repository:

   ```bash
   git clone https://github.com/harshitkhanal/bossforge.git
   ```

2. Navigate to the project directory:

   ```bash
   cd BossForge
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL provided by Vite in your browser.

## Build

To create a production build:

```bash
npm run build
```

The generated files will be available in the `dist` directory.