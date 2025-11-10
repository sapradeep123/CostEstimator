# PostgreSQL Database Setup

## Prerequisites
- PostgreSQL installed and running
- PostgreSQL username: `postgres`
- PostgreSQL password: `postgres`

## Setup Steps

### 1. Create Database
Run the following command to create the database:
```bash
cd backend
node database/create-db.js
```

### 2. Seed Sample Data
Run the seed script to populate the database with sample data:
```bash
npm run seed
```

This will create all tables and insert sample data for:
- 10 Platforms
- 10 Operating Systems
- 14 Apps
- 14 Products
- 14 Additional Services

### 3. Start the Server
```bash
npm start
```

## Database Configuration

The database connection is configured in `backend/database/db.js`:
- Database: `cost_estimator`
- Host: `localhost`
- Port: `5432`
- User: `postgres`
- Password: `postgres`

To change these settings, edit the `Pool` configuration in `backend/database/db.js`.

## Excel Upload Process

The Excel upload now uses a **temporary table approach**:

1. **Create Temporary Table**: A temporary table is created for each sheet
2. **Insert Data**: Valid data from Excel is inserted into the temporary table
3. **Check Duplicates**: 
   - Duplicates within the file are detected
   - Duplicates against existing database records are detected
4. **Insert to Main Table**: Only non-duplicate items are inserted into the main table
5. **Clean Up**: Temporary table is dropped

This ensures **no ambiguity** in the master data - duplicates are identified and reported before any changes are made to the main tables.

## Sample Data

All sample data is stored in `backend/database/seed.js`. To add more sample data or modify existing data, edit this file and run `npm run seed` again.

**Note**: The seed script uses `ON CONFLICT DO NOTHING`, so running it multiple times won't create duplicates.

