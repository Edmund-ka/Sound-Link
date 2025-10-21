/**
 * Universal Color System for Sound-Link App
 * 
 * This file contains all the colors used throughout the application
 * for consistent theming and styling.
 */

export const Colors = {
  // Primary gradient colors (3-color linear gradient)
  gradient: {
    primary: ['#0F0C39', '#20244E', '#24243E'],
    gradientStart: '#0F0C39',    // Dark Blue
    gradientMiddle: '#20244E',   // Medium Blue  
    gradientEnd: '#24243E',      // Dark Purple
  },

  // Secondary color
  secondary: '#9B65E2',          // Purple

  // Common colors
  common: {
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
  },

  // Semantic colors
  semantic: {
    success: '#10B981',
    warning: '#F59E0B', 
    error: '#EF4444',
    info: '#3B82F6',
  },

  // Neutral grays
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};
