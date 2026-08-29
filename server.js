import app from './src/app.js'
import dotenv from 'dotenv'
dotenv.config()
import connectToDB from './src/config/db.js'
const PORT = process.env.PORT || 3000

connectToDB()
app.listen(PORT, () => {
    console.log(`Server is listening on http://localhost:${PORT}`)
})
