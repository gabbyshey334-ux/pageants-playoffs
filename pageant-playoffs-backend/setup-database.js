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

    // Check vote packs
    console.log('5️⃣ Checking vote packs...');
    const { data: votePacks, error: votePackError } = await supabase
      .from('vote_packs')
      .select('*');

    if (votePackError) {
      console.error('❌ Error checking vote packs:', votePackError.message);
    } else {
      console.log(`✅ Found ${votePacks.length} vote pack(s)\n`);
      
      if (votePacks.length === 0) {
        console.log('6️⃣ Inserting sample vote packs...');
        const { data: newVotePacks, error: votePackInsertError } = await supabase
          .from('vote_packs')
          .insert([
            { name: 'Starter Pack', vote_count: 150, price: 3.99, is_popular: false, is_best_value: false, sort_order: 1 },
            { name: 'Value Pack', vote_count: 400, price: 7.99, is_popular: false, is_best_value: false, sort_order: 2 },
            { name: 'Popular Pack', vote_count: 1000, price: 12.99, is_popular: true, is_best_value: false, sort_order: 3 },
            { name: 'Power Pack', vote_count: 2000, price: 24.99, is_popular: false, is_best_value: false, sort_order: 4 },
            { name: 'Mega Pack', vote_count: 5000, price: 54.99, is_popular: false, is_best_value: false, sort_order: 5 },
            { name: 'Ultra Pack', vote_count: 10000, price: 99.99, is_popular: false, is_best_value: false, sort_order: 6 },
            { name: 'Premium Pack', vote_count: 25000, price: 199.99, is_popular: false, is_best_value: false, sort_order: 7 },
            { name: 'Champion Pack', vote_count: 50000, price: 349.99, is_popular: false, is_best_value: true, sort_order: 8 }
          ])
          .select();

        if (votePackInsertError) {
          console.error('❌ Error inserting vote packs:', votePackInsertError.message);
        } else {
          console.log(`✅ Inserted ${newVotePacks.length} sample vote pack(s)\n`);
        }
      }
    }

    // Check badges
    console.log('7️⃣ Checking badges...');
    const { data: badges, error: badgeError } = await supabase
      .from('badges')
      .select('*');

    if (badgeError) {
      console.error('❌ Error checking badges:', badgeError.message);
    } else {
      console.log(`✅ Found ${badges.length} badge(s)\n`);
      
      if (badges.length === 0) {
        console.log('8️⃣ Inserting sample badges...');
        const { data: newBadges, error: badgeInsertError } = await supabase
          .from('badges')
          .insert([
            { name: 'Quarterfinalist', description: 'Advanced to the quarter-finals', criteria: '{"min_rank": 25}' },
            { name: 'Top 100', description: 'Ranked in the top 100 contestants', criteria: '{"min_rank": 100}' },
            { name: 'Semi-Finalist', description: 'Advanced to the semi-finals', criteria: '{"min_rank": 10}' },
            { name: 'Finalist', description: 'Advanced to the finals', criteria: '{"min_rank": 5}' },
            { name: 'Winner', description: 'Won the contest', criteria: '{"min_rank": 1}' },
            { name: 'Popular Choice', description: 'Received over 10,000 votes', criteria: '{"min_votes": 10000}' },
            { name: 'Rising Star', description: 'Received first 100 votes', criteria: '{"min_votes": 100}' }
          ])
          .select();

        if (badgeInsertError) {
          console.error('❌ Error inserting badges:', badgeInsertError.message);
        } else {
          console.log(`✅ Inserted ${newBadges.length} sample badge(s)\n`);
        }
      }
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