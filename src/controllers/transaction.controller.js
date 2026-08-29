import { AccountModel } from "../models/account.model"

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

    } catch (error) {
        
    }
}