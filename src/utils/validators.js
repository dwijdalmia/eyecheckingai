export const validators = {
  validateAge: (age) => {
    if (!age) return { valid: false, message: "Age is required" };
    const ageNum = parseInt(age);
    if (isNaN(ageNum)) return { valid: false, message: "Age must be a number" };
    if (ageNum < 1 || ageNum > 120) return { valid: false, message: "Age must be between 1 and 120" };
    return { valid: true };
  },

  validateEyeSelection: (eye) => {
    if (!eye) return { valid: false, message: "Please select an eye" };
    if (!['OD', 'OS', 'both'].includes(eye)) {
      return { valid: false, message: "Invalid eye selection" };
    }
    return { valid: true };
  },

  validateImage: (file) => {
    if (!file) return { valid: false, message: "No image selected" };
    
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return { valid: false, message: "Image must be JPG, PNG, or WebP" };
    }
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return { valid: false, message: "Image must be less than 10MB" };
    }
    
    return { valid: true };
  },

  validatePrescription: (prescription) => {
    const errors = {};
    
    if (prescription.sphere) {
      const sph = parseFloat(prescription.sphere);
      if (isNaN(sph) || sph < -20 || sph > 20) {
        errors.sphere = "Sphere must be between -20 and +20";
      }
    }
    
    if (prescription.cylinder) {
      const cyl = parseFloat(prescription.cylinder);
      if (isNaN(cyl) || cyl < -10 || cyl > 10) {
        errors.cylinder = "Cylinder must be between -10 and +10";
      }
    }
    
    if (prescription.axis) {
      const axis = parseInt(prescription.axis);
      if (isNaN(axis) || axis < 0 || axis > 180) {
        errors.axis = "Axis must be between 0 and 180";
      }
    }
    
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }
};