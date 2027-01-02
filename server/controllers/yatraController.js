const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const connectDB = require("../config/db");
const YatraRegistration = require("../models/YatraRegistration");
const mailSender = require("../utils/mailSender");

const YATRA_NOTIFICATION_EMAIL = "Brij.dubai@gmail.com";

const sendYatraEmail = async (record) => {
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) return;

  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const title = `New Yatra Registration: ${record.name} (${record.category})`;
  const body = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5c158; border-radius: 8px; overflow: hidden;">
      <div style="background: #5b120e; color: #fde68a; padding: 16px 20px;">
        <h2 style="margin: 0;">रनेह से वृंदावन तक भव्य धार्मिक यात्रा — नया पंजीयन</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #fff;">Brij International Services — Yatra Registration</p>
      </div>
      <div style="padding: 20px; background: #fff;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Name / नाम</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.name)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Father's Name / पिता का नाम</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.fatherName)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Aadhaar Number / आधार नंबर</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.aadharNumber)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Category / वर्ग</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.category)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Mobile / मोबाइल</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.mobileNumber)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Address / पता</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.address)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">City / शहर</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.city)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">State / राज्य</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.state)}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Pincode / पिनकोड</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${esc(record.pincode)}</td></tr>
        </table>
      </div>
    </div>
  `;

  try {
    await mailSender(YATRA_NOTIFICATION_EMAIL, title, body);
  } catch (err) {
    console.error("Failed to send yatra email:", err);
  }
};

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
      try {
        const saved = await YatraRegistration.create(payload);
        await sendYatraEmail(saved);
        return res.status(201).json({
          success: true,
          storage: "mongodb",
          message: "Registration successful! / पंजीयन सफल रहा!",
          data: saved,
        });
      } catch (mongoErr) {
        console.warn(
          "MongoDB insert failed, falling back to local JSON storage:",
          mongoErr.message
        );
      }
    }

    const records = readLocalRecords();
    const record = {
      _id: crypto.randomUUID(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    records.unshift(record);
    writeLocalRecords(records);
    await sendYatraEmail(record);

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
    let mongoRecords = [];
    if (connectDB.isConnected()) {
      try {
        mongoRecords = await YatraRegistration.find().sort({ createdAt: -1 });
      } catch (mongoErr) {
        console.warn("MongoDB fetch failed, reading local JSON:", mongoErr.message);
      }
    }

    const localRecords = readLocalRecords();
    const merged = [...mongoRecords, ...localRecords].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    return res.status(200).json({
      success: true,
      storage: mongoRecords.length > 0 ? "mongodb+local" : "local-json",
      count: merged.length,
      data: merged,
    });
  } catch (error) {
    console.error("Get yatra registrations error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch registrations",
    });
  }
};
