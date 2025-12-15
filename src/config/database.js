const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('🔗 Tentative de connexion à MongoDB Atlas...');
    
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('✅ MongoDB Atlas connecté avec succès!');
    console.log(`📁 Base de données: ${mongoose.connection.name}`);
    
    return mongoose.connection;
  } catch (error) {
    console.error(`❌ Erreur de connexion MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;