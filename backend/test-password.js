const bcrypt = require('bcrypt');

async function testPasswords() {
  const passwords = {
    'admin123': '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK',
    'company123': '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK',
    'expert123': '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK'
  };

  console.log('测试密码哈希值...\n');

  for (const [password, hash] of Object.entries(passwords)) {
    const result = await bcrypt.compare(password, hash);
    console.log(`密码: ${password}`);
    console.log(`匹配结果: ${result ? '✓ 正确' : '✗ 错误'}`);
    console.log('');
  }

  // 生成新的哈希值
  console.log('\n生成新的密码哈希值：\n');
  const newHashes = {
    admin123: await bcrypt.hash('admin123', 10),
    company123: await bcrypt.hash('company123', 10),
    expert123: await bcrypt.hash('expert123', 10)
  };

  for (const [password, hash] of Object.entries(newHashes)) {
    console.log(`${password}: ${hash}`);
  }
}

testPasswords().catch(console.error);
