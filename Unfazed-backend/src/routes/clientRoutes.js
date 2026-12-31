const express = require("express");
const {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} = require("../controllers/clientController");
const { protect } = require("../middleware/authMiddleware");
const { requireFeature } = require("../middleware/entitlementMiddleware");

const router = express.Router();

// All CRM routes are private to the authenticated therapist
router.use(protect);

router.route("/").get(getClients).post(createClient);
router.route("/:id").get(getClientById).put(updateClient).delete(deleteClient);
router
  .route("/")
  .get(getClients)
  .post(requireFeature("add_active_client"), createClient);

module.exports = router;
