export const colors = {
  // Background gradients
  background: {
    dark: '#0a0a1a',
    medium: '#0d1030',
    light: '#151540',
  },
  
  // Nebula colors
  nebula: {
    purple: '#6b21a8',
    blue: '#1e40af',
    pink: '#be185d',
    cyan: '#0891b2',
    violet: '#7c3aed',
  },
  
  // Star colors (for alters)
  stars: {
    white: '#ffffff',
    gold: '#fbbf24',
    blue: '#60a5fa',
    purple: '#a78bfa',
    pink: '#f472b6',
    green: '#34d399',
    orange: '#fb923c',
    red: '#f87171',
    cyan: '#22d3d1',
    lavender: '#c4b5fd',
  },
  
  // UI colors
  text: {
    primary: '#ffffff',
    secondary: '#a1a1aa',
    muted: '#71717a',
  },
  
  accent: {
    primary: '#8b5cf6',
    secondary: '#06b6d4',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
  },
  
  // Weather/mood colors
  weather: {
    clear: '#60a5fa',
    cloudy: '#9ca3af',
    fog: '#6b7280',
    storm: '#4b5563',
    aurora: '#a78bfa',
  },
  
  // Card/surface colors
  surface: {
    card: 'rgba(255, 255, 255, 0.05)',
    cardHover: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.1)',
  },
};

export const starColorOptions = [
  { name: 'White', value: colors.stars.white },
  { name: 'Gold', value: colors.stars.gold },
  { name: 'Blue', value: colors.stars.blue },
  { name: 'Purple', value: colors.stars.purple },
  { name: 'Pink', value: colors.stars.pink },
  { name: 'Green', value: colors.stars.green },
  { name: 'Orange', value: colors.stars.orange },
  { name: 'Red', value: colors.stars.red },
  { name: 'Cyan', value: colors.stars.cyan },
  { name: 'Lavender', value: colors.stars.lavender },
];

export const moodOptions = [
  { name: 'Clear Skies', value: 'clear', icon: 'sunny' },
  { name: 'Cloudy', value: 'cloudy', icon: 'cloud' },
  { name: 'Foggy', value: 'fog', icon: 'cloudy' },
  { name: 'Stormy', value: 'storm', icon: 'thunderstorm' },
  { name: 'Aurora', value: 'aurora', icon: 'sparkles' },
];
