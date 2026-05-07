const speakeasy = require('speakeasy');
const qrcode = require('qrcode');

const generateSecret = () => {
  return speakeasy.generateSecret({ length: 20 }).base32;
};

const generateQRCode = async (email, secret) => {
  const otpauth = `otpauth://totp/TechStore:${email}?secret=${secret}&issuer=TechStore`;
  
  try {
    const imageUrl = await qrcode.toDataURL(otpauth);
    return imageUrl;
  } catch (error) {
    console.error('QR Generation Error:', error);
    throw new Error('Error generando QR code');
  }
};

const verifyTOTP = (secret, token) => {
  if (!secret || !token) return false;
  try {
    // Speakeasy is synchronous and very stable for Base32
    return speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 1 // allow 1 step window for clock drift
    });
  } catch (error) {
    console.error('MFA Verification Error:', error);
    return false;
  }
};

module.exports = {
  generateSecret,
  generateQRCode,
  verifyTOTP,
};
