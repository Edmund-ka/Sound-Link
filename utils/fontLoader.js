import * as Font from 'expo-font';

export async function loadCustomFonts() {
  try {
    await Font.loadAsync({
      'InstrumentSerif-Regular': require('../assets/fonts/InstrumentSerif-Regular.ttf'),
      'InstrumentSerif-Italic': require('../assets/fonts/InstrumentSerif-Italic.ttf'),
      'Inter-VariableFont': require('../assets/fonts/Inter-VariableFont.ttf'),
      'Inter-Italic-Variable': require('../assets/fonts/Inter-Italic-Variable.ttf'),
    });
    console.log('Custom fonts loaded successfully');
  } catch (error) {
    console.error('Error loading custom fonts:', error);
  }
}

// Alternative font family names to try
export const FontFamilyNames = {
  instrumentSerif: {
    regular: 'InstrumentSerif-Regular',
    italic: 'InstrumentSerif-Italic',
    // Try these alternatives if the above don't work:
    alternatives: [
      'InstrumentSerif',
      'Instrument Serif',
      'InstrumentSerif_Italic',
      'Instrument Serif Italic',
    ]
  },
  inter: {
    regular: 'Inter-VariableFont',
    italic: 'Inter-Italic-Variable',
    alternatives: [
      'Inter',
      'Inter Variable',
      'InterVariable',
    ]
  }
};
