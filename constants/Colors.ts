/**
 * Universal Colors for Sound-Link App
 * 
 * This file contains all the colors used throughout the application.
 * Import and use these colors to maintain consistency across the app.
 */

export const Colors = {
  // Gradient Colors (Primary)
  gradient: {
    primary: ['#0F0C39', '#20244E', '#24243E'],
    // Individual gradient colors for specific use cases
    gradientStart: '#0F0C39',
    gradientMiddle: '#20244E', 
    gradientEnd: '#24243E',
  },
  
  // Secondary Color
  secondary: '#9B65E2',
  
  // Common colors that might be useful
  common: {
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
  },
} as const;

// Type for better TypeScript support
export type ColorType = typeof Colors;
