const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const connectDB = require("../config/db");
const YatraRegistration = require("../models/YatraRegistration");

const LOCAL_DB_DIR = path.join(__dirname, "..", "data");
const LOCAL_DB_FILE = path.join(LOCAL_DB_DIR, "yatra_registrations.json");

const ALLOWED_CATEGORIES = new Set(["General", "OBC", "SC", "ST"]);

function readLocalRecords() {
  if (!fs.existsSync(LOCAL_DB_FILE)) {
    return [];
  }
  const raw = fs.readFileSync(LOCAL_DB_FILE, "utf8").trim();
  return raw ? JSON.parse(raw) : [];
}

function writeLocalRecords(records) {
  if (!fs.existsSync(LOCAL_DB_DIR)) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(records, null, 2), "utf8");
}

exports.registerYatra = async (req, res) => {
  try {
    const {
      name = "",
      fatherName = "",
      aadharNumber = "",
      category = "",
      mobileNumber = "",
      address = "",
      city = "",
      state = "",
      pincode = "",
    } = req.body || {};

    const cleanAadhar = String(aadharNumber).replace(/\D/g, "");
    const cleanMobile = String(mobileNumber).replace(/\D/g, "");
    const cleanPincode = String(pincode).replace(/\D/g, "");

    if (
      !name.trim() ||
      !fatherName.trim() ||
      !cleanAadhar ||
      !category ||
      !cleanMobile ||
      !address.trim() ||
      !city.trim() ||
      !state.trim() ||
      !cleanPincode
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required / सभी फ़ील्ड भरना अनिवार्य है",
      });
    }

    if (!/^\d{12}$/.test(cleanAadhar)) {
      return res.status(400).json({
        success: false,
        message: "Aadhaar number must be exactly 12 digits / आधार नंबर 12 अंकों का होना चाहिए",
      });
    }

    if (!ALLOWED_CATEGORIES.has(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category / अमान्य वर्ग",
      });
    }

    if (!/^\d{10}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Mobile number must be 10 digits / मोबाइल नंबर 10 अंकों का होना चाहिए",
      });
    }

    if (!/^\d{6}$/.test(cleanPincode)) {
      return res.status(400).json({
        success: false,
        message: "Pincode must be 6 digits / पिनकोड 6 अंकों का होना चाहिए",
      });
    }

    const payload = {
      name: name.trim(),
      fatherName: fatherName.trim(),
      aadharNumber: cleanAadhar,
      category,
      mobileNumber: cleanMobile,
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: cleanPincode,
    };

    if (connectDB.isConnected()) {
      const saved = await YatraRegistration.create(payload);
      return res.status(201).json({
        success: true,
        storage: "mongodb",
        message: "Registration successful! / पंजीयन सफल रहा!",
        data: saved,
      });
    }

    const records = readLocalRecords();
    const record = {
      _id: crypto.randomUUID(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    records.unshift(record);
    writeLocalRecords(records);

    return res.status(201).json({
      success: true,
      storage: "local-json",
      message: "Registration successful! / पंजीयन सफल रहा!",
      data: record,
    });
  } catch (error) {
    console.error("Yatra registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while saving registration",
    });
  }
};

exports.getAllYatraRegistrations = async (req, res) => {
  try {
    if (connectDB.isConnected()) {
      const records = await YatraRegistration.find().sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        storage: "mongodb",
        count: records.length,
        data: records,
      });
    }

    const records = readLocalRecords();
    return res.status(200).json({
      success: true,
      storage: "local-json",
      count: records.length,
      data: records,
    });
  } catch (error) {
    console.error("Get yatra registrations error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch registrations",
    });
  }
};
