#!/usr/bin/env node
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Đường dẫn tới thư mục gốc của package (nơi chứa templates)
const PACKAGE_ROOT = path.resolve(__dirname, '..');
const TARGET_ROOT = process.cwd();

async function init() {
  console.log('🚀 Đang khởi tạo AI Studio Surgery Kit...');

  const filesToCopy = [
    { src: 'scripts', dest: 'scripts' },
    { src: 'instructions', dest: 'instructions' },
    { src: 'AGENTS.md', dest: 'AGENTS.md' },
    { src: 'GEMINI.md', dest: 'GEMINI.md' },
  ];

  for (const item of filesToCopy) {
    const srcPath = path.join(PACKAGE_ROOT, item.src);
    const destPath = path.join(TARGET_ROOT, item.dest);

    if (fs.existsSync(srcPath)) {
      console.log(`📦 Copying ${item.src} -> ${item.dest}...`);
      await fs.copy(srcPath, destPath, { overwrite: true });
    }
  }

  // Cập nhật package.json của dự án đích
  const targetPkgPath = path.join(TARGET_ROOT, 'package.json');
  if (fs.existsSync(targetPkgPath)) {
    console.log('📝 Cập nhật package.json...');
    const pkg = await fs.readJson(targetPkgPath);
    
    pkg.scripts = {
      ...pkg.scripts,
      "gen:repo-map": "tsx scripts/extract-raw.ts && tsx scripts/transform-to-repo-map-md.ts",
      "surgery": "tsx scripts/main-surgery.ts"
    };

    // Đảm bảo có các dependencies cần thiết
    pkg.devDependencies = {
      ...pkg.devDependencies,
      "ts-morph": "^28.0.0",
      "tsx": "^4.21.0",
      "typescript": "~5.8.2",
      "zod": "^4.3.6"
    };

    await fs.writeJson(targetPkgPath, pkg, { spaces: 2 });
  }

  console.log('✅ Khởi tạo hoàn tất!');
  console.log('👇 Bước tiếp theo:');
  console.log('1. Chạy `npm install` để cài đặt dependencies mới.');
  console.log('2. Chạy `npm run gen:repo-map` để tạo bản đồ dự án.');
  console.log('3. AI của bạn bây giờ đã có thể thực hiện phẫu thuật mã nguồn!');
}

const command = process.argv[2];

if (command === 'init') {
  init().catch(err => {
    console.error('❌ Lỗi khởi tạo:', err);
    process.exit(1);
  });
} else {
  console.log('Sử dụng: npx ai-surgery-kit init');
}
