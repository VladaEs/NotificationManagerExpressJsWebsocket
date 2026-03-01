const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim:true,
    },
    api_key:{
        type: String,
        required: true,
        unique: true,
    },
    edited_by:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, {timestamps: true});


module.exports = mongoose.model('company', companySchema);