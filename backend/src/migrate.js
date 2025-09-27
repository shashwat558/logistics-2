const { query } = require('./config/database');

const createTables = async () => {
  try {
    console.log('Creating database tables...');

    // Create transfers table
    const createTransfersTable = `
      CREATE TABLE IF NOT EXISTS transfers (
        id SERIAL PRIMARY KEY,
        asset_id VARCHAR(255) NOT NULL,
        from_owner VARCHAR(255) NOT NULL,
        to_owner VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        consensus_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
        raw_message TEXT NOT NULL,
        transaction_id VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;

    await query(createTransfersTable);

    // Create indexes for better performance
    const createIndexes = [
      'CREATE INDEX IF NOT EXISTS idx_transfers_asset_id ON transfers(asset_id);',
      'CREATE INDEX IF NOT EXISTS idx_transfers_consensus_timestamp ON transfers(consensus_timestamp);',
      'CREATE INDEX IF NOT EXISTS idx_transfers_transaction_id ON transfers(transaction_id);',
      'CREATE INDEX IF NOT EXISTS idx_transfers_from_owner ON transfers(from_owner);',
      'CREATE INDEX IF NOT EXISTS idx_transfers_to_owner ON transfers(to_owner);',
      'CREATE INDEX IF NOT EXISTS idx_transfers_location ON transfers(location);'
    ];

    for (const indexQuery of createIndexes) {
      await query(indexQuery);
    }

    console.log('Database tables created successfully!');
  } catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
};

const dropTables = async () => {
  try {
    console.log('Dropping database tables...');
    await query('DROP TABLE IF EXISTS transfers CASCADE;');
    console.log('Database tables dropped successfully!');
  } catch (error) {
    console.error('Error dropping tables:', error);
    throw error;
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  const command = process.argv[2];
  
  if (command === 'up') {
    createTables()
      .then(() => {
        console.log('Migration completed successfully!');
        process.exit(0);
      })
      .catch(error => {
        console.error('Migration failed:', error);
        process.exit(1);
      });
  } else if (command === 'down') {
    dropTables()
      .then(() => {
        console.log('Migration rollback completed successfully!');
        process.exit(0);
      })
      .catch(error => {
        console.error('Migration rollback failed:', error);
        process.exit(1);
      });
  } else {
    console.log('Usage: node migrate.js [up|down]');
    process.exit(1);
  }
}

module.exports = {
  createTables,
  dropTables
};
