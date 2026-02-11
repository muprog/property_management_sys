// import mongoose, { Schema, Document } from 'mongoose'

// export interface IPayment extends Document {
//   tenantId: mongoose.Types.ObjectId
//   unitId: mongoose.Types.ObjectId
//   month: string
//   year: number
//   amount: number
//   paidAmount: number
//   dueDate: Date
//   paymentDate?: Date
//   status: 'paid' | 'unpaid' | 'partial' | 'overdue'
//   paymentMethod: 'cash' | 'bank' | 'online'
//   receipt?: string
//   createdAt: Date
//   updatedAt: Date
// }

// const PaymentSchema = new Schema(
//   {
//     tenantId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Tenant',
//       required: true,
//     },
//     unitId: {
//       type: Schema.Types.ObjectId,
//       ref: 'Unit',
//       required: true,
//     },
//     month: {
//       type: String,
//       required: true, // "2024-01"
//     },
//     year: {
//       type: Number,
//       required: true,
//     },
//     amount: {
//       type: Number,
//       required: true,
//       min: 0,
//     },
//     paidAmount: {
//       type: Number,
//       default: 0,
//       min: 0,
//     },
//     dueDate: {
//       type: Date,
//       required: true,
//     },
//     paymentDate: {
//       type: Date,
//     },
//     status: {
//       type: String,
//       enum: ['paid', 'unpaid', 'partial', 'overdue'],
//       default: 'unpaid',
//     },
//     paymentMethod: {
//       type: String,
//       enum: ['cash', 'bank', 'online'],
//     },
//     receipt: {
//       type: String,
//     },
//   },
//   {
//     timestamps: true,
//   }
// )

// export default mongoose.model<IPayment>('Payment', PaymentSchema)

import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paidAmount: {
      type: Number,
      default: 0,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    paymentDate: {
      type: Date,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank-transfer', 'online', 'cheque'],
    },
    receiptNumber: {
      type: String,
    },
    receiptFile: {
      type: String, // File path for receipt
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'partial', 'overdue', 'cancelled'],
      default: 'pending',
    },
    type: {
      type: String,
      enum: ['rent', 'maintenance', 'other'],
      default: 'rent',
    },
    remarks: {
      type: String,
    },
    paidDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
)

// Index for quick lookup
paymentSchema.index({ tenantId: 1, month: 1, year: 1 }, { unique: true })
paymentSchema.index({ status: 1 })
paymentSchema.index({ dueDate: 1 })

export default mongoose.model('Payment', paymentSchema)
