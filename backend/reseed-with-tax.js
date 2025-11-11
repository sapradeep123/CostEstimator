const db = require('./database/db');

async function clearAndReseed() {
  try {
    console.log('Clearing existing data...');
    
    const tables = ['platforms', 'operating_systems', 'apps', 'products', 'additional_services'];
    
    for (const table of tables) {
      await db.query(`DELETE FROM ${table}`);
      console.log(`✓ Cleared ${table}`);
    }
    
    console.log('\nReseeding with tax information...');
    const { seedDatabase } = require('./database/seed');
    await seedDatabase();
    
    console.log('\n✅ Database reseeded successfully with GST tax settings!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

clearAndReseed();

