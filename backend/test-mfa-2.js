const { authenticator } = require('otplib');

const secret = authenticator.generateSecret();
const token = authenticator.generate(secret);

console.log('Secret:', secret);
console.log('Token:', token);

const check = (t, s) => {
  try {
    return authenticator.check(t, s);
  } catch (e) {
    return false;
  }
};

console.log('Is valid (correct):', check(token, secret));
console.log('Is valid (wrong):', check('000000', secret));
console.log('Is valid (empty):', check('', secret));
console.log('Is valid (null):', check(null, secret));
