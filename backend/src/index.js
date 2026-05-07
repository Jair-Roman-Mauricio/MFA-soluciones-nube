require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { env } = require('./config/env');
const errorMiddleware = require('./middlewares/error.middleware');

// Routes
const authRoutes = require('./routes/auth.routes');
const rolesRoutes = require('./routes/roles.routes');
const usersRoutes = require('./routes/users.routes');
const tiendasRoutes = require('./routes/tiendas.routes');
const productsRoutes = require('./routes/products.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

// Security middlewares
app.use(helmet());
app.use(cors());

// Rate limiting for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (increased for testing)
  message: { success: false, error: 'Demasiadas solicitudes, por favor intente de nuevo más tarde.' }
});

// Middleware
app.use(express.json());

// Apply rate limiter to auth routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/tiendas', tiendasRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Error handling
app.use(errorMiddleware);

const PORT = env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${PORT}`);
});
