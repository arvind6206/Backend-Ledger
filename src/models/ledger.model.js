import mongoose from "mongoose";

const ledgerSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Account",
    required: [true, "Ledger must be associated with an account"],
    index: true,
    immutable: true,
  },
  amount: {
    type: Number,
    required: [true, "Amount is required for creating a ledger entry"],
    immutable: true,
  },
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Transaction",
    required: [true, "Ledger must be asscociated with a transaction"],
    index: true,
    immutable: true,
  },
  type: {
    type: String,
    enum: {
      values: ["CREDIT", "DEBIT"],
      message: "Type can be either CREDIT or DEBIT",
    },
    required: [true, "Ledger type is required"],
    immutable: true,
  },
});

function preventLedgermodification(){
    throw new Error("Ledger entries are immutable and can not be modified or deleted")
}

ledgerSchema.pre('findOneAndUpdate', preventLedgermodification)
ledgerSchema.pre('updateOne', preventLedgermodification)
ledgerSchema.pre('deleteOne', preventLedgermodification)
ledgerSchema.pre('remove', preventLedgermodification)
ledgerSchema.pre('deleteMany', preventLedgermodification)
ledgerSchema.pre('updateMany', preventLedgermodification)
ledgerSchema.pre('findOneAndDelete', preventLedgermodification)
ledgerSchema.pre('findOneAndReplace', preventLedgermodification)


export const LedgerModel = mongoose.model('Ledger', ledgerSchema)