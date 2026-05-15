const bcrypt = require('bcryptjs');

async function test() {
  const password = 'Rajnish';

  // Generate hash
  const hash = await bcrypt.hash(password, 10);

  console.log('Generated Hash:');
  console.log(hash);

  // Compare password with generated hash
  const result = await bcrypt.compare(password, hash);

  console.log('\nPassword Match:');
  console.log(result);
}

test();