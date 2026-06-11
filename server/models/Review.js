import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    text: { type: String, required: true }
  },
  { timestamps: true }
);

reviewSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
