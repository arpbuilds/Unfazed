const express = require("express");
const { getClientPortal } = require("../controllers/portalController");

const router = express.Router();

router.post("/:slug/lookup", getClientPortal);

module.exports = router;
