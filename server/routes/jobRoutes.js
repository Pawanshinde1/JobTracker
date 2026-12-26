const express = require('express');
const createJobController = require('../controllers/jobController');
const createRequireAuth = require('../middleware/requireAuth');

function createJobRouter({ jobModel, jwtSecret }) {
  const router = express.Router();
  const requireAuth = createRequireAuth({ jwtSecret });
  const controller = createJobController({ jobModel });

  router.use(requireAuth);
  router.route('/')
    .post(controller.create)
    .get(controller.list);
  router.route('/:id')
    .get(controller.getById)
    .patch(controller.update)
    .delete(controller.remove);

  return router;
}

module.exports = createJobRouter;
