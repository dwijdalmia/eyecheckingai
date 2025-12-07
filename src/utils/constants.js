export const APP_CONSTANTS = {
  API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  APP_VERSION: '2.0.0',
  MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  DEFAULT_AGE: 30,
  EYE_OPTIONS: [
    { value: 'OD', label: 'Right Eye (OD)' },
    { value: 'OS', label: 'Left Eye (OS)' },
    { value: 'both', label: 'Both Eyes' }
  ],
  DEFECT_SEVERITY_COLORS: {
    'Very Mild': '#10b981',
    'Mild': '#22c55e',
    'Moderate': '#f59e0b',
    'High': '#f97316',
    'Very High': '#ef4444',
    'Age-related': '#8b5cf6'
  },
  REMEDY_PRIORITY: {
    'high': { color: '#ef4444', label: 'High Priority' },
    'medium': { color: '#f59e0b', label: 'Medium Priority' },
    'low': { color: '#10b981', label: 'Low Priority' }
  }
};

export const DEFECT_DESCRIPTIONS = {
  'Myopia': 'Nearsightedness - difficulty seeing distant objects clearly.',
  'Hyperopia': 'Farsightedness - difficulty seeing near objects clearly.',
  'Astigmatism': 'Irregular corneal shape causing blurred vision at all distances.',
  'Presbyopia': 'Age-related loss of near focusing ability, usually after age 40.',
  'Dry Eye Syndrome': 'Insufficient tear production or poor tear quality.',
  'Cataract': 'Clouding of the eye\'s natural lens, causing vision impairment.',
  'Glaucoma Risk': 'Risk factors for increased eye pressure damaging optic nerve.'
};

export const LENS_RECOMMENDATIONS = {
  'Standard (1.50)': 'For prescriptions under ±2.00 D',
  'Mid-index (1.60)': 'For prescriptions ±2.00 to ±4.00 D, thinner and lighter',
  'High-index (1.67+)': 'For prescriptions over ±4.00 D, much thinner and lighter'
};