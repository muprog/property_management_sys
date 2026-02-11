import mongoose from 'mongoose'

const tenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    contact: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      lowercase: true,
    },
    emergencyContact: {
      type: String,
    },
    idProofNumber: {
      type: String,
    },
    idProofType: {
      type: String,
      enum: ['Aadhar', 'PAN', 'Passport', 'Driving License', 'Voter ID'],
      default: 'Aadhar',
    },
    occupation: {
      type: String,
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    buildingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Building',
      required: true,
    },
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Unit',
      required: true,
    },
    rentAmount: {
      type: Number,
      required: true,
    },
    leaseStart: {
      type: Date,
      required: true,
    },
    leaseEnd: {
      type: Date,
    },
    agreement: {
      type: String, // File path
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'moved-out'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
tenantSchema.index({ unitId: 1 }, { unique: true })
tenantSchema.index({ buildingId: 1 })
tenantSchema.index({ managerId: 1 })

export default mongoose.model('Tenant', tenantSchema)
