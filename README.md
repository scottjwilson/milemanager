# MileTrack — Gig Driver Mileage Manager

A sleek, mobile-first SvelteKit app for gig drivers to track trips, earnings, and mileage across DoorDash, Uber, Walmart Spark, and Roadie.

![MileTrack Screenshot](screenshot.png)

## Features

- **🚗 Trip Logging** — Record start/end times, payment, mileage, and which app you used
- **📊 Dashboard Stats** — See total earnings, miles driven, and average $/mile at a glance
- **📱 App-Specific Analytics** — Compare performance across DoorDash, Uber, Walmart Spark, and Roadie
- **💰 Tax Deduction Calculator** — Automatically calculates IRS standard mileage deduction
- **🌙 Dark Theme** — Easy on the eyes during night driving
- **💾 Local Storage** — Data persists in your browser (no account needed)

## Supported Gig Apps

- **DoorDash** (red)
- **Uber** (white/black)
- **Walmart Spark** (blue)
- **Roadie** (green)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone or download the project
cd mileage-manager

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
mileage-manager/
├── src/
│   ├── app.css          # Global styles
│   ├── app.html         # HTML template
│   ├── lib/
│   │   ├── stores.ts    # Svelte stores & types
│   │   └── utils.ts     # Helper functions
│   └── routes/
│       ├── +layout.svelte
│       └── +page.svelte # Main app page
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

## How to Use

1. **Log a Trip** — Click "Log New Trip" and enter:
   - Date
   - Which app (DoorDash, Uber, Walmart Spark, Roadie)
   - Start time (use "Now" button for current time)
   - End time
   - Payment received
   - Miles driven

2. **View Trip History** — See all your trips with earnings per mile calculated automatically

3. **Filter by App** — Click app pills to filter trips by platform

4. **Analytics Tab** — View performance breakdown by app and your estimated IRS tax deduction

## Data Storage

All data is stored locally in your browser's localStorage. No data is sent to any server. To clear all data, you can use browser developer tools or the `trips.clearAll()` function.

## Customization

### Adding More Apps

Edit `src/lib/stores.ts`:

```typescript
export type GigApp = 'doordash' | 'uber' | 'walmart_spark' | 'roadie' | 'your_new_app';

export const appColors: Record<GigApp, string> = {
	// ... existing
	your_new_app: '#HEX_COLOR'
};

export const appNames: Record<GigApp, string> = {
	// ... existing
	your_new_app: 'Display Name'
};
```

### Changing IRS Mileage Rate

Update the rate in `+page.svelte` (search for `0.67`):

```svelte
<p class="deduction-note">Based on 2024 IRS standard mileage rate of $0.67/mile</p>
<div class="deduction-amount">
	{formatCurrency($stats.totalMileage * 0.67)}
</div>
```

## Tech Stack

- **SvelteKit** — Full-stack framework
- **TypeScript** — Type safety
- **Svelte Stores** — State management
- **CSS Variables** — Theming
- **localStorage** — Data persistence

## License

MIT — Use freely for your gig driving needs!
