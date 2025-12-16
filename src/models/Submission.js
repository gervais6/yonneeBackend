const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  company: {
    type: String,
    required: [true, "Le nom de l'entreprise est requis"],
    trim: true
  },
  from: {
    type: String,
    required: [true, 'La ville de départ est requise'],
    trim: true
  },
  to: {
    type: String,
    required: [true, 'La ville de destination est requise'],
    trim: true
  },
  kilos: {
    type: Number,
    required: [true, 'Le poids est requis'],
    min: [0, 'Le poids ne peut pas être négatif']
  },
  departure_date: {
    type: Date,
    required: [true, 'La date de départ est requise']
  },
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Submission', submissionSchema);