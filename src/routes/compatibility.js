import express from 'express';
import auth from '../middleware/auth.js';

const router = express.Router();

// Compatibility matrix for zodiac signs
const compatibilityMatrix = {
  'Aries': { 'Leo': 95, 'Sagittarius': 90, 'Gemini': 85, 'Aquarius': 80, 'Libra': 75, 'Aries': 70, 'Cancer': 45, 'Capricorn': 40, 'Virgo': 35, 'Scorpio': 30, 'Pisces': 25, 'Taurus': 20 },
  'Taurus': { 'Virgo': 95, 'Capricorn': 90, 'Cancer': 85, 'Pisces': 80, 'Scorpio': 75, 'Taurus': 70, 'Leo': 45, 'Aquarius': 40, 'Gemini': 35, 'Sagittarius': 30, 'Aries': 25, 'Libra': 20 },
  'Gemini': { 'Libra': 95, 'Aquarius': 90, 'Aries': 85, 'Leo': 80, 'Sagittarius': 75, 'Gemini': 70, 'Virgo': 45, 'Pisces': 40, 'Taurus': 35, 'Scorpio': 30, 'Capricorn': 25, 'Cancer': 20 },
  'Cancer': { 'Scorpio': 95, 'Pisces': 90, 'Taurus': 85, 'Virgo': 80, 'Capricorn': 75, 'Cancer': 70, 'Libra': 45, 'Aries': 40, 'Sagittarius': 35, 'Gemini': 30, 'Aquarius': 25, 'Leo': 20 },
  'Leo': { 'Aries': 95, 'Sagittarius': 90, 'Gemini': 85, 'Libra': 80, 'Aquarius': 75, 'Leo': 70, 'Scorpio': 45, 'Taurus': 40, 'Cancer': 35, 'Virgo': 30, 'Capricorn': 25, 'Pisces': 20 },
  'Virgo': { 'Taurus': 95, 'Capricorn': 90, 'Cancer': 85, 'Scorpio': 80, 'Pisces': 75, 'Virgo': 70, 'Sagittarius': 45, 'Gemini': 40, 'Leo': 35, 'Aries': 30, 'Libra': 25, 'Aquarius': 20 },
  'Libra': { 'Gemini': 95, 'Aquarius': 90, 'Leo': 85, 'Sagittarius': 80, 'Aries': 75, 'Libra': 70, 'Capricorn': 45, 'Cancer': 40, 'Virgo': 35, 'Scorpio': 30, 'Pisces': 25, 'Taurus': 20 },
  'Scorpio': { 'Cancer': 95, 'Pisces': 90, 'Virgo': 85, 'Capricorn': 80, 'Taurus': 75, 'Scorpio': 70, 'Aquarius': 45, 'Leo': 40, 'Aries': 35, 'Libra': 30, 'Gemini': 25, 'Sagittarius': 20 },
  'Sagittarius': { 'Leo': 95, 'Aries': 90, 'Libra': 85, 'Aquarius': 80, 'Gemini': 75, 'Sagittarius': 70, 'Pisces': 45, 'Virgo': 40, 'Scorpio': 35, 'Cancer': 30, 'Taurus': 25, 'Capricorn': 20 },
  'Capricorn': { 'Virgo': 95, 'Taurus': 90, 'Scorpio': 85, 'Pisces': 80, 'Cancer': 75, 'Capricorn': 70, 'Aries': 45, 'Libra': 40, 'Gemini': 35, 'Leo': 30, 'Sagittarius': 25, 'Aquarius': 20 },
  'Aquarius': { 'Libra': 95, 'Gemini': 90, 'Sagittarius': 85, 'Aries': 80, 'Leo': 75, 'Aquarius': 70, 'Taurus': 45, 'Scorpio': 40, 'Cancer': 35, 'Virgo': 30, 'Capricorn': 25, 'Pisces': 20 },
  'Pisces': { 'Scorpio': 95, 'Cancer': 90, 'Capricorn': 85, 'Taurus': 80, 'Virgo': 75, 'Pisces': 70, 'Gemini': 45, 'Sagittarius': 40, 'Leo': 35, 'Aries': 30, 'Libra': 25, 'Aquarius': 20 }
};

// Check compatibility between two zodiac signs
router.post('/check', auth, async (req, res) => {
  try {
    const { zodiac1, zodiac2 } = req.body;
    
    if (!zodiac1 || !zodiac2) {
      return res.status(400).json({
        success: false,
        message: 'Both zodiac signs are required'
      });
    }
    
    const compatibility = compatibilityMatrix[zodiac1]?.[zodiac2] || 50;
    
    let compatibilityLevel = '';
    let description = '';
    
    if (compatibility >= 80) {
      compatibilityLevel = 'Excellent';
      description = 'A perfect cosmic match! Your energies align beautifully.';
    } else if (compatibility >= 60) {
      compatibilityLevel = 'Good';
      description = 'Strong potential for harmony with some adjustments.';
    } else if (compatibility >= 40) {
      compatibilityLevel = 'Moderate';
      description = 'Challenges exist, but understanding can lead to growth.';
    } else {
      compatibilityLevel = 'Challenging';
      description = 'Opposite energies that require patience and compromise.';
    }
    
    res.json({
      success: true,
      data: {
        zodiac1,
        zodiac2,
        compatibility_score: compatibility,
        compatibility_level: compatibilityLevel,
        description,
        analysis: {
          love_compatibility: Math.max(compatibility - 5, 0),
          friendship_compatibility: Math.min(compatibility + 10, 100),
          business_compatibility: Math.max(compatibility - 10, 0)
        },
        advice: getCompatibilityAdvice(zodiac1, zodiac2, compatibility),
        generated_by: 'MyNaksh Compatibility Engine'
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating compatibility',
      error: error.message
    });
  }
});

function getCompatibilityAdvice(zodiac1, zodiac2, score) {
  if (score >= 80) {
    return `${zodiac1} and ${zodiac2} create a harmonious bond. Focus on shared goals and celebrate your natural understanding.`;
  } else if (score >= 60) {
    return `${zodiac1} and ${zodiac2} can build a strong relationship through open communication and mutual respect.`;
  } else if (score >= 40) {
    return `${zodiac1} and ${zodiac2} need patience and compromise. Focus on understanding each other's perspectives.`;
  } else {
    return `${zodiac1} and ${zodiac2} have different energies. Success requires significant effort and acceptance of differences.`;
  }
}

export default router;
