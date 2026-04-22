import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT = process.cwd();

/**
 * AI Studio Surgery Kit - Verification Script
 */
async function verify() {
  console.log('🔍 Đang kiểm tra AI Studio Surgery Kit...');
  
  const requiredFiles = [
    'scripts/main-surgery.ts',
    'scripts/ast-executor.ts',
    'scripts/dsl-translator.ts',
    'scripts/extract-raw.ts',
    'scripts/transform-to-repo-map-md.ts',
    'instructions/SURGERY.md',
    'AGENTS.md'
  ];

  let allGood = true;

  for (const file of requiredFiles) {
    if (fs.existsSync(path.join(ROOT, file))) {
      console.log(`✅ File Found: ${file}`);
    } else {
      console.error(`❌ Missing File: ${file}`);
      allGood = false;
    }
  }

  // Check dependencies
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    const requiredDeps = ['ts-morph', 'tsx', 'zod'];
    
    for (const dep of requiredDeps) {
      if (deps[dep]) {
        console.log(`✅ Dependency Installed: ${dep}`);
      } else {
        console.warn(`⚠️ Missing Dependency: ${dep}. Hãy chạy npm install.`);
      }
    }
  } catch (e) {
    console.error('❌ Không thể đọc package.json');
    allGood = false;
  }

  if (allGood) {
    console.log('\n🌟 KIT IS READY! AI của bạn hiện đã có siêu năng lực mới.');
  } else {
    console.log('\n⚠️ Vui lòng chạy `npx ai-surgery-kit init` để sửa chữa các file còn thiếu.');
  }
}

verify();
