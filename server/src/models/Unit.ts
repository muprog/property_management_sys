import mongoose from 'mongoose'

const unitSchema = new mongoose.Schema(
  {
    unitNumber: {
      type: String,
      required: true,
      uppercase: true,
    },
    floor: {
      type: Number,
      required: true,
    },
    buildingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Building',
      required: true,
    },
    type: {
      type: String,
      enum: ['1BHK', '2BHK', 'Studio'],
      default: '1BHK',
    },
    rentAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['vacant', 'occupied', 'under-maintenance'],
      default: 'vacant',
    },
    // Add tenant reference
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('Unit', unitSchema)
