import { AccountModel } from "../models/account.model"
import { LedgerModel } from "../models/ledger.model.js"
import { TransactionModel } from "../models/transaction.model.js"
import mongoose from 'mongoose'
import emailService from "../services/email.service.js"

export const createTransaction = async (req, res) => {
    try {
        const {fromAccount, toAccount, amount, idempotencyKey} = req.body
        if(!fromAccount || !toAccount || !amount || !idempotencyKey){
            return res.status(400).json({
                msg: "fromAccount, toAccount, amount and idempotencyKey are required"
            })
        }

        const fromUserAccount = await AccountModel.findOne({
            _id: fromAccount
        })

        const toUserAccount = await AccountModel.findOne({
            _id: toAccount
        })

        if(!fromUserAccount || !toUserAccount){
            return res.status(400).json({
                msg: "Invalid fromAccount or toAccount"
            })
        }

        //validate idempotency key
        const isTransactionAlreadyExist = await TransactionModel.findOne({
            idempotencyKey: idempotencyKey
        })

        if(isTransactionAlreadyExist){
            if(isTransactionAlreadyExist.status === "COMPLETED"){
                return res.status(200).json({
                    msg: "Transaction already processed",
                    transaction: isTransactionAlreadyExist
                })
            }

             if(isTransactionAlreadyExist.status === "PENDING"){
                return res.status(200).json({
                    msg: "Transaction is still processing",
                })
            }

            if(isTransactionAlreadyExist.status === "FAILED"){
                return res.status(500).json({
                    msg: "Transaction processing failed, please retry",
                })
            }

            if(isTransactionAlreadyExist.status === "REVERSED"){
                return res.status(500).json({
                    msg: "Transaction was reversed, please retry",
                })
            }
            
        }

        if(fromUserAccount !== "ACTIVE" || toUserAccount !== "ACTIVE"){
            return res.status(400).json({
                msg: "Both fromAccount and toAccount must be ACTIVE to process the transaction"
            })
        }

        const balance = await fromUserAccount.getBalance()
        if(balance < amount){
            return res.status(400).json({
                msg: `Insufficient balance.. Current balance is ${balance}. Requested amount is ${amount}`
            })
        }

        //create transaction

        const session = await mongoose.startSession()
        session.startTransaction()

        const transaction = await TransactionModel.create({
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        }, {session})

        const debitLedgerEntry = await LedgerModel.create({
            account: fromAccount,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT",
        }, {session})

        const creditLedgerEntry = await LedgerModel.create({
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }, {session})

        transaction.status = "COMPLETED",
        await transaction.save({session})
        session.endSession()

        //send email notification

        await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)

        return res.status(201).json({
            msg: "Transaction completed successfully",
            transaction: transaction
        })

    } catch (error) {
        
    }
}