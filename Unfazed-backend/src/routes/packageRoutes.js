const express = require('express');
const {
  getPackages,
  createPackage,
  assignPackageToClient,
  getClientPackages,
  redeemSessionCredit,
} = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getPackages).post(createPackage);
router.get('/client-packages', getClientPackages);
router.post('/:id/assign', assignPackageToClient);
router.post('/client-packages/:id/redeem', redeemSessionCredit);

module.exports = router;