import express from 'express';
import auth from '../middleware/auth.js';

const router = express.Router();

const luckyData = {
  'Aries': { colors: ['Red', 'Orange', 'Yellow'], numbers: [1, 8, 17, 26], gems: ['Diamond', 'Ruby'] },
  'Taurus': { colors: ['Green', 'Pink', 'Blue'], numbers: [2, 6, 15, 24], gems: ['Emerald', 'Sapphire'] },
  'Gemini': { colors: ['Yellow', 'Silver', 'Grey'], numbers: [5, 14, 23, 32], gems: ['Agate', 'Aquamarine'] },
  'Cancer': { colors: ['White', 'Silver', 'Sea Green'], numbers: [2, 7, 16, 25], gems: ['Pearl', 'Moonstone'] },
  'Leo': { colors: ['Gold', 'Orange', 'Red'], numbers: [1, 3, 10, 19], gems: ['Ruby', 'Peridot'] },
  'Virgo': { colors: ['Navy Blue', 'Grey', 'Brown'], numbers: [6, 15, 24, 33], gems: ['Sapphire', 'Carnelian'] },
  'Libra': { colors: ['Blue', 'Green', 'White'], numbers: [6, 15, 24, 33], gems: ['Opal', 'Lapis Lazuli'] },
  'Scorpio': { colors: ['Deep Red', 'Black', 'Maroon'], numbers: [4, 13, 22, 31], gems: ['Topaz', 'Garnet'] },
  'Sagittarius': { colors: ['Purple', 'Turquoise', 'Orange'], numbers: [3, 9, 18, 27], gems: ['Turquoise', 'Tanzanite'] },
  'Capricorn': { colors: ['Black', 'Brown', 'Dark Green'], numbers: [8, 10, 17, 26], gems: ['Garnet', 'Onyx'] },
  'Aquarius': { colors: ['Blue', 'Silver', 'Aqua'], numbers: [4, 8, 13, 22], gems: ['Amethyst', 'Garnet'] },
  'Pisces': { colors: ['Sea Green', 'Blue', 'Purple'], numbers: [3, 9, 12, 21], gems: ['Aquamarine', 'Bloodstone'] }
};

// Get today's lucky numbers and colors
router.get('/today', auth, async (req, res) => {
  try {
    const userZodiac = req.user.zodiac;
    const today = new Date();
    const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    
    const baseData = luckyData[userZodiac];
    
    // Generate daily lucky numbers based on date
    const dailyNumbers = baseData.numbers.map(num => 
      ((num + dayOfYear) % 100) + 1
    ).slice(0, 3);
    
    // Rotate colors based on day
    const colorIndex = dayOfYear % baseData.colors.length;
    const dailyColor = baseData.colors[colorIndex];
    
    res.json({
      success: true,
      data: {
        date: today.toISOString().split('T')[0],
        zodiac: userZodiac,
        lucky_numbers: dailyNumbers,
        lucky_color: dailyColor,
        all_lucky_colors: baseData.colors,
        lucky_gems: baseData.gems,
        lucky_day: getDayRecommendation(userZodiac, today.getDay()),
        advice: `Wear ${dailyColor.toLowerCase()} today for enhanced positive energy. Your lucky numbers are ${dailyNumbers.join(', ')}.`,
        generated_by: 'MyNaksh Lucky Guidance System'
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating lucky data',
      error: error.message
    });
  }
});

function getDayRecommendation(zodiac, dayOfWeek) {
  const recommendations = {
    'Aries': ['Tuesday', 'Saturday'],
    'Taurus': ['Friday', 'Wednesday'], 
    'Gemini': ['Wednesday', 'Friday'],
    'Cancer': ['Monday', 'Thursday'],
    'Leo': ['Sunday', 'Tuesday'],
    'Virgo': ['Wednesday', 'Saturday'],
    'Libra': ['Friday', 'Wednesday'],
    'Scorpio': ['Tuesday', 'Thursday'],
    'Sagittarius': ['Thursday', 'Sunday'],
    'Capricorn': ['Saturday', 'Tuesday'],
    'Aquarius': ['Saturday', 'Wednesday'],
    'Pisces': ['Thursday', 'Monday']
  };
  
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = days[dayOfWeek];
  const luckyDays = recommendations[zodiac];
  
  return {
    today: currentDay,
    is_lucky_day: luckyDays.includes(currentDay),
    best_days: luckyDays,
    message: luckyDays.includes(currentDay) 
      ? `Today is one of your luckiest days!` 
      : `Your next lucky days are ${luckyDays.join(' and ')}.`
  };
}

export default router;
