const jwt = require('jsonwebtoken');

const getSecret = () => process.env.JWT_SECRET || 'super_secret_fallback';

const generateToken = (payload, expiresIn = '15m') => {
  return jwt.sign(payload, getSecret(), { expiresIn });
};

const generateRefreshToken = (payload, expiresIn = '7d') => {
  return jwt.sign(payload, getSecret(), { expiresIn });
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, getSecret());
  } catch (error) {
    throw new Error(error.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido');
  }
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
};
