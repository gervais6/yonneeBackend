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
    console.log('🔗 Connexion à MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Atlas connecté!');
    console.log(`📁 Base: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('❌ Erreur MongoDB:', error.message);
    process.exit(1);
  }
};

connectDB();

// Middleware CORS
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Middleware pour parser JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);
  next();
});

// Modèle User simple
const userSchema = new mongoose.Schema({
  name: String,
  prenom: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Route racine
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API yónnee v1.0',
    endpoints: {
      register: 'POST /api/register',
      login: 'POST /api/login'
    }
  });
});

// Route santé
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Serveur en bonne santé',
    database: mongoose.connection.readyState === 1 ? 'connecté' : 'déconnecté',
    timestamp: new Date().toISOString()
  });
});

// Inscription
app.post('/api/register', async (req, res) => {
  try {
    console.log('📝 Inscription:', req.body.email);
    
    const { name, prenom, email, password } = req.body;
    
    // Validation
    if (!name || !prenom || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis'
      });
    }
    
    // Vérifier si l'email existe
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé'
      });
    }
    
    // Créer l'utilisateur
    const user = await User.create({
      name,
      prenom,
      email,
      password // Note: Dans production, hacher le mot de passe!
    });
    
    res.status(201).json({
      success: true,
      message: 'Inscription réussie!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('🔥 Erreur inscription:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Connexion
app.post('/api/login', async (req, res) => {
  try {
    console.log('🔐 Connexion:', req.body.email);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis'
      });
    }
    
    // Trouver l'utilisateur
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log(`❌ Utilisateur non trouvé: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    // Vérifier le mot de passe (simplifié pour test)
    // En production, utiliser bcrypt
    if (user.password !== password) {
      console.log(`❌ Mot de passe incorrect pour: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }
    
    console.log(`✅ Connexion réussie pour: ${email}`);
    
    res.json({
      success: true,
      message: 'Connexion réussie!',
      token: 'fake-jwt-token-for-now',
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('🔥 Erreur connexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route non trouvée'
  });
});

// Gestionnaire d'erreurs
app.use((err, req, res, next) => {
  console.error('🔥 Erreur:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Erreur interne du serveur'
  });
});

// Démarrer le serveur
const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`
🎉 SERVEUR BACKEND DÉMARRÉ!

📍 Port: ${PORT}
🌐 URL: http://localhost:${PORT}
📡 Mode: ${process.env.NODE_ENV || 'development'}
🗄️  MongoDB: Atlas

🔗 Endpoints:
   - GET  /           → Info API
   - GET  /health     → Santé serveur
   - POST /api/register → Inscription
   - POST /api/login    → Connexion

🔄 En attente de requêtes...
  `);
});