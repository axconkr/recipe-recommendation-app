#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 로컬 환경 테스트를 시작합니다...\n');

// 1. 환경 변수 파일 확인
const envPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.local 파일이 없습니다.');
  console.log('   npm run setup:local 명령어를 실행하세요.\n');
  process.exit(1);
}

console.log('✅ .env.local 파일이 존재합니다.');

// 2. 환경 변수 내용 확인
try {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasSupabaseUrl = envContent.includes('VITE_SUPABASE_URL=');
  const hasSupabaseKey = envContent.includes('VITE_SUPABASE_ANON_KEY=');
  
  if (hasSupabaseUrl && hasSupabaseKey) {
    console.log('✅ Supabase 환경 변수가 설정되어 있습니다.');
  } else {
    console.log('⚠️  Supabase 환경 변수가 완전히 설정되지 않았습니다.');
    console.log('   .env.local 파일을 확인하고 Supabase 프로젝트 정보를 입력하세요.\n');
  }
} catch (error) {
  console.error('❌ 환경 변수 파일 읽기 실패:', error.message);
}

// 3. 의존성 확인
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('✅ node_modules가 존재합니다.');
} else {
  console.log('⚠️  node_modules가 없습니다. npm install을 실행하세요.\n');
}

// 4. 빌드 테스트
console.log('\n🔨 빌드 테스트를 시작합니다...');

try {
  console.log('TypeScript 타입 체크 중...');
  execSync('npm run typecheck', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
  console.log('✅ TypeScript 타입 체크 통과');
} catch (error) {
  console.log('❌ TypeScript 타입 체크 실패');
}

// 5. 다음 단계 안내
console.log('\n📋 다음 단계:');
console.log('1. Supabase 프로젝트에서 데이터베이스 테이블을 생성하세요');
console.log('2. npm run dev 명령어로 개발 서버를 실행하세요');
console.log('3. 브라우저에서 http://localhost:5173으로 접속하여 테스트하세요\n');

console.log('✨ 로컬 환경 테스트가 완료되었습니다!');
