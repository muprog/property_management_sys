import dotenv from 'dotenv'
import mongoose from 'mongoose'
import cors from 'cors'
import Route from './routes/route'
import adminRoute from './routes/admin'
import managerRoutes from './routes/managerRoutes'
dotenv.config()
import express from 'express'
const PORT = process.env.PORT || 5000
const app = express()
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
)
app.use(express.json())
app.use('/', Route)
app.use('/admin', adminRoute)
app.use('/manager', managerRoutes)
app.listen(PORT, () => console.log('Server is running on', PORT))
mongoose.connect(process.env.MONGO_URI as string).then(() => {
  console.log('Mongodb connected')
})
