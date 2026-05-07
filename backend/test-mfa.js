const { authenticator } = require('otplib');

const secret = authenticator.generateSecret();
const token = authenticator.generate(secret);

console.log('Secret:', secret);
console.log('Token:', token);
console.log('Is valid:', authenticator.check(token, secret));
console.log('Is valid (wrong):', authenticator.check('000000', secret));
console.log('Is valid (verify fn):', authenticator.verify({ token, secret }));
