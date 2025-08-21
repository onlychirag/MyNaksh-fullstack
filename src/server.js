// 1. ALL IMPORTS FIRST (at the top)
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import horoscopeRoutes from './routes/horoscope.js';
// ADD YOUR NEW ROUTE IMPORTS HERE
import compatibilityRoutes from './routes/compatibility.js';
import luckyRoutes from './routes/lucky.js';
import profileRoutes from './routes/profile.js';

// 2. ES MODULE __dirname SETUP
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 3. CREATE EXPRESS APP
const app = express();

// 4. MIDDLEWARE SETUP
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://mynaksh.com', 'https://api.mynaksh.com'] 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// 5. SERVE STATIC FILES
app.use(express.static(path.join(__dirname, '../public')));

// 6. ALL ROUTES (after app is created)
app.use('/api/auth', authRoutes);
app.use('/api/horoscope', horoscopeRoutes);
// ADD YOUR NEW ROUTES HERE (after app is created)
app.use('/api/compatibility', compatibilityRoutes);
app.use('/api/lucky', luckyRoutes);
app.use('/api/profile', profileRoutes);

// 7. API HEALTH CHECK
app.get('/api', (req, res) => {
  res.json({
    success: true,
    company: 'MyNaksh',
    message: '🔮 MyNaksh Horoscope API - Your Personal Astrology Companion',
    tagline: 'Discover Your Cosmic Journey with MyNaksh',
    version: process.env.API_VERSION || '1.0.0',
    status: 'operational',
    timestamp: new Date().toISOString(),
    endpoints: {
      authentication: '/api/auth',
      horoscope: '/api/horoscope',
      compatibility: '/api/compatibility',
      lucky: '/api/lucky',
      profile: '/api/profile',
      documentation: '/docs'
    },
    company_info: {
      name: 'MyNaksh Technologies',
      website: process.env.COMPANY_WEBSITE || 'https://mynaksh.com',
      support: process.env.COMPANY_EMAIL || 'support@mynaksh.com',
      founded: '2024'
    },
    features: [
      'Daily Personalized Horoscopes',
      'Zodiac Auto-Detection',
      'Zodiac Compatibility Analysis',
      'Lucky Numbers & Colors',
      'Enhanced User Profiles',
      'Historical Horoscope Tracking',
      'Enterprise Security',
      'Rate Limiting Protection'
    ]
  });
});

// 8. COMPANY INFO ENDPOINT
app.get('/api/company', (req, res) => {
  res.json({
    company: 'MyNaksh',
    name: 'MyNaksh Technologies',
    tagline: 'Your Personal Astrology Companion',
    founded: '2024',
    services: [
      'Horoscope API',
      'Compatibility Analysis',
      'Lucky Number Generation',
      'Astrology Consulting',
      'Digital Zodiac Solutions'
    ],
    contact: {
      email: process.env.COMPANY_EMAIL || 'info@mynaksh.com',
      website: process.env.COMPANY_WEBSITE || 'https://mynaksh.com',
      support: 'support@mynaksh.com'
    }
  });
});

// 9. ERROR HANDLERS
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    company: 'MyNaksh',
    message: `MyNaksh API: Endpoint '${req.originalUrl}' not found in our system`,
    available_endpoints: [
      'POST /api/auth/signup - Register new account',
      'POST /api/auth/login - User authentication',
      'GET /api/horoscope/today - Daily horoscope',
      'GET /api/horoscope/history - Horoscope history',
      'POST /api/compatibility/check - Zodiac compatibility',
      'GET /api/lucky/today - Lucky numbers & colors',
      'GET /api/profile/ - User profile',
      'GET /api/company - Company information'
    ],
    support: 'api-help@mynaksh.com',
    error_code: 'MYNAKSH_404'
  });
});

// 10. SERVE FRONTEND FOR NON-API ROUTES
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'index.html'));
});

// 11. GLOBAL ERROR HANDLER
app.use((error, req, res, next) => {
  console.error('MyNaksh Global Error:', error);
  
  res.status(error.status || 500).json({
    success: false,
    company: 'MyNaksh',
    message: error.message || 'MyNaksh Server: Something went wrong in our astrology systems',
    error_code: 'MYNAKSH_ERROR_500',
    support: 'emergency@mynaksh.com',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: error.stack,
      debug: 'MyNaksh Development Mode - Full Error Details'
    })
  });
});

// 12. SERVER STARTUP
const PORT = process.env.PORT || 5000;

const startMyNakshServer = async () => {
  try {
    console.log('🏢 Starting MyNaksh Horoscope API Server...');
    
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 MyNaksh Horoscope API Server running on port ${PORT}`);
      console.log(`🏢 Company: MyNaksh Technologies`);
      console.log(`🔮 Service: Personal Astrology Platform`);
      console.log(`🌐 Frontend: http://localhost:${PORT}/`);
      console.log(`📚 API Health: http://localhost:${PORT}/api`);
      console.log(`🔗 Compatibility: http://localhost:${PORT}/api/compatibility`);
      console.log(`🍀 Lucky Numbers: http://localhost:${PORT}/api/lucky`);
      console.log(`👤 Profile: http://localhost:${PORT}/api/profile`);
      console.log(`🌟 Environment: ${process.env.NODE_ENV}`);
      console.log(`📧 Support: ${process.env.COMPANY_EMAIL || 'support@mynaksh.com'}`);
      console.log('━'.repeat(60));
      console.log('🎯 MyNaksh API Ready to Serve Horoscopes! ');
    });
  } catch (error) {
    console.error('❌ Failed to start MyNaksh server:', error);
    process.exit(1);
  }
};

startMyNakshServer();
