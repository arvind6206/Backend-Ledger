import mongoose from 'mongoose'

const accountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Account must be associated with a user"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["ACTIVE", "FROZEN", "CLOSED"],
            message: "Status can be either ACTIVE, FROZEN or CLOSED",
        },
        default: "ACTIVE"

    },
    currency:{
        type: String,
        required: [true, "Currency is required fro creating an account"],
        default: "INR"
    },

},{timestamps: true})

accountSchema.index({user: 1, status: 1})

export const AccountModel = mongoose.model('Account', accountSchema)