# Video Editor Portfolio - Bruno Simon Style Loading

A minimal, elegant loading page inspired by Bruno Simon's website.

## Features

- ⚡ **Minimal Loading Animation**: Clean percentage counter with smooth progress bar
- 🎯 **Framer Motion Animations**: Smooth, professional transitions
- 📱 **Responsive Design**: Works perfectly on all screen sizes
- 🎨 **Modern Aesthetic**: Black background with white accents
- ⚙️ **Realistic Loading**: Random increments for authentic loading feel

## Tech Stack

- React 18
- Vite
- Framer Motion (animations)
- TailwindCSS (styling)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Customization

### Adjusting Loading Speed

In `src/components/LoadingScreen.jsx`, modify the interval timing:

```jsx
const interval = setInterval(() => {
  // Adjust increment for faster/slower loading
  const increment = Math.random() * 3 + 1
  return Math.min(prev + increment, 100)
}, 100) // Change interval duration (milliseconds)
```

### Customizing Text

Update the text in `src/components/MainContent.jsx`:

```jsx
<h1>YOUR NAME</h1>
<p>YOUR TITLE</p>
```

### Modifying Animations

All animations use Framer Motion. You can adjust:
- Duration
- Delay
- Easing functions
- Initial/animate states

## Components

- **LoadingScreen**: Minimal loading screen with percentage counter
- **MainContent**: Main portfolio landing page
- **App**: Main app component with AnimatePresence for transitions

## Design Philosophy

This loading page follows Bruno Simon's minimalist approach:
- Clean, centered layout
- Large, bold typography
- Subtle animations
- Black and white color scheme
- Focus on content, not decoration

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## License

MIT

---

**Created for Sharvana Kotha - Video Editor Portfolio**
