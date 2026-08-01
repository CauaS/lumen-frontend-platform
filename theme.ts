export const themeConfig = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Cinzel', 'serif'],
      },
      colors: {
        biblical: {
          orange: '#FF6500',
          main: 'var(--bg-main)',
          card: 'var(--bg-card)',
          text: 'var(--text-main)',
          muted: 'var(--text-muted)',
          border: 'var(--border-color)',
          highlight: 'var(--bg-highlight)',
          darkoverlay: 'var(--bg-overlay)',
        },
      },
    },
  },
}

const globalCss = `
  :root {
    /* Light Theme (Parchment) */
    --bg-main: #FDFBF7;
    --bg-card: #FFFFFF;
    --text-main: #0B192C;
    --text-muted: #6B7280;
    --border-color: #E5E7EB;
    --bg-highlight: #F3F4F6;
    --bg-overlay: rgba(255, 255, 255, 0.9);
  }
  
  .dark {
    /* Dark Theme (Deep Blue) */
    --bg-main: #0B192C;
    --bg-card: #1E3E62;
    --text-main: #F9FAFB;
    --text-muted: #9CA3AF;
    --border-color: rgba(255, 255, 255, 0.1);
    --bg-highlight: rgba(255, 255, 255, 0.05);
    --bg-overlay: rgba(0, 0, 0, 0.9);
  }

  /* Desktop Glass Effect (Resolution > Mobile) */
  @media (min-width: 768px) {
    /* Apply specific glass styles requested by user */
    .bg-biblical-card {
      background: rgba(255, 255, 255, 0.4) !important; /* Adjusted for visibility on light bg */
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
      border: 1px solid rgba(255, 255, 255, 0.3) !important;
    }

    /* Dark mode adjustment to keep text readable while maintaining glass effect */
    .dark .bg-biblical-card {
      background: rgba(255, 255, 255, 0.05) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3); /* Slightly stronger shadow for depth in dark mode */
    }
  }

  body {
    background-color: var(--bg-main);
    color: var(--text-main);
    transition: background-color 0.3s, color 0.3s;
    /* Subtle radial gradient to provide depth for the glass effect */
    background-image: radial-gradient(circle at 50% 0%, var(--bg-highlight) 0%, transparent 70%);
    background-attachment: fixed;
  }
  
  .text-shadow-lg {
    text-shadow: 0 4px 8px rgba(0,0,0,0.5);
  }
`

export const initializeTheme = () => {
  // 1. Inject Tailwind Config
  // @ts-ignore
  if (window.tailwind) {
    // @ts-ignore
    window.tailwind.config = themeConfig
  } else {
    // Pre-set config if tailwind loads later
    // @ts-ignore
    window.tailwind = { config: themeConfig }
  }

  // 2. Inject CSS Variables
  const styleTag = document.createElement('style')
  styleTag.id = 'biblical-theme-styles'
  styleTag.innerHTML = globalCss
  document.head.appendChild(styleTag)
}
