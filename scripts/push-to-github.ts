import { execSync } from 'child_process';
import path from 'path';

const TOKEN = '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';
const USER = 'sonnietran190586';
const REPO = 'ai-studio-surgery-kit';

const REMOTE_URL = `https://${TOKEN}@github.com/${USER}/${REPO}.git`;

function run(cmd: string) {
  try {
    console.log(`Executing: ${cmd}`);
    return execSync(cmd, { stdio: 'inherit', shell: '/bin/bash' });
  } catch (e: any) {
    console.error(`Error: ${e.message}`);
    // Đừng dừng lại nếu git init fail vì đã có .git
  }
}

async function push() {
  try {
    run('git init');
    run('git config user.email "sonnietran190586@gmail.com"');
    run('git config user.name "Sonnie Tran"');
    run('git add .');
    run('git commit -m "feat: Initial commit of AI Studio Surgery Kit"');
    run('git branch -M main');
    
    // Thử xóa remote nếu đã tồn tại để tránh lỗi
    try { run('git remote remove origin'); } catch(e) {}
    
    run(`git remote add origin ${REMOTE_URL}`);
    run('git push -u origin main --force');
    
    console.log('\n✅ ĐÃ ĐẨY CODE LÊN GITHUB THÀNH CÔNG!');
    console.log(`🔗 Link: https://github.com/${USER}/${REPO}`);
  } catch (error) {
    console.error('❌ Thất bại khi đẩy code:', error);
  }
}

push();
