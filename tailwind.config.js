/** @type {import('tailwindcss').Config} */

const withOpacityValue = (variable) => {
  return ({ opacityValue } = {}) => {
    if (opacityValue === undefined) {
      return `hsl(var(${variable}))`
    }
    return `hsl(var(${variable}) / ${opacityValue})`
  }
}

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: withOpacityValue('--background'),
        foreground: withOpacityValue('--foreground'),
        card: withOpacityValue('--card'),
        'card-foreground': withOpacityValue('--card-foreground'),
        border: withOpacityValue('--border'),
        muted: withOpacityValue('--muted'),
        'muted-foreground': withOpacityValue('--muted-foreground'),
        primary: withOpacityValue('--primary'),
        'primary-foreground': withOpacityValue('--primary-foreground'),
      },
    },
  },
  plugins: [require('tw-animate-css')],
}


