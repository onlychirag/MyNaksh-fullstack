import express from 'express';
import auth from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get user profile
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    res.json({
      success: true,
      data: {
        user: {
          ...user.toObject(),
          zodiac_info: getZodiacInfo(user.zodiac),
          profile_completion: calculateProfileCompletion(user),
          account_age_days: Math.floor((Date.now() - user.createdAt) / (1000 * 60 * 60 * 24))
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Update user profile
router.put('/update', auth, async (req, res) => {
  try {
    const { name, birthTime, birthPlace, preferences } = req.body;
    const user = await User.findById(req.user._id);
    
    if (name) user.name = name;
    if (birthTime) user.birthTime = birthTime;
    if (birthPlace) user.birthPlace = birthPlace;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          zodiac: user.zodiac,
          birthTime: user.birthTime,
          birthPlace: user.birthPlace,
          preferences: user.preferences
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// Get user statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    // Import Horoscope model dynamically to avoid circular dependency
    const Horoscope = (await import('../models/Horoscope.js')).default;
    
    const totalReadings = await Horoscope.countDocuments({ user: userId });
    const thisMonthReadings = await Horoscope.countDocuments({
      user: userId,
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    });
    
    const firstReading = await Horoscope.findOne({ user: userId }).sort({ createdAt: 1 });
    const lastReading = await Horoscope.findOne({ user: userId }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: {
        reading_stats: {
          total_readings: totalReadings,
          this_month_readings: thisMonthReadings,
          account_created: user.createdAt,
          first_reading_date: firstReading?.createdAt || null,
          last_reading_date: lastReading?.createdAt || null,
          days_since_joined: Math.floor((Date.now() - user.createdAt) / (1000 * 60 * 60 * 24)),
          average_readings_per_week: totalReadings > 0 ? Math.round((totalReadings / Math.max(1, Math.floor((Date.now() - user.createdAt) / (1000 * 60 * 60 * 24 * 7)))) * 10) / 10 : 0
        },
        engagement_level: getEngagementLevel(totalReadings, user.createdAt),
        zodiac: user.zodiac,
        recommendations: getUserRecommendations(totalReadings, thisMonthReadings)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user statistics',
      error: error.message
    });
  }
});

function getZodiacInfo(zodiac) {
  const zodiacData = {
    'Aries': { element: 'Fire', ruling_planet: 'Mars', traits: ['Energetic', 'Leadership', 'Impulsive'], vedic_name: 'Mesha' },
    'Taurus': { element: 'Earth', ruling_planet: 'Venus', traits: ['Stable', 'Practical', 'Stubborn'], vedic_name: 'Vrishabha' },
    'Gemini': { element: 'Air', ruling_planet: 'Mercury', traits: ['Communicative', 'Adaptable', 'Restless'], vedic_name: 'Mithuna' },
    'Cancer': { element: 'Water', ruling_planet: 'Moon', traits: ['Emotional', 'Nurturing', 'Protective'], vedic_name: 'Karka' },
    'Leo': { element: 'Fire', ruling_planet: 'Sun', traits: ['Confident', 'Generous', 'Dramatic'], vedic_name: 'Simha' },
    'Virgo': { element: 'Earth', ruling_planet: 'Mercury', traits: ['Analytical', 'Perfectionist', 'Helpful'], vedic_name: 'Kanya' },
    'Libra': { element: 'Air', ruling_planet: 'Venus', traits: ['Diplomatic', 'Harmonious', 'Indecisive'], vedic_name: 'Tula' },
    'Scorpio': { element: 'Water', ruling_planet: 'Mars', traits: ['Intense', 'Mysterious', 'Transformative'], vedic_name: 'Vrishchika' },
    'Sagittarius': { element: 'Fire', ruling_planet: 'Jupiter', traits: ['Adventurous', 'Philosophical', 'Optimistic'], vedic_name: 'Dhanus' },
    'Capricorn': { element: 'Earth', ruling_planet: 'Saturn', traits: ['Ambitious', 'Disciplined', 'Conservative'], vedic_name: 'Makara' },
    'Aquarius': { element: 'Air', ruling_planet: 'Saturn', traits: ['Independent', 'Innovative', 'Detached'], vedic_name: 'Kumbha' },
    'Pisces': { element: 'Water', ruling_planet: 'Jupiter', traits: ['Intuitive', 'Compassionate', 'Dreamy'], vedic_name: 'Meena' }
  };
  
  return zodiacData[zodiac] || {};
}

function calculateProfileCompletion(user) {
  let completion = 50; // Base for having name, email, birthdate
  if (user.birthTime) completion += 20;
  if (user.birthPlace) completion += 20; 
  if (user.preferences && Object.keys(user.preferences).length > 0) completion += 10;
  
  return Math.min(completion, 100);
}

function getEngagementLevel(totalReadings, joinedDate) {
  const daysSinceJoined = Math.floor((Date.now() - joinedDate) / (1000 * 60 * 60 * 24));
  const readingsPerDay = totalReadings / Math.max(daysSinceJoined, 1);
  
  if (readingsPerDay >= 0.8) return 'Very High';
  if (readingsPerDay >= 0.5) return 'High';
  if (readingsPerDay >= 0.3) return 'Moderate';
  if (readingsPerDay >= 0.1) return 'Low';
  return 'Very Low';
}

function getUserRecommendations(totalReadings, thisMonthReadings) {
  const recommendations = [];
  
  if (thisMonthReadings < 5) {
    recommendations.push("Visit daily for more personalized insights");
  }
  
  if (totalReadings > 30) {
    recommendations.push("Check out compatibility features");
  }
  
  if (totalReadings > 50) {
    recommendations.push("Explore Panchang for auspicious timings");
  }
  
  recommendations.push("Share MyNaksh with friends for better insights");
  
  return recommendations;
}

export default router;
