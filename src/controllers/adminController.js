const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Submission = require('../models/Submission');

// Dashboard statistiques
exports.getDashboardStats = async (req, res) => {
  try {
    // Récupérer les données
    const [
      totalUsers,
      totalReservations,
      totalSubmissions,
      users,
      reservations,
      submissions
    ] = await Promise.all([
      User.countDocuments(),
      Reservation.countDocuments(),
      Submission.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5),
      Reservation.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
      Submission.find().populate('createdBy', 'name email').sort({ departure_date: 1 }).limit(5)
    ]);

    // Calculer les statistiques
    const totalKilos = submissions.reduce((sum, sub) => sum + (sub.kilos || 0), 0);
    const totalPrice = submissions.reduce((sum, sub) => sum + (sub.price || 0), 0);
    
    // Réservations par statut
    const reservationsByStatus = await Reservation.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalReservations,
        totalSubmissions,
        totalKilos,
        totalPrice,
        reservationsByStatus
      },
      recentData: {
        users,
        reservations,
        submissions
      }
    });
  } catch (error) {
    console.error('🔥 Erreur récupération dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// Obtenir tous les utilisateurs
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error('🔥 Erreur récupération users:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// Obtenir toutes les réservations
exports.getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('user', 'name prenom email phone')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations
    });
  } catch (error) {
    console.error('🔥 Erreur récupération réservations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// Mettre à jour le statut d'une réservation
exports.updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const reservation = await Reservation.findById(id);
    
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Mettre à jour le statut
    reservation.status = status;
    reservation.statuses.push({
      status: status,
      updatedAt: new Date(),
      updatedBy: req.user.id
    });

    await reservation.save();

    res.status(200).json({
      success: true,
      message: 'Statut mis à jour avec succès',
      reservation
    });
  } catch (error) {
    console.error('🔥 Erreur mise à jour statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// Supprimer une réservation
exports.deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;

    const reservation = await Reservation.findByIdAndDelete(id);
    
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Réservation supprimée avec succès'
    });
  } catch (error) {
    console.error('🔥 Erreur suppression réservation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// Gestion des soumissions (départs)
exports.getAllSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate('createdBy', 'name email')
      .sort({ departure_date: 1 });
    
    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions
    });
  } catch (error) {
    console.error('🔥 Erreur récupération soumissions:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

exports.createSubmission = async (req, res) => {
  try {
    const { company, from, to, kilos, departure_date, price } = req.body;

    // Validation
    if (!company || !from || !to || !kilos || !departure_date || !price) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis'
      });
    }

    const submission = await Submission.create({
      company,
      from,
      to,
      kilos: parseFloat(kilos),
      departure_date: new Date(departure_date),
      price: parseFloat(price),
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Départ créé avec succès',
      submission
    });
  } catch (error) {
    console.error('🔥 Erreur création soumission:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

exports.updateSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { company, from, to, kilos, departure_date, price } = req.body;

    const submission = await Submission.findById(id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Soumission non trouvée'
      });
    }

    // Mettre à jour les champs
    submission.company = company || submission.company;
    submission.from = from || submission.from;
    submission.to = to || submission.to;
    submission.kilos = kilos ? parseFloat(kilos) : submission.kilos;
    submission.departure_date = departure_date ? new Date(departure_date) : submission.departure_date;
    submission.price = price ? parseFloat(price) : submission.price;

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Soumission mise à jour avec succès',
      submission
    });
  } catch (error) {
    console.error('🔥 Erreur mise à jour soumission:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

exports.deleteSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await Submission.findByIdAndDelete(id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Soumission non trouvée'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Soumission supprimée avec succès'
    });
  } catch (error) {
    console.error('🔥 Erreur suppression soumission:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};