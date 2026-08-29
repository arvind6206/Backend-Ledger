import jwt from 'jsonwebtoken'
import { UserModel } from '../models/user.model.js'

async function authMiddleware(req, res, next){
    const token = req.cookies.token || req.heaaders.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            msg: "Unauthorized access, token is missing"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await UserModel.findById(decoded.userId)
        req.user = user
        
       return next()
    } catch (error) {
        return res.status(401).json({
            msg: "Unauthorized access, token is invalid"
        })
    }
}

export default authMiddleware