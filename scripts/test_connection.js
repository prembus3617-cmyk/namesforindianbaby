require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

async function testConnection() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;
    
    if (!MONGODB_URI) {
      console.error('❌ MONGODB_URI is not defined in .env.local');
      return;
    }

    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    
    console.log('✅ Success! Connected to MongoDB Atlas cluster (AarambhCluster0) successfully.');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();