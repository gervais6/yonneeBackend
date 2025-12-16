const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Charger les variables d'environnement
dotenv.config();

// Initialiser l'application Express
const app = express();

// Connexion à MongoDB Atlas
const connectDB = async () => {
  try {
    console.log('🔗 Tentative de connexion à MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Atlas connecté avec succès!');
    console.log(`📁 Base de données: ${mongoose.connection.name}`);
    
    // Créer un admin par défaut si nécessaire
    await createDefaultAdmin();
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    console.log('💡 Vérifiez votre URI MongoDB dans .env');
    process.exit(1);
  }
};

// Fonction pour créer un admin par défaut
async function createDefaultAdmin() {
  try {
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    
    // Vérifier si un admin existe déjà
    const adminExists = await User.findOne({ email: 'admin@yonnee.com' });
    
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin123!', salt);
      
      await User.create({
        name: 'Admin',
        prenom: 'System',
        email: 'admin@yonnee.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      console.log('👑 Admin par défaut créé:');
      console.log('   Email: admin@yonnee.com');
      console.log('   Mot de passe: Admin123!');
    }
  } catch (error) {
    console.error('⚠️  Erreur création admin:', error.message);
  }
}

// Middleware CORS
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Middleware pour parser JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// Importer les routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/submissions', require('./routes/submissionRoutes'));


// Route racine
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API yónnee - Backend opérationnel',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        profile: 'GET /api/auth/me'
      },
      admin: {
        dashboard: 'GET /api/admin/dashboard',
        users: 'GET /api/admin/users',
        reservations: 'GET /api/admin/reservations',
        submissions: 'GET /api/admin/submissions'
      }
    }
  });
});

// Route de santé
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Serveur en bonne santé',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connecté' : 'déconnecté',
    uptime: process.uptime()
  });
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route non trouvée'
  });
});

// Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
  console.error('🔥 Erreur serveur:', err.message);
  console.error('Stack:', err.stack);
  
  res.status(err.status || 500).json({
    success: false,
    message: 'Erreur interne du serveur',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

// Démarrer le serveur
const startServer = async () => {
  try {
    // Connexion à la base de données
    await connectDB();
    
    const PORT = process.env.PORT || 8000;
    
    app.listen(PORT, () => {
      console.log(`
🎉 SERVEUR BACKEND DÉMARRÉ AVEC SUCCÈS!

📍 Port: ${PORT}
🌐 URL: http://localhost:${PORT}
📡 Environnement: ${process.env.NODE_ENV || 'development'}
🗄️  MongoDB: Atlas
🔐 JWT: ${process.env.JWT_SECRET ? 'Configuré' : 'Non configuré'}

🔗 Points d'accès:
   - http://localhost:${PORT} (API Root)
   - http://localhost:${PORT}/health (Santé)
   - http://localhost:${PORT}/api/auth/register (Inscription)
   - http://localhost:${PORT}/api/auth/login (Connexion)
   - http://localhost:${PORT}/api/admin/dashboard (Dashboard)

👑 Admin par défaut:
   Email: admin@yonnee.com
   Mot de passe: Admin123!

🔄 Prêt à recevoir des requêtes...
      `);
    });
  } catch (error) {
    console.error('❌ Impossible de démarrer le serveur:', error);
    process.exit(1);
  }
};

// Démarrer l'application
startServer();