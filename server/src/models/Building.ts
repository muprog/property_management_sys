// import mongoose, { Schema, Document } from 'mongoose'

// export interface IBuilding extends Document {
//   name: string
//   address: string
//   totalFloors: number
//   unitsPerFloor: number
//   rentDueDate: number // Day of month (1-31)
//   adminId: mongoose.Types.ObjectId
//   createdAt: Date
//   updatedAt: Date
// }

// const BuildingSchema = new Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     address: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     totalFloors: {
//       type: Number,
//       required: true,
//       default: 3, // G+2 = 3 floors
//       min: 1,
//     },
//     unitsPerFloor: {
//       type: Number,
//       required: true,
//       default: 4,
//       min: 1,
//     },
//     rentDueDate: {
//       type: Number,
//       required: true,
//       default: 5, // 5th of every month
//       min: 1,
//       max: 31,
//     },
//     adminId: {
//       type: Schema.Types.ObjectId,
//       ref: 'User',
//       required: true,
//     },
//   },
//   {
//     timestamps: true,
//   }
// )

// export default mongoose.model<IBuilding>('Building', BuildingSchema)

import mongoose from 'mongoose'

const buildingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    totalFloors: {
      type: Number,
      required: true,
      default: 3,
    },
    unitsPerFloor: {
      type: Number,
      required: true,
      default: 4,
    },
    rentDueDate: {
      type: Number,
      required: true,
      default: 5,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('Building', buildingSchema)
