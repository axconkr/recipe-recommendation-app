import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// .env.local 파일에서 환경 변수 읽기
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

// 환경 변수 파싱
const envVars = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    const value = valueParts.join('=').trim();
    if (value && !value.startsWith('#')) {
      envVars[key.trim()] = value;
    }
  }
});

const supabaseUrl = envVars.VITE_SUPABASE_URL;
const supabaseKey = envVars.VITE_SUPABASE_ANON_KEY;

console.log('🔍 Supabase 연결 테스트를 시작합니다...\n');

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ 환경 변수가 설정되지 않았습니다.');
  console.log('VITE_SUPABASE_URL:', supabaseUrl ? '설정됨' : '설정되지 않음');
  console.log('VITE_SUPABASE_ANON_KEY:', supabaseKey ? '설정됨' : '설정되지 않음');
  process.exit(1);
}

console.log('✅ 환경 변수 확인 완료');
console.log('URL:', supabaseUrl);
console.log('Key:', supabaseKey.substring(0, 20) + '...\n');

try {
  // Supabase 클라이언트 생성
  const supabase = createClient(supabaseUrl, supabaseKey);
  console.log('✅ Supabase 클라이언트 생성 완료');

  // 연결 테스트 - 간단한 쿼리 실행
  console.log('🔍 데이터베이스 연결 테스트 중...');
  
  // 테이블 존재 여부 확인
  const { data: tables, error: tablesError } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')
    .limit(5);

  if (tablesError) {
    console.log('ℹ️  테이블 목록 조회 실패 (권한 문제일 수 있음):', tablesError.message);
  } else {
    console.log('✅ 테이블 목록 조회 성공');
    console.log('발견된 테이블:', tables?.map(t => t.table_name).join(', ') || '없음');
  }

  // recipes_by_disease 테이블 테스트
  console.log('\n🔍 recipes_by_disease 테이블 테스트 중...');
  const { data: recipes, error: recipesError } = await supabase
    .from('recipes_by_disease')
    .select('*')
    .limit(3);

  if (recipesError) {
    console.log('❌ recipes_by_disease 테이블 조회 실패:', recipesError.message);
    
    if (recipesError.message.includes('does not exist')) {
      console.log('\n💡 해결 방법:');
      console.log('1. Supabase 프로젝트에서 recipes_by_disease 테이블을 생성하세요');
      console.log('2. 또는 기존 테이블명을 확인하고 코드를 수정하세요');
    }
  } else {
    console.log('✅ recipes_by_disease 테이블 조회 성공');
    console.log('레시피 개수:', recipes?.length || 0);
    
    if (recipes && recipes.length > 0) {
      console.log('\n📋 테이블 구조:');
      console.log('컬럼들:', Object.keys(recipes[0]));
      
      console.log('\n📊 첫 번째 레시피 데이터:');
      console.log(JSON.stringify(recipes[0], null, 2));
      
      console.log('\n🔍 모든 레시피 데이터:');
      recipes.forEach((recipe, index) => {
        console.log(`\n레시피 ${index + 1}:`);
        console.log(JSON.stringify(recipe, null, 2));
      });
    }
  }

  // recipes_by_health_interest 테이블 테스트
  console.log('\n🔍 recipes_by_health_interest 테이블 테스트 중...');
  const { data: healthRecipes, error: healthRecipesError } = await supabase
    .from('recipes_by_health_interest')
    .select('*')
    .limit(3);

  if (healthRecipesError) {
    console.log('❌ recipes_by_health_interest 테이블 조회 실패:', healthRecipesError.message);
    
    if (healthRecipesError.message.includes('does not exist')) {
      console.log('\n💡 해결 방법:');
      console.log('1. Supabase 프로젝트에서 recipes_by_health_interest 테이블을 생성하세요');
      console.log('2. 또는 기존 테이블명을 확인하고 코드를 수정하세요');
    }
  } else {
    console.log('✅ recipes_by_health_interest 테이블 조회 성공');
    console.log('레시피 개수:', healthRecipes?.length || 0);
    
    if (healthRecipes && healthRecipes.length > 0) {
      console.log('\n📋 테이블 구조:');
      console.log('컬럼들:', Object.keys(healthRecipes[0]));
      
      console.log('\n📊 첫 번째 레시피 데이터:');
      console.log(JSON.stringify(healthRecipes[0], null, 2));
    }
  }

  console.log('\n✨ Supabase 연결 테스트 완료!');

} catch (error) {
  console.error('❌ Supabase 연결 테스트 실패:', error.message);
  console.log('\n💡 문제 해결 방법:');
  console.log('1. Supabase 프로젝트가 활성화되어 있는지 확인');
  console.log('2. URL과 API 키가 올바른지 확인');
  console.log('3. 네트워크 연결 상태 확인');
}
