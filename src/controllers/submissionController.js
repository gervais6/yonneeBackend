// @desc    Get all submissions (public)
// @route   GET /api/submissions
// @access  Public
const getAllSubmissionsPublic = async (req, res) => {
  try {
    // Récupérer seulement les soumissions à venir (départs futurs)
    const currentDate = new Date();
    
    const submissions = await Submission.find({
      departure_date: { $gte: currentDate } // Seulement les départs futurs
    })
      .select('company from to kilos departure_date price status')
      .sort({ departure_date: 1 })
      .lean();
    
    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions
    });
  } catch (error) {
    console.error('🔥 Erreur récupération soumissions publiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Get submission by ID (public)
// @route   GET /api/submissions/:id
// @access  Public
const getSubmissionByIdPublic = async (req, res) => {
  try {
    const { id } = req.params;
    
    const submission = await Submission.findById(id)
      .select('company from to kilos departure_date price status createdBy')
      .populate('createdBy', 'name email')
      .lean();
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Soumission non trouvée'
      });
    }
    
    res.status(200).json({
      success: true,
      submission
    });
  } catch (error) {
    console.error('🔥 Erreur récupération soumission:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Create a reservation for a submission
// @route   POST /api/submissions/:id/reservations
// @access  Public (ou Private si vous voulez authentification)
const createReservationForSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, prenom, email, num, kilos } = req.body;

    // Vérifier si la soumission existe
    const submission = await Submission.findById(id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Départ non trouvé'
      });
    }

    // Vérifier si il y a assez de kilos disponibles
    if (kilos > submission.kilos) {
      return res.status(400).json({
        success: false,
        message: `Kilos insuffisants. Disponible: ${submission.kilos} kg`
      });
    }

    // Calculer le prix total
    const totalPrice = kilos * submission.price;

    // Créer la réservation
    const reservation = await Reservation.create({
      submission: id,
      nom,
      prenom,
      email,
      phone: num,
      kilos: parseFloat(kilos),
      totalPrice,
      status: 'pending',
      statuses: [{
        status: 'pending',
        updatedAt: new Date()
      }]
    });

    // Mettre à jour les kilos disponibles
    submission.kilos -= parseFloat(kilos);
    await submission.save();

    res.status(201).json({
      success: true,
      message: 'Réservation créée avec succès',
      reservation
    });
  } catch (error) {
    console.error('🔥 Erreur création réservation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};