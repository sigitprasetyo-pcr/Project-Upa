const express = require('express');
const path = require('path');
const multer = require('multer');
const { verifyAdminJwt } = require('../middlewares/auth.middleware');
const authController = require('../controllers/auth.controller');
const configController = require('../controllers/config.controller');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    cb(null, `logo_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.png', '.jpg', '.jpeg', '.svg', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    return cb(new Error('Format logo harus SVG, PNG, JPG, atau WEBP'));
  }
});

router.use(verifyAdminJwt);

router.get('/auth/me', authController.getProfile);
router.put('/auth/password', authController.changePassword);

router.get('/config', configController.getAdminConfig);
router.put('/config', configController.updateAdminConfig);
router.post('/logo', upload.single('logo'), configController.uploadLogo);

router.post('/branches', configController.upsertBranch);
router.post('/branches/test', configController.testAllBranchConnections);

router.post('/local-data', configController.createLocalOverride);
router.put('/local-data/:id', configController.updateLocalOverride);
router.delete('/local-data/:id', configController.deleteLocalOverride);

router.post('/sync-now', configController.triggerManualSync);

module.exports = router;
