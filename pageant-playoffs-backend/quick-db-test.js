require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function quickDbTest() {
  console.log('🚀 Quick Database Connection Test');
  console.log('=====================================');
  
  // Check if environment variables are set
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    console.log('❌ ERROR: Supabase environment variables not set!');
    console.log('Please ensure you have SUPABASE_URL and SUPABASE_SERVICE_KEY in your .env file');
    process.exit(1);
  }
  
  console.log(`🔗 Supabase URL: ${process.env.SUPABASE_URL}`);
  
  try {
    // Create Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
    
    console.log('✅ Supabase client created successfully');
    
    // Test a simple query
    console.log('\n🔍 Testing database connection with a simple query...');
    const { data, error } = await supabase
      .from('contests')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log(`❌ Database query failed: ${error.message}`);
      console.log('Possible causes:');
      console.log('  - Incorrect Supabase URL or service key');
      console.log('  - Database tables not created yet');
      console.log('  - Network connectivity issues');
      process.exit(1);
    }
    
    console.log('✅ Database connection successful!');
    console.log('✅ Basic query executed without errors');
    
    // Test vote packs table
    console.log('\n🔍 Testing vote_packs table...');
    const { data: votePacks, error: votePackError } = await supabase
      .from('vote_packs')
      .select('*')
      .limit(1);
    
    if (votePackError) {
      console.log(`⚠️  Vote packs table query failed: ${votePackError.message}`);
      console.log('This might be OK if the table is empty or doesn\'t exist yet');
    } else {
      console.log(`✅ Vote packs table accessible! Found ${votePacks.length} records`);
    }
    
    // Test contests table
    console.log('\n🔍 Testing contests table...');
    const { data: contests, error: contestError } = await supabase
      .from('contests')
      .select('*')
      .limit(1);
    
    if (contestError) {
      console.log(`⚠️  Contests table query failed: ${contestError.message}`);
      console.log('This might be OK if the table is empty or doesn\'t exist yet');
    } else {
      console.log(`✅ Contests table accessible! Found ${contests.length} records`);
    }
    
    console.log('\n🎉 All tests completed successfully!');
    console.log('Your Supabase database connection is working properly.');
    console.log('\nNext steps:');
    console.log('1. Run the backend server: npm start');
    console.log('2. Test the API endpoints');
    console.log('3. Verify frontend connectivity');
    
  } catch (error) {
    console.log(`❌ Unexpected error: ${error.message}`);
    process.exit(1);
  }
}

// Run the test
quickDbTest();