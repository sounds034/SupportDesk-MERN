import mongoose from 'mongoose'

const connectDB = async () => {
  const connectionString = process.env.MONGO_URI

  if (!connectionString) {
    throw new Error('MONGO_URI is required to connect to MongoDB.')
  }

  try {
    const connection = await mongoose.connect(connectionString)
    console.log('MongoDB connected successfully.')
    return connection
  } catch (error) {
    console.error('MongoDB connection failed:', error.name)
    throw error
  }
}

export default connectDB