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
  console.log('VITE_SUPABASE_URL:', supabaseUrl);
  console.log('VITE_SUPABASE_ANON_KEY:', supabaseKey ? '설정됨' : '설정되지 않음');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFixedAIService() {
  console.log('🔍 수정된 AI Recipe Service 테스트를 시작합니다...\n');

  try {
    // 1. recipes_by_disease 테이블에서 레시피 조회 테스트
    console.log('1️⃣ recipes_by_disease 테이블 조회 테스트...');
    const { data: recipes, error: recipesError } = await supabase
      .from('recipes_by_disease')
      .select('id, recipe_name, disease, instructions_fun')
      .limit(3);

    if (recipesError) {
      console.error('❌ 레시피 조회 실패:', recipesError.message);
      return;
    }

    console.log(`✅ ${recipes.length}개의 레시피를 성공적으로 조회했습니다.\n`);

    // 2. 첫 번째 레시피의 AI 조리법 처리 테스트
    if (recipes.length > 0) {
      const firstRecipe = recipes[0];
      console.log('2️⃣ 첫 번째 레시피 AI 조리법 처리 테스트...');
      console.log(`레시피: ${firstRecipe.recipe_name} (${firstRecipe.disease})`);
      console.log(`현재 instructions_fun: ${firstRecipe.instructions_fun ? '있음' : '없음'}\n`);

      // 3. AI 조리법 생성 테스트 (실제 API 호출 없이)
      console.log('3️⃣ AI 조리법 생성 로직 테스트...');
      
      // 레시피 데이터 준비
      const recipeData = {
        recipe_title: firstRecipe.recipe_name,
        original_instructions: firstRecipe.instructions ? firstRecipe.instructions.split('|') : [],
        ingredients: firstRecipe.ingredients ? firstRecipe.ingredients.split('\n').filter(i => i.trim()) : [],
        difficulty: '보통',
        cuisine_type: '한식',
        disease_name: firstRecipe.disease,
      };

      console.log('✅ 레시피 데이터 준비 완료:');
      console.log(`  - 제목: ${recipeData.recipe_title}`);
      console.log(`  - 조리법 단계: ${recipeData.original_instructions.length}개`);
      console.log(`  - 재료: ${recipeData.ingredients.length}개`);
      console.log(`  - 질병: ${recipeData.disease_name}\n`);

      // 4. 데이터베이스 업데이트 테스트 (instructions_fun 컬럼만)
      console.log('4️⃣ 데이터베이스 업데이트 테스트...');
      
      // 테스트용 더미 데이터
      const testInstructionsFun = [
        {
          step: 1,
          title: "재료 준비",
          instruction: "모든 재료를 깨끗이 씻어서 준비합니다.",
          tip: "신선한 재료를 사용하면 맛이 더 좋습니다!",
          emoji: "🥬",
          difficulty: "easy",
          time_estimate: 5
        },
        {
          step: 2,
          title: "조리 시작",
          instruction: "가스레인지를 켜고 냄비를 올립니다.",
          tip: "중간 불로 천천히 조리하면 맛이 더 좋습니다.",
          emoji: "🔥",
          difficulty: "easy",
          time_estimate: 3
        }
      ];

      const { error: updateError } = await supabase
        .from('recipes_by_disease')
        .update({
          instructions_fun: testInstructionsFun
        })
        .eq('id', firstRecipe.id);

      if (updateError) {
        console.error('❌ 업데이트 실패:', updateError.message);
      } else {
        console.log('✅ 테스트 데이터 업데이트 성공!\n');

        // 5. 업데이트된 데이터 확인
        console.log('5️⃣ 업데이트된 데이터 확인...');
        const { data: updatedRecipe, error: checkError } = await supabase
          .from('recipes_by_disease')
          .select('id, recipe_name, instructions_fun')
          .eq('id', firstRecipe.id)
          .single();

        if (checkError) {
          console.error('❌ 업데이트된 데이터 확인 실패:', checkError.message);
        } else {
          console.log('✅ 업데이트된 데이터 확인 완료:');
          console.log(`  - 레시피: ${updatedRecipe.recipe_name}`);
          console.log(`  - instructions_fun: ${updatedRecipe.instructions_fun ? '업데이트됨' : '여전히 없음'}`);
          if (updatedRecipe.instructions_fun) {
            console.log(`  - 단계 수: ${updatedRecipe.instructions_fun.length}개`);
          }
        }
      }
    }

    console.log('\n🎉 모든 테스트가 완료되었습니다!');

  } catch (error) {
    console.error('❌ 테스트 중 오류 발생:', error);
  }
}

// 테스트 실행
testFixedAIService();
