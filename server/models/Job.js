const mongoose = require('mongoose');

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary', 'Other'];
const APPLICATION_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    jobRole: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 160, default: '' },
    salary: { type: Number, min: 0, default: null },
    jobType: { type: String, enum: JOB_TYPES, required: true },
    applicationDate: { type: Date, default: Date.now },
    jobUrl: { type: String, trim: true, maxlength: 2048, default: '' },
    notes: { type: String, trim: true, maxlength: 5000, default: '' },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Job', jobSchema);
