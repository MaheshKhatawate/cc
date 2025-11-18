import mongoose from 'mongoose';

const rentalSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  cost: { type: Number },
  status: { type: String, enum: ['active', 'ended'], default: 'active' }
}, { timestamps: true });

export default mongoose.model('RentalSession', rentalSessionSchema);
