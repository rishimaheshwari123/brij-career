const express = require("express");
const router = express.Router();
const {
  registerYatra,
  getAllYatraRegistrations,
} = require("../controllers/yatraController");

router.post("/register", registerYatra);
router.get("/all", getAllYatraRegistrations);

module.exports = router;
