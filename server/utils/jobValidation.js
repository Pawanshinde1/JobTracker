const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary', 'Other'];
const APPLICATION_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const FIELDS = new Set([
  'companyName', 'jobRole', 'location', 'salary', 'jobType', 'applicationDate', 'jobUrl', 'notes', 'status',
]);
const MAX_LENGTHS = { companyName: 120, jobRole: 120, location: 160, jobUrl: 2048, notes: 5000 };

function validateJobFields(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Request body must be an object' };
  }

  const keys = Object.keys(input);
  const unknown = keys.find((key) => !FIELDS.has(key));
  if (unknown) return { error: `Unknown job field: ${unknown}` };
  if (partial && keys.length === 0) return { error: 'Provide at least one field to update' };

  const value = {};
  for (const field of ['companyName', 'jobRole', 'location', 'jobUrl', 'notes']) {
    if (!(field in input)) continue;
    if (typeof input[field] !== 'string') return { error: `${field} must be a string` };
    const normalized = input[field].trim();
    if (['companyName', 'jobRole'].includes(field) && !normalized) {
      return { error: `${field} is required` };
    }
    if (normalized.length > MAX_LENGTHS[field]) {
      return { error: `${field} must be ${MAX_LENGTHS[field]} characters or fewer` };
    }
    if (field === 'jobUrl' && normalized) {
      let url;
      try {
        url = new URL(normalized);
      } catch (error) {
        return { error: 'jobUrl must be a valid HTTP or HTTPS URL' };
      }
      if (!['http:', 'https:'].includes(url.protocol)) {
        return { error: 'jobUrl must be a valid HTTP or HTTPS URL' };
      }
    }
    value[field] = normalized;
  }

  if ('salary' in input) {
    if (input.salary !== null && (typeof input.salary !== 'number' || !Number.isFinite(input.salary) || input.salary < 0)) {
      return { error: 'salary must be a non-negative number or null' };
    }
    value.salary = input.salary;
  }

  if ('jobType' in input) {
    if (!JOB_TYPES.includes(input.jobType)) {
      return { error: `jobType must be one of: ${JOB_TYPES.join(', ')}` };
    }
    value.jobType = input.jobType;
  } else if (!partial) {
    return { error: 'jobType is required' };
  }

  if ('status' in input) {
    if (!APPLICATION_STATUSES.includes(input.status)) {
      return { error: `status must be one of: ${APPLICATION_STATUSES.join(', ')}` };
    }
    value.status = input.status;
  }

  if ('applicationDate' in input) {
    if (typeof input.applicationDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input.applicationDate)) {
      return { error: 'applicationDate must be an ISO date (YYYY-MM-DD)' };
    }
    const [year, month, day] = input.applicationDate.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      return { error: 'applicationDate must be a valid calendar date' };
    }
    value.applicationDate = date;
  }

  if (!partial) {
    for (const field of ['companyName', 'jobRole']) {
      if (!value[field]) return { error: `${field} is required` };
    }
  }

  return { value };
}

function validateJobQuery(query) {
  const unknown = Object.keys(query).find((key) => !['search', 'status'].includes(key));
  if (unknown) return { error: `Unknown query parameter: ${unknown}` };

  const value = {};
  if (query.search !== undefined) {
    if (typeof query.search !== 'string' || query.search.length > 100) {
      return { error: 'search must be a string of 100 characters or fewer' };
    }
    value.search = query.search.trim();
  }
  if (query.status !== undefined) {
    if (typeof query.status !== 'string' || !APPLICATION_STATUSES.includes(query.status)) {
      return { error: `status must be one of: ${APPLICATION_STATUSES.join(', ')}` };
    }
    value.status = query.status;
  }
  return { value };
}

module.exports = { validateJobFields, validateJobQuery };
