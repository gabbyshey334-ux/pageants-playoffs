require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function setupDatabase() {
  console.log('🔧 Setting up PageantPlayoffs Database...\n');

  try {
    // Test connection
    console.log('1️⃣ Testing Supabase connection...');
    const { data: testData, error: testError } = await supabase
      .from('contests')
      .select('count')
      .limit(1);

    if (testError && testError.code === '42P01') {
      console.log('❌ Tables do not exist. Please run the schema.sql file in your Supabase SQL Editor.');
      console.log('\n📋 Steps to set up your database:');
      console.log('1. Go to your Supabase project dashboard');
      console.log('2. Navigate to SQL Editor');
      console.log('3. Copy the contents of schema.sql');
      console.log('4. Paste and run it in the SQL Editor');
      console.log('5. Run this script again\n');
      process.exit(1);
    } else if (testError) {
      console.error('❌ Database error:', testError.message);
      process.exit(1);
    }

    console.log('✅ Database connection successful!\n');

    // Check if sample data exists
    console.log('2️⃣ Checking for existing data...');
    const { data: contests, error: contestError } = await supabase
      .from('contests')
      .select('*');

    if (contestError) {
      console.error('❌ Error checking contests:', contestError.message);
      process.exit(1);
    }

    console.log(`✅ Found ${contests.length} contest(s)\n`);

    if (contests.length === 0) {
      console.log('3️⃣ Inserting sample contest data...');
      const { data: newContests, error: insertError } = await supabase
        .from('contests')
        .insert([
          {
            name: 'Miss Lagos 2025',
            title: 'Miss Lagos Beauty Pageant 2025',
            level: 'city',
            state: 'Lagos',
            start_date: new Date().toISOString(),
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            is_active: true,
            prize_percentage: 0.15
          },
          {
            name: 'Miss Abuja 2025',
            title: 'Miss Abuja Capital Pageant 2025',
            level: 'city',
            state: 'FCT',
            start_date: new Date().toISOString(),
            end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            is_active: true,
            prize_percentage: 0.15
          }
        ])
        .select();

      if (insertError) {
        console.error('❌ Error inserting contests:', insertError.message);
      } else {
        console.log(`✅ Inserted ${newContests.length} sample contest(s)\n`);
      }
    }

    // Check contestants
    console.log('4️⃣ Checking contestants...');
    const { data: contestants, error: contestantError } = await supabase
      .from('contestants')
      .select('*');

    if (contestantError) {
      console.error('❌ Error checking contestants:', contestantError.message);
    } else {
      console.log(`✅ Found ${contestants.length} contestant(s)\n`);
    }

    console.log('✨ Database setup complete!\n');
    console.log('🚀 You can now start the server with: npm start');
    console.log('🌐 Test the API at: http://localhost:3000/api/contests\n');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

setupDatabase();
