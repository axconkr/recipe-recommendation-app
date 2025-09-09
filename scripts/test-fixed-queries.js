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

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ 환경 변수가 설정되지 않았습니다.');
  console.log('VITE_SUPABASE_URL:', supabaseUrl ? '설정됨' : '설정되지 않음');
  console.log('VITE_SUPABASE_ANON_KEY:', supabaseKey ? '설정됨' : '설정되지 않음');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFixedQueries() {
  console.log('🔍 수정된 쿼리 테스트를 시작합니다...\n');

  try {
    // 1. 질병별 레시피 조회 테스트 (고혈압)
    console.log('1️⃣ 질병별 레시피 조회 테스트 (고혈압)...');
    const { data: diseaseRecipes, error: diseaseError } = await supabase
      .from('recipes_by_disease')
      .select('*')
      .eq('disease', '고혈압')
      .limit(3);

    if (diseaseError) {
      console.error('❌ 질병별 레시피 조회 오류:', diseaseError);
    } else {
      console.log('✅ 질병별 레시피 조회 성공!');
      console.log(`📊 조회된 레시피 수: ${diseaseRecipes?.length || 0}`);
      if (diseaseRecipes && diseaseRecipes.length > 0) {
        console.log('📝 첫 번째 레시피 샘플:');
        console.log('   - ID:', diseaseRecipes[0].id);
        console.log('   - 질병:', diseaseRecipes[0].disease);
        console.log('   - 조리법:', diseaseRecipes[0].instructions_fun?.substring(0, 100) + '...');
      }
    }

    // 2. 전체 레시피 조회 테스트
    console.log('\n2️⃣ 전체 레시피 조회 테스트...');
    const { data: allRecipes, error: allError } = await supabase
      .from('recipes_by_disease')
      .select('*')
      .limit(5);

    if (allError) {
      console.error('❌ 전체 레시피 조회 오류:', allError);
    } else {
      console.log('✅ 전체 레시피 조회 성공!');
      console.log(`📊 전체 레시피 수: ${allRecipes?.length || 0}`);
      if (allRecipes && allRecipes.length > 0) {
        console.log('📝 사용 가능한 질병들:');
        const diseases = [...new Set(allRecipes.map(r => r.disease))];
        diseases.forEach(disease => console.log(`   - ${disease}`));
      }
    }

    // 3. 특정 ID로 레시피 조회 테스트
    console.log('\n3️⃣ 특정 ID로 레시피 조회 테스트...');
    if (allRecipes && allRecipes.length > 0) {
      const testId = allRecipes[0].id;
      const { data: singleRecipe, error: singleError } = await supabase
        .from('recipes_by_disease')
        .select('*')
        .eq('id', testId)
        .single();

      if (singleError) {
        console.error('❌ 단일 레시피 조회 오류:', singleError);
      } else {
        console.log('✅ 단일 레시피 조회 성공!');
        console.log('📝 레시피 정보:');
        console.log('   - ID:', singleRecipe.id);
        console.log('   - 질병:', singleRecipe.disease);
        console.log('   - 조리법 길이:', singleRecipe.instructions_fun?.length || 0);
      }
    }

    console.log('\n🎉 모든 테스트가 완료되었습니다!');

  } catch (error) {
    console.error('❌ 테스트 실행 중 오류 발생:', error);
  }
}

testFixedQueries();
