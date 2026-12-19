const mongoose = require("mongoose");

const parentsSchema = new mongoose.Schema({

    parentName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phone: {
        type: String,
        required: true
    },

    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student"
    }

});

module.exports = mongoose.model("Parents", parentsSchema);