const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
    company: {
        type: String,
        required: [true, 'Le nom de l\'entreprise est requis'],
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
        required: [true, 'Le nombre de kilos est requis'],
        min: [1, 'Minimum 1 kilo']
    },
    departure_date: {
        type: Date,
        required: [true, 'La date de départ est requise'],
        validate: {
            validator: function(value) {
                return value > new Date();
            },
            message: 'La date de départ doit être dans le futur'
        }
    },
    price: {
        type: Number,
        required: [true, 'Le prix est requis'],
        min: [1, 'Le prix doit être supérieur à 0']
    },
    available_kilos: {
        type: Number,
        default: function() {
            return this.kilos;
        }
    },
    status: {
        type: String,
        enum: ['disponible', 'complet', 'annulé', 'terminé'],
        default: 'disponible'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index pour les recherches
tripSchema.index({ from: 1, to: 1, departure_date: 1 });
tripSchema.index({ status: 1 });

module.exports = mongoose.model('Trip', tripSchema);