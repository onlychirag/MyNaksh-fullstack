import express from 'express';
import auth from '../middleware/auth.js';

const router = express.Router();

// Simplified Panchang calculation (you can integrate with real astronomical APIs)
const tithis = [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima/Amavasya'
];

const nakshatras = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira',
    'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
    'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati'
];

const yogas = [
    'Vishkumbha', 'Preeti', 'Ayushman', 'Saubhagya', 'Shobhana',
    'Atiganda', 'Sukarma', 'Dhriti', 'Shool', 'Ganda',
    'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
    'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
    'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma',
    'Indra', 'Vaidhriti'
];

const karanas = [
    'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara',
    'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'
];

// Get today's Panchang
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    const panchang = calculatePanchang(today);
    
    res.json({
      success: true,
      data: {
        date: today.toISOString().split('T')[0],
        gregorian_date: today.toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        panchang: {
          tithi: panchang.tithi,
          nakshatra: panchang.nakshatra,
          yoga: panchang.yoga,
          karana: panchang.karana,
          vara: today.toLocaleDateString('en-US', { weekday: 'long' })
        },
        auspicious_timings: {
          sunrise: "06:15 AM",
          sunset: "06:45 PM",
          shubh_muhurat: getShubhMuhurat(panchang),
          abhijit_muhurat: "12:00 PM - 12:48 PM"
        },
        recommendations: getPanchangRecommendations(panchang),
        significance: getPanchangSignificance(panchang),
        generated_by: 'MyNaksh Panchang Calculator'
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating Panchang',
      error: error.message
    });
  }
});

function calculatePanchang(date) {
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  
  return {
    tithi: tithis[dayOfYear % tithis.length],
    nakshatra: nakshatras[dayOfYear % nakshatras.length],
    yoga: yogas[dayOfYear % yogas.length],
    karana: karanas[dayOfYear % karanas.length]
  };
}

function getShubhMuhurat(panchang) {
  // Simplified logic for auspicious timing
  const goodTithis = ['Tritiya', 'Panchami', 'Saptami', 'Dashami', 'Ekadashi'];
  const goodNakshatras = ['Rohini', 'Hasta', 'Swati', 'Anuradha', 'Pushya'];
  
  if (goodTithis.includes(panchang.tithi) && goodNakshatras.includes(panchang.nakshatra)) {
    return {
      timing: "10:30 AM - 12:00 PM",
      quality: "Highly Auspicious",
      recommended_for: ["New ventures", "Important meetings", "Travel", "Investments"]
    };
  } else if (goodTithis.includes(panchang.tithi) || goodNakshatras.includes(panchang.nakshatra)) {
    return {
      timing: "2:00 PM - 3:30 PM", 
      quality: "Moderately Auspicious",
      recommended_for: ["Routine work", "Planning", "Learning"]
    };
  } else {
    return {
      timing: "5:00 PM - 6:00 PM",
      quality: "General",
      recommended_for: ["Daily activities", "Spiritual practices"]
    };
  }
}

function getPanchangRecommendations(panchang) {
  return {
    do: [
      "Start with meditation or prayers",
      "Perform charity or good deeds", 
      "Spend time in nature",
      "Practice gratitude"
    ],
    avoid: [
      "Making major financial decisions without consultation",
      "Starting conflicts or arguments",
      "Ignoring family relationships"
    ],
    special_note: `Today's ${panchang.nakshatra} nakshatra brings opportunities for spiritual growth.`
  };
}

function getPanchangSignificance(panchang) {
  return {
    tithi_meaning: `${panchang.tithi} represents a specific lunar day with unique energetic qualities.`,
    nakshatra_meaning: `${panchang.nakshatra} nakshatra influences today's cosmic energy and decision-making.`,
    yoga_meaning: `${panchang.yoga} yoga indicates the harmony between sun and moon energies.`,
    overall: "Today's planetary alignment supports balanced decision-making and spiritual practices."
  };
}

export default router;
