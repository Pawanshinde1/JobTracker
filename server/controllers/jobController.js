const {
  validateJobFields,
  validateJobQuery,
} = require('../utils/jobValidation');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeJob(job) {
  return {
    id: job._id ? job._id.toString() : job.id,
    companyName: job.companyName,
    jobRole: job.jobRole,
    location: job.location,
    salary: job.salary,
    jobType: job.jobType,
    applicationDate: job.applicationDate,
    jobUrl: job.jobUrl,
    notes: job.notes,
    status: job.status,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

function validId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

function createJobController({ jobModel }) {
  async function create(req, res, next) {
    try {
      const result = validateJobFields(req.body);
      if (result.error) return res.status(400).json({ error: result.error });

      const job = await jobModel.create({ ...result.value, user: req.userId });
      return res.status(201).json({ job: serializeJob(job) });
    } catch (error) {
      return next(error);
    }
  }

  async function list(req, res, next) {
    try {
      const result = validateJobQuery(req.query);
      if (result.error) return res.status(400).json({ error: result.error });

      const filter = { user: req.userId };
      if (result.value.status) filter.status = result.value.status;
      if (result.value.search) {
        const search = escapeRegex(result.value.search);
        filter.$or = [
          { companyName: { $regex: search, $options: 'i' } },
          { jobRole: { $regex: search, $options: 'i' } },
        ];
      }

      const jobs = await jobModel.find(filter).sort({ applicationDate: -1, createdAt: -1 });
      return res.status(200).json({ jobs: jobs.map(serializeJob) });
    } catch (error) {
      return next(error);
    }
  }

  async function getById(req, res, next) {
    try {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid job ID' });
      const job = await jobModel.findOne({ _id: req.params.id, user: req.userId });
      if (!job) return res.status(404).json({ error: 'Job not found' });
      return res.status(200).json({ job: serializeJob(job) });
    } catch (error) {
      return next(error);
    }
  }

  async function update(req, res, next) {
    try {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid job ID' });
      const result = validateJobFields(req.body, { partial: true });
      if (result.error) return res.status(400).json({ error: result.error });

      const job = await jobModel.findOneAndUpdate(
        { _id: req.params.id, user: req.userId },
        { $set: result.value },
        { new: true, runValidators: true },
      );
      if (!job) return res.status(404).json({ error: 'Job not found' });
      return res.status(200).json({ job: serializeJob(job) });
    } catch (error) {
      return next(error);
    }
  }

  async function remove(req, res, next) {
    try {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid job ID' });
      const job = await jobModel.findOneAndDelete({ _id: req.params.id, user: req.userId });
      if (!job) return res.status(404).json({ error: 'Job not found' });
      return res.status(200).json({ message: 'Job deleted' });
    } catch (error) {
      return next(error);
    }
  }

  return { create, list, getById, update, remove };
}

module.exports = createJobController;
