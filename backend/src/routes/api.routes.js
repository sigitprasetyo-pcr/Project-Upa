const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const sseController = require('../controllers/sse.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.get('/health', dashboardController.getHealth);
router.get('/dashboard', dashboardController.getDashboardFallback);
router.get('/dashboard/:branchCode', dashboardController.getDashboardFallback);

router.get('/stream', sseController.streamBranch);
router.get('/stream/:branchCode', sseController.streamBranch);

router.post('/auth/login', authController.login);

module.exports = router;
