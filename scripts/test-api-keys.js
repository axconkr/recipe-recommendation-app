import { createClient } from '@supabase/supabase-js';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

// 환경 변수 로드
dotenv.config();

console.log('🔑 API 키 테스트 시작...\n');

// 1. 환경 변수 확인
console.log('📋 환경 변수 확인:');
console.log(`   VITE_SUPABASE_URL: ${process.env.VITE_SUPABASE_URL ? '✅ 설정됨' : '❌ 설정되지 않음'}`);
console.log(`   VITE_SUPABASE_ANON_KEY: ${process.env.VITE_SUPABASE_ANON_KEY ? '✅ 설정됨' : '❌ 설정되지 않음'}`);
console.log(`   ANTHROPIC_API_KEY: ${process.env.ANTHROPIC_API_KEY ? '✅ 설정됨' : '❌ 설정되지 않음'}`);
console.log(`   AI_PROVIDER: ${process.env.AI_PROVIDER || '❌ 설정되지 않음'}\n`);

// 2. Supabase 연결 테스트
async function testSupabaseConnection() {
  try {
    console.log('🔗 Supabase 연결 테스트 중...');
    
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL,
      process.env.VITE_SUPABASE_ANON_KEY
    );
    
    // 간단한 쿼리 테스트
    const { data, error } = await supabase
      .from('recipes_by_disease')
      .select('count')
      .limit(1);
    
    if (error) {
      throw error;
    }
    
    console.log('✅ Supabase 연결 성공!\n');
    return true;
    
  } catch (error) {
    console.error('❌ Supabase 연결 실패:', error.message);
    return false;
  }
}

// 3. Anthropic API 테스트
async function testAnthropicAPI() {
  try {
    console.log('🤖 Anthropic API 테스트 중...');
    
    if (!process.env.ANTHROPIC_API_KEY) {
      console.log('❌ ANTHROPIC_API_KEY가 설정되지 않음');
      return false;
    }
    
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
    
    // 간단한 메시지 테스트
    const message = await anthropic.messages.create({
      model: "claude-3-haiku-20240307",
      max_tokens: 10,
      messages: [
        {
          role: "user",
          content: "안녕하세요"
        }
      ]
    });
    
    console.log('✅ Anthropic API 연결 성공!');
    console.log(`   응답: ${message.content[0].text}\n`);
    return true;
    
  } catch (error) {
    console.error('❌ Anthropic API 연결 실패:', error.message);
    return false;
  }
}

// 4. 전체 테스트 실행
async function runAllTests() {
  console.log('🚀 전체 API 테스트 시작...\n');
  
  const supabaseTest = await testSupabaseConnection();
  const anthropicTest = await testAnthropicAPI();
  
  console.log('📊 테스트 결과 요약:');
  console.log(`   Supabase: ${supabaseTest ? '✅ 성공' : '❌ 실패'}`);
  console.log(`   Anthropic: ${anthropicTest ? '✅ 성공' : '❌ 실패'}`);
  
  if (supabaseTest && anthropicTest) {
    console.log('\n🎉 모든 API가 정상적으로 작동합니다!');
    console.log('이제 AI 분석을 시작할 수 있습니다.');
  } else {
    console.log('\n⚠️  일부 API에 문제가 있습니다.');
    console.log('.env 파일의 설정을 확인해주세요.');
  }
}

// 테스트 실행
runAllTests();
