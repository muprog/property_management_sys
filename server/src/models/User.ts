// import mongoose from 'mongoose'

// const userSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//     },
//     username: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//     },
//     password: {
//       type: String,
//       required: true,
//     },
//     role: {
//       type: String,
//       enum: ['admin', 'manager'],
//       required: true,
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//     },
//     phone: {
//       type: String,
//     },
//   },
//   {
//     timestamps: true,
//   }
// )

// export default mongoose.model('User', userSchema)

import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'manager'],
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    phone: {
      type: String,
    },
    // NEW: Building assignment
    buildingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Building',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('User', userSchema)
