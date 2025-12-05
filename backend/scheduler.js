import cron from 'node-cron';
import dotenv from 'dotenv';
import dailyRedditFetch from './jobs/dailyRedditFetch.js';
import weeklyRefresh from './jobs/weeklyRefresh.js';
import dailyTrendScan from './jobs/dailyTrendScan.js';
import monthlySnapshots from './jobs/monthlySnapshots.js';
import runNightlyCleanup from './nlp/nightlyCleanup.js';

dotenv.config();

console.log('📅 Initializing Scheduler...');

// ========================================
// 🧪 TEST SCHEDULE (Temporary - for testing only)
// ========================================
// Schedule: Daily Reddit Fetch at 11:05 AM Pakistan Time (06:05 UTC)
// Format: minute hour day month dayOfWeek
cron.schedule('6 11 * * *', async () => {
  console.log('\n⏰ [TEST: 06:05 UTC / 11:05 AM Pakistan] Starting Daily Reddit Fetch...');
  try {
    await dailyRedditFetch();
    console.log('✅ Daily Reddit Fetch completed');
  } catch (error) {
    console.error('❌ Daily Reddit Fetch failed:', error);
  }
}, {
  scheduled: true,
  timezone: "Asia/Karachi"
});

// Schedule 1: Daily Reddit Fetch (01:00 UTC) - Fetch new mentions before trend scan
// TEMPORARILY DISABLED FOR TESTING
cron.schedule('0 1 * * *', async () => {
  console.log('\n⏰ [01:00 UTC] Starting Daily Reddit Fetch...');
  try {
    await dailyRedditFetch();
    console.log('✅ Daily Reddit Fetch completed');
  } catch (error) {
    console.error('❌ Daily Reddit Fetch failed:', error);
  }
}, {
  scheduled: false, // DISABLED FOR TESTING
  timezone: "UTC"
});

// Schedule 2: Weekly Full Refresh (Sundays 02:00 UTC)
// TEMPORARILY DISABLED FOR TESTING
cron.schedule('52 5 * * 0', async () => {
  console.log('\n⏰ [Sunday 02:00 UTC] Starting Weekly Full Refresh...');
  try {
    await weeklyRefresh();
    console.log('✅ Weekly Full Refresh completed');
  } catch (error) {
    console.error('❌ Weekly Full Refresh failed:', error);
  }
}, {
  scheduled: true,
  timezone: "UTC"
});

// Schedule 3: Daily Trend Scan (03:00 UTC) - After Reddit fetch
// TEMPORARILY DISABLED FOR TESTING
cron.schedule('0 3 * * *', async () => {
  console.log('\n⏰ [03:00 UTC] Starting Daily Trend Scan...');
  try {
    await dailyTrendScan();
    console.log('✅ Daily Trend Scan completed');
  } catch (error) {
    console.error('❌ Daily Trend Scan failed:', error);
  }
}, {
  scheduled: false, // DISABLED FOR TESTING
  timezone: "UTC"
});


cron.schedule('18 6 * * *', async () => {
  console.log('\n⏰ [04:00 UTC] Starting Nightly Cleanup...');
  try {
    await runNightlyCleanup();
    console.log('✅ Nightly Cleanup completed');
  } catch (error) {
    console.error('❌ Nightly Cleanup failed:', error);
  }
}, {
  scheduled: true, 
  timezone: "UTC"
});

// Schedule 5: Monthly Ranking Snapshots (1st of month 00:00 UTC)
// TEMPORARILY DISABLED FOR TESTING
cron.schedule('0 0 1 * *', async () => {
  console.log('\n⏰ [1st of Month 00:00 UTC] Starting Monthly Snapshots...');
  try {
    await monthlySnapshots();
    console.log('✅ Monthly Snapshots completed');
  } catch (error) {
    console.error('❌ Monthly Snapshots failed:', error);
  }
}, {
  scheduled: false, // DISABLED FOR TESTING
  timezone: "UTC"
});

console.log('✅ Scheduler initialized:');
console.log('   🧪 TEST MODE: Daily Reddit Fetch: 06:05 UTC (11:05 AM Pakistan) - ACTIVE');
console.log('   📥 Daily Reddit Fetch: 01:00 UTC - DISABLED (for testing)');
console.log('   🔄 Weekly Full Refresh: Sunday 02:00 UTC - ACTIVE');
console.log('   📈 Daily Trend Scan: 03:00 UTC - DISABLED (for testing)');
console.log('   🗑️ Nightly Cleanup: 04:00 UTC - ACTIVE');
console.log('   📊 Monthly Snapshots: 1st of month 00:00 UTC - DISABLED (for testing)');


