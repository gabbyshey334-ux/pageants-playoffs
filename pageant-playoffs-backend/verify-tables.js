require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function verifyTables() {
  console.log('🔍 Verifying PageantPlayoffs Database Tables...\n');

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );

    // List of required tables
    const requiredTables = [
      'users',
      'contests',
      'contestants',
      'votes',
      'payments',
      'comments',
      'payouts',
      'vote_packs',
      'notifications',
      'badges'
    ];

    console.log('📋 Checking required database tables...\n');

    for (const table of requiredTables) {
      try {
        const { data, error } = await supabase
          .from(table)
          .select('count')
          .limit(1);

        if (error) {
          console.log(`❌ ${table}: ERROR - ${error.message}`);
        } else {
          console.log(`✅ ${table}: OK`);
        }
      } catch (tableError) {
        console.log(`❌ ${table}: FAILED - ${tableError.message}`);
      }
    }

    console.log('\n📋 Checking sample data...\n');

    // Check vote packs
    try {
      const { data: votePacks, error: votePackError } = await supabase
        .from('vote_packs')
        .select('*')
        .limit(5);

      if (votePackError) {
        console.log(`❌ Vote packs: ERROR - ${votePackError.message}`);
      } else {
        console.log(`✅ Vote packs: Found ${votePacks.length} records`);
        if (votePacks.length > 0) {
          console.log('Sample vote packs:');
          votePacks.forEach(pack => {
            console.log(`  - ${pack.name}: ${pack.vote_count} votes for $${pack.price}`);
          });
        }
      }
    } catch (error) {
      console.log(`❌ Vote packs check failed: ${error.message}`);
    }

    // Check contests
    try {
      const { data: contests, error: contestError } = await supabase
        .from('contests')
        .select('*')
        .limit(5);

      if (contestError) {
        console.log(`❌ Contests: ERROR - ${contestError.message}`);
      } else {
        console.log(`\n✅ Contests: Found ${contests.length} records`);
        if (contests.length > 0) {
          console.log('Sample contests:');
          contests.forEach(contest => {
            console.log(`  - ${contest.title} (${contest.level})`);
          });
        }
      }
    } catch (error) {
      console.log(`❌ Contests check failed: ${error.message}`);
    }

    // Check badges
    try {
      const { data: badges, error: badgeError } = await supabase
        .from('badges')
        .select('*')
        .limit(5);

      if (badgeError) {
        console.log(`❌ Badges: ERROR - ${badgeError.message}`);
      } else {
        console.log(`\n✅ Badges: Found ${badges.length} records`);
        if (badges.length > 0) {
          console.log('Sample badges:');
          badges.forEach(badge => {
            console.log(`  - ${badge.name}: ${badge.description}`);
          });
        }
      }
    } catch (error) {
      console.log(`❌ Badges check failed: ${error.message}`);
    }

    console.log('\n🎉 Table verification complete!');
    console.log('If all tables show ✅, your database is properly configured.');

  } catch (error) {
    console.error('❌ Verification failed:', error.message);
    process.exit(1);
  }
}

verifyTables();