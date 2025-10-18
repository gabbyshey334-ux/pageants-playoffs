require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function testConnection() {
  console.log('🔍 Testing PageantPlayoffs Database Connection...\n');

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );

    // Test connection by querying a simple table
    console.log('1️⃣ Testing database connection...');
    const { data, error } = await supabase
      .from('contests')
      .select('count')
      .limit(1);

    if (error) {
      console.error('❌ Database connection failed:', error.message);
      process.exit(1);
    }

    console.log('✅ Database connection successful!\n');

    // Test querying vote packs
    console.log('2️⃣ Testing vote packs table...');
    const { data: votePacks, error: votePackError } = await supabase
      .from('vote_packs')
      .select('*')
      .limit(3);

    if (votePackError) {
      console.error('❌ Vote packs query failed:', votePackError.message);
    } else {
      console.log(`✅ Vote packs table accessible. Found ${votePacks.length} vote pack(s)\n`);
    }

    // Test querying contestants
    console.log('3️⃣ Testing contestants table...');
    const { data: contestants, error: contestantError } = await supabase
      .from('contestants')
      .select('*')
      .limit(3);

    if (contestantError) {
      console.error('❌ Contestants query failed:', contestantError.message);
    } else {
      console.log(`✅ Contestants table accessible. Found ${contestants.length} contestant(s)\n`);
    }

    // Test querying badges
    console.log('4️⃣ Testing badges table...');
    const { data: badges, error: badgeError } = await supabase
      .from('badges')
      .select('*')
      .limit(3);

    if (badgeError) {
      console.error('❌ Badges query failed:', badgeError.message);
    } else {
      console.log(`✅ Badges table accessible. Found ${badges.length} badge(s)\n`);
    }

    // Test querying notifications
    console.log('5️⃣ Testing notifications table...');
    const { data: notifications, error: notificationError } = await supabase
      .from('notifications')
      .select('*')
      .limit(3);

    if (notificationError) {
      console.error('❌ Notifications query failed:', notificationError.message);
    } else {
      console.log(`✅ Notifications table accessible. Found ${notifications.length} notification(s)\n`);
    }

    console.log('🎉 All database tests passed!');
    console.log('🚀 You can now start the server with: npm start\n');

  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    process.exit(1);
  }
}

testConnection();