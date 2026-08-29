import { AccountModel } from "../models/account.model.js"

export const createAccountController = async (req, res) => {
    try {
        const user = req.user

        const account = await AccountModel.create({
            user: user._id
        })

        res.status(201).json({
            msg: "Account created successfully",
            account
        })
    } catch (error) {
        res.status(500).json({
            msg: "Internal Server Error"
        })
    }
}