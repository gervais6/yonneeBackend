const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Inscription
exports.register = async (req, res) => {
    try {
        const { name, prenom, email, password, telephone } = req.body;
        
        console.log('📝 Données reçues:', { name, prenom, email, telephone });
        
        // Validation
        if (!name || !prenom || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Tous les champs sont requis"
            });
        }
        
        // Vérifier si l'utilisateur existe déjà
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Cet email est déjà utilisé"
            });
        }
        
        // Hacher le mot de passe AVANT de créer l'utilisateur
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        console.log('🔐 Mot de passe haché');
        
        // Créer l'utilisateur avec le mot de passe haché
        const user = await User.create({
            name,
            prenom,
            email,
            password: hashedPassword,
            telephone: telephone || '',
            role: email.includes('admin') ? 'admin' : 'user',
            isVerified: email.includes('admin')
        });
        
        console.log('✅ Utilisateur créé:', user.email);
        
        // Créer le token JWT - CORRECTION ICI
        const token = jwt.sign(
            {
                id: user._id,  // "id" au lieu de "userId"
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET || 'votre_secret_jwt',
            { expiresIn: '24h' }
        );
        
        // Retourner la réponse
        const userResponse = {
            id: user._id,
            name: user.name,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            role: user.role,
            isVerified: user.isVerified,
            createdAt: user.createdAt
        };
        
        res.status(201).json({
            success: true,
            message: 'Inscription réussie !',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('❌ Erreur inscription:', error);
        
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Cet email est déjà utilisé"
            });
        }
        
        res.status(500).json({
            success: false,
            message: "Erreur serveur lors de l'inscription"
        });
    }
};

// Connexion standard
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('🔐 Tentative connexion:', email);
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email et mot de passe requis"
            });
        }
        
        const user = await User.findOne({ email }).select('+password');
        
        if (!user) {
            console.log('❌ Utilisateur non trouvé:', email);
            return res.status(401).json({
                success: false,
                message: "Identifiants incorrects"
            });
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            console.log('❌ Mot de passe incorrect pour:', email);
            return res.status(401).json({
                success: false,
                message: "Identifiants incorrects"
            });
        }
        
        // Créer le token - CORRECTION ICI
        const token = jwt.sign(
            {
                id: user._id,  // "id" au lieu de "userId"
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET || 'votre_secret_jwt',
            { expiresIn: '24h' }
        );
        
        const userResponse = {
            id: user._id,
            name: user.name,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            role: user.role,
            isVerified: user.isVerified,
            createdAt: user.createdAt
        };
        
        console.log('✅ Connexion réussie pour:', email, 'Rôle:', user.role);
        
        res.status(200).json({
            success: true,
            message: 'Connexion réussie !',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('❌ Erreur connexion:', error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur lors de la connexion"
        });
    }
};

// Connexion admin
exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('👑 Tentative connexion admin:', email);
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email et mot de passe requis"
            });
        }
        
        const user = await User.findOne({ email }).select('+password');
        
        if (!user) {
            console.log('❌ Admin non trouvé:', email);
            return res.status(401).json({
                success: false,
                message: "Identifiants admin incorrects"
            });
        }
        
        if (user.role !== 'admin') {
            console.log('❌ Pas un admin:', email, 'Rôle:', user.role);
            return res.status(403).json({
                success: false,
                message: "Accès admin refusé"
            });
        }
        
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            console.log('❌ Mot de passe admin incorrect');
            return res.status(401).json({
                success: false,
                message: "Identifiants admin incorrects"
            });
        }
        
        // Créer le token admin - CORRECTION ICI
        const token = jwt.sign(
            {
                id: user._id,  // "id" au lieu de "userId"
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET || 'votre_secret_jwt',
            { expiresIn: '8h' }
        );
        
        const userResponse = {
            id: user._id,
            name: user.name,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            role: user.role,
            isVerified: user.isVerified,
            createdAt: user.createdAt
        };
        
        console.log('✅ Connexion admin réussie pour:', email);
        
        res.status(200).json({
            success: true,
            message: 'Connexion admin réussie !',
            token,
            user: userResponse
        });
        
    } catch (error) {
        console.error('❌ Erreur connexion admin:', error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur lors de la connexion admin"
        });
    }
};

// Get current user profile
exports.getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(404).json({
                success: false,
                message: "Utilisateur non trouvé"
            });
        }
        
        const userResponse = {
            id: req.user._id,
            name: req.user.name,
            prenom: req.user.prenom,
            email: req.user.email,
            telephone: req.user.telephone,
            role: req.user.role,
            isVerified: req.user.isVerified,
            createdAt: req.user.createdAt
        };
        
        res.status(200).json({
            success: true,
            user: userResponse
        });
        
    } catch (error) {
        console.error('❌ Erreur getMe:', error);
        res.status(500).json({
            success: false,
            message: "Erreur serveur"
        });
    }
};