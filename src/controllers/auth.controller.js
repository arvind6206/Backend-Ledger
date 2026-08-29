import jwt from "jsonwebtoken"
import { UserModel } from "../models/user.model.js"
import emailService from '../../src/services/email.service.js'
export const userRegisterController = async (req, res) => {
    try {
        const {name, email, password} = req.body

        const existingUser = await UserModel.findOne({
            email
        })

        if(existingUser){
            return res.status(422).json({
                msg: "User Already exists"
            })
        }

        const user = await UserModel.create({
            name,
            email,
            password
        })

        const token = jwt.sign({
            userId: user._id
        }, process.env.JWT_SECRET, {expiresIn: '3d'})

        res.cookie("token", token)

        res.status(201).json({
            msg: "User Created Successfully",
            user: user,
            token: token
        })

        await emailService.sendRegistrationEmail(user.email, user.name)
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            msg: "Internal Server Error"
        })
    }
}

export const userLoginController = async (req, res) => {
    try {
        const {email, password} = req.body

        const findUser = await UserModel.findOne({
            email
        })

        if(!findUser){
            return res.status(401).json({
                msg: "Email is invalid"
            })
        }

        const matched = await findUser.comparePassword(password)
        if(!matched){
            return res.status(400).json({
                msg: "Incorrect Password"
            })
        }
        
        const token = jwt.sign({
            userId: findUser._id
        }, process.env.JWT_SECRET, {expiresIn: '3d'})

        res.cookie("token", token)

        res.status(200).json({
            msg: "Login Successfully",
            user: findUser,
            token: token
        })
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            msg: "Internal Server Error"
        })
    }
}