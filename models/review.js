
const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema({

    Comment: {
    type:String,
    required: true,
    trim: true,
    
    },

    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true,
    },

    Date: {
        type: Date,
        default: Date.now,

    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",

    },
    

});


module.exports=mongoose.model("Review",ReviewSchema);
