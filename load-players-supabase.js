#!/usr/bin/env node

/**
 * Load FIFA 2026 Players to Supabase with Automatic Valuation
 *
 * Usage: node load-players-supabase.js
 *
 * Requires:
 * - SUPABASE_URL and SUPABASE_KEY in .env or environment
 * - FIFA2026_PLAYERS.csv in the current directory
 */

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Error: SUPABASE_URL and SUPABASE_KEY not found in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Calculate age in years from birth date
 */
function getAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/**
 * Calculate age multiplier based on player's age
 * Peak performance: 25-32 (1.0x)
 * Young talent: 22-24 (1.1x)
 * Old/Very young: <22 or >32 (0.9x)
 */
function getAgeMultiplier(birthDate) {
  const age = getAge(birthDate);
  if (age >= 22 && age <= 24) return 1.1;
  if (age >= 25 && age <= 32) return 1.0;
  return 0.9;
}

/**
 * Calculate experience multiplier based on international caps
 * Formula: 1 + (caps / 200)
 */
function getExperienceMultiplier(caps) {
  return 1 + (parseInt(caps) / 200);
}

/**
 * Get position multiplier
 * FWD: 1.2, MID: 1.0, DEF: 0.9, GK: 0.8
 */
function getPositionMultiplier(position) {
  const multipliers = {
    'FWD': 1.2,
    'MID': 1.0,
    'DEF': 0.9,
    'GK': 0.8
  };
  return multipliers[position] || 1.0;
}

/**
 * Calculate player value
 * Formula: (fifa_rating * 0.35) * age_mult * experience_mult * position_mult
 */
function calculatePlayerValue(player) {
  const baseValue = parseInt(player.fifa_rating) * 0.35;
  const ageMult = getAgeMultiplier(player.birth_date);
  const expMult = getExperienceMultiplier(player.international_caps);
  const posMult = getPositionMultiplier(player.position);

  return Math.round(baseValue * ageMult * expMult * posMult * 100) / 100;
}

/**
 * Assign value category based on calculated value
 * ELITE: 24+, MUY_BUENO: 18-23, BUENO: 12-17, REGULAR: 6-11, EMERGENTE: <6
 */
function getValueCategory(calculatedValue) {
  if (calculatedValue >= 24) return 'ELITE';
  if (calculatedValue >= 18) return 'MUY_BUENO';
  if (calculatedValue >= 12) return 'BUENO';
  if (calculatedValue >= 6) return 'REGULAR';
  return 'EMERGENTE';
}

/**
 * Main function to load players
 */
async function loadPlayers() {
  const csvPath = path.join(__dirname, 'FIFA2026_PLAYERS.csv');

  if (!fs.existsSync(csvPath)) {
    console.error(`❌ Error: FIFA2026_PLAYERS.csv not found at ${csvPath}`);
    process.exit(1);
  }

  const players = [];
  let processed = 0;
  let loaded = 0;

  console.log('📖 Reading CSV file...');

  // Read and parse CSV
  await new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        const calculatedValue = calculatePlayerValue(row);
        const valueCategory = getValueCategory(calculatedValue);

        players.push({
          name: row.name.trim(),
          country_code: row.country_code.trim(),
          position: row.position.trim(),
          birth_date: row.birth_date.trim(),
          fifa_rating: parseInt(row.fifa_rating),
          international_caps: parseInt(row.international_caps),
          international_goals: parseInt(row.international_goals),
          club: row.club.trim(),
          height_cm: parseInt(row.height_cm),
          weight_kg: parseInt(row.weight_kg),
          foot: row.foot.trim(),
          calculated_value: calculatedValue,
          value_category: valueCategory,
          badge_status: 'NORMAL',
          form_rating: 75,
          last_updated: new Date().toISOString(),
          created_at: new Date().toISOString()
        });
        processed++;
      })
      .on('end', resolve)
      .on('error', reject);
  });

  console.log(`✅ CSV parsed: ${processed} players read`);

  // Insert players in batches of 50
  console.log('📤 Uploading to Supabase...');

  for (let i = 0; i < players.length; i += 50) {
    const batch = players.slice(i, i + 50);
    const { error, data } = await supabase
      .from('footballers_profiles')
      .insert(batch);

    if (error) {
      console.error(`❌ Batch ${i / 50 + 1} failed:`, error);
      console.error('Failed records:', batch.slice(0, 3)); // Show first 3 records of failed batch
    } else {
      loaded += batch.length;
      console.log(`✅ Batch ${i / 50 + 1}: ${batch.length} players loaded (Total: ${loaded})`);
    }
  }

  // Verify data
  console.log('\n📊 Verification queries...');

  const { data: stats, error: statsError } = await supabase
    .from('footballers_profiles')
    .select('calculated_value, value_category')
    .limit(1);

  if (!statsError && stats) {
    const { count } = await supabase
      .from('footballers_profiles')
      .select('*', { count: 'exact' });

    const { data: countByCategory } = await supabase
      .from('footballers_profiles')
      .select('value_category')
      .then(({ data }) => {
        const categories = {};
        data?.forEach(player => {
          categories[player.value_category] = (categories[player.value_category] || 0) + 1;
        });
        return { data: categories };
      });

    console.log(`\n📈 Load Summary:`);
    console.log(`   Total Players: ${count}`);
    console.log(`   Value Distribution:`);

    const { data: distribution } = await supabase
      .rpc('get_value_distribution');

    if (distribution) {
      distribution.forEach(cat => {
        console.log(`     - ${cat.value_category}: ${cat.count} players (${cat.avg_value} avg)`);
      });
    }

    // Check if $100 budget can buy 4 ELITE players
    const { data: elites } = await supabase
      .from('footballers_profiles')
      .select('calculated_value')
      .eq('value_category', 'ELITE')
      .order('calculated_value', { ascending: true })
      .limit(4);

    if (elites && elites.length === 4) {
      const totalCost = elites.reduce((sum, p) => sum + p.calculated_value, 0);
      console.log(`\n💰 Budget Check ($100):`);
      console.log(`   Cheapest 4 ELITE players cost: $${totalCost.toFixed(2)}`);
      console.log(`   Budget feasible: ${totalCost <= 100 ? '✅ YES' : '❌ NO'}`);
    }
  }

  console.log('\n🎉 Import complete!');
}

// Run the function
loadPlayers().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
