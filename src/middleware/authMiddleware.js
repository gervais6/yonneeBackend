const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware de protection avec token
exports.protect = async (req, res, next) => {
  let token;

  // Vérifier le token dans les headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Non autorisé, token manquant'
    });
  }

  try {
    // Vérifier le token avec fallback pour le secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'votre_secret_jwt');
    
    // DEBUG: Voir ce qu'il y a dans le token
    console.log('🔍 Token décodé:', decoded);
    
    // Récupérer l'ID utilisateur (peut être "id" ou "userId")
    const userId = decoded.id || decoded.userId;
    
    if (!userId) {
      console.log('❌ Pas d\'ID utilisateur dans le token');
      return res.status(401).json({
        success: false,
        message: 'Token invalide'
      });
    }
    
    // Trouver l'utilisateur (sans password)
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé pour ID:', userId);
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }
    
    // Stocker l'utilisateur dans la requête
    req.user = user;
    req.userId = userId;
    
    console.log('✅ Utilisateur trouvé:', user.email);
    next();
    
  } catch (error) {
    console.error('🔥 Erreur vérification token:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expiré'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// Middleware pour vérifier le rôle admin
exports.admin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès non autorisé, rôle admin requis'
    });
  }
  next();
};