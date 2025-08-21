import express from 'express';
import auth from '../middleware/auth.js';
import User from '../models/User.js';
import Horoscope from '../models/Horoscope.js';

const router = express.Router();

// Admin middleware (you can enhance this)
const adminAuth = async (req, res, next) => {
  // Simple admin check - you can make this more sophisticated
  if (req.user.email !== process.env.ADMIN_EMAIL) {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

// Get platform statistics
router.get('/stats', auth, adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalHoroscopes = await Horoscope.countDocuments();
    
    // Users by zodiac
    const usersByZodiac = await User.aggregate([
      { $group: { _id: '$zodiac', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email zodiac createdAt');
    
    // Daily horoscope requests
    const dailyRequests = await Horoscope.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } },
      { $limit: 30 }
    ]);
    
    res.json({
      success: true,
      data: {
        overview: {
          total_users: totalUsers,
          total_horoscope_requests: totalHoroscopes,
          avg_requests_per_user: totalUsers > 0 ? Math.round((totalHoroscopes / totalUsers) * 10) / 10 : 0,
          platform_uptime: process.uptime()
        },
        user_analytics: {
          users_by_zodiac: usersByZodiac,
          recent_signups: recentUsers
        },
        usage_analytics: {
          daily_requests: dailyRequests,
          most_active_day: dailyRequests.length > 0 ? dailyRequests[0] : null
        },
        system_info: {
          node_version: process.version,
          memory_usage: process.memoryUsage(),
          environment: process.env.NODE_ENV
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching admin statistics',
      error: error.message
    });
  }
});

// Get all users (paginated)
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const totalUsers = await User.countDocuments();
    
    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current_page: page,
          total_pages: Math.ceil(totalUsers / limit),
          total_users: totalUsers,
          users_per_page: limit
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

export default router;
