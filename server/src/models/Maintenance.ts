// import mongoose from 'mongoose'

// const maintenanceSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//     },
//     description: {
//       type: String,
//       required: true,
//     },
//     reportedBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//       required: true,
//     },
//     status: {
//       type: String,
//       enum: ['pending', 'in-progress', 'completed', 'cancelled'],
//       default: 'pending',
//     },
//     remarks: {
//       type: String,
//     },
//     priority: {
//       type: String,
//       enum: ['low', 'medium', 'high'],
//       default: 'medium',
//     },
//     assignedTo: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User',
//     },
//     completedAt: {
//       type: Date,
//     },
//   },
//   {
//     timestamps: true,
//   }
// )

// export default mongoose.model('Maintenance', maintenanceSchema)

// models/Maintenance.ts
import mongoose from 'mongoose'

const maintenanceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    reportedBy: {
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
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    // NEW FIELDS
    requestedBy: {
      type: String,
      enum: ['tenant', 'manager', 'admin'],
      default: 'tenant',
    },
    managerNotes: {
      type: String,
    },
    estimatedCost: {
      type: Number,
    },
    approvedByAdmin: {
      type: Boolean,
      default: false,
    },
    adminNotes: {
      type: String,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    completedAt: {
      type: Date,
    },
    remarks: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.model('Maintenance', maintenanceSchema)
