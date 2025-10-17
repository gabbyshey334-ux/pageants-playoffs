require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

console.log('🔍 Testing Supabase Connection...\n');

console.log('Environment Variables:');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL);
console.log('SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? 'Set (length: ' + process.env.SUPABASE_ANON_KEY.length + ')' : 'Missing');
console.log('SUPABASE_SERVICE_KEY:', process.env.SUPABASE_SERVICE_KEY ? 'Set (length: ' + process.env.SUPABASE_SERVICE_KEY.length + ')' : 'Missing');
console.log('');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const supabaseAnon = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function testConnection() {
  console.log('Testing with SERVICE_KEY (admin)...');
  try {
    const { data, error } = await supabaseAdmin
      .from('contests')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('❌ Error:', error.message);
      console.log('Error code:', error.code);
      console.log('Error details:', JSON.stringify(error, null, 2));
    } else {
      console.log('✅ Success! Found', data.length, 'record(s)');
      console.log('Data:', JSON.stringify(data, null, 2));
    }
  } catch (e) {
    console.log('❌ Exception:', e.message);
  }

  console.log('\nTesting with ANON_KEY...');
  try {
    const { data, error } = await supabaseAnon
      .from('contests')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('❌ Error:', error.message);
      console.log('Error code:', error.code);
    } else {
      console.log('✅ Success! Found', data.length, 'record(s)');
    }
  } catch (e) {
    console.log('❌ Exception:', e.message);
  }

  console.log('\n📋 Next Steps:');
  console.log('1. Go to https://supabase.com/dashboard/project/' + process.env.SUPABASE_URL.split('//')[1].split('.')[0]);
  console.log('2. Navigate to SQL Editor');
  console.log('3. Copy and paste the contents of schema.sql');
  console.log('4. Click "Run" to create all tables and functions');
  console.log('5. Verify your API keys in Settings > API');
}

testConnection();
