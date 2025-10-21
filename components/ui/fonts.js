/**
 * Font configuration for Sound-Link app
 * 
 * Available fonts:
 * - InstrumentSerif-Regular: For headings and emphasis
 * - InstrumentSerif-Italic: For italic headings and emphasis
 * - Inter-VariableFont: For body text and UI elements
 * - Inter-Italic-Variable: For italic body text
 */

export const Fonts = {
  // Instrument Serif fonts for headings - trying different naming conventions
  heading: {
    regular: 'InstrumentSerif-Regular',
    italic: 'InstrumentSerif-Italic',
    // Alternative names if the above don't work:
    regularAlt: 'InstrumentSerif',
    italicAlt: 'Instrument Serif Italic',
  },
  
  // Inter fonts for body text
  body: {
    regular: 'Inter-VariableFont',
    italic: 'Inter-Italic-Variable',
    // Alternative names:
    regularAlt: 'Inter',
    italicAlt: 'Inter Variable',
  },
};

// Font sizes
export const FontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
};

// Font weights (for variable fonts)
export const FontWeights = {
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};
