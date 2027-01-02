"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { CheckCircle2, Phone, MapPin, User, CreditCard, Users, Calendar } from "lucide-react";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080/api/v1";

const INITIAL_FORM = {
  name: "",
  fatherName: "",
  aadharNumber: "",
  category: "",
  mobileNumber: "",
  address: "",
  city: "",
  state: "",
  yatraDate: "",
};

const YATRA_DATES = [
  {
    value: "प्रथम चरण - 28 जनवरी 2027 (28 January 2027)",
    hi: "प्रथम चरण — 28 जनवरी 2027 (पंजीयन एवं धार्मिक दर्शन यात्रा का शुभारंभ)",
    en: "Phase 1 — 28 January 2027 (Opening Yatra)",
  },
  {
    value: "द्वितीय चरण - 28 फरवरी 2027 (28 February 2027)",
    hi: "द्वितीय चरण — 28 फरवरी 2027",
    en: "Phase 2 — 28 February 2027",
  },
  {
    value: "तृतीय चरण - 30 मार्च 2027 (30 March 2027)",
    hi: "तृतीय चरण — 30 मार्च 2027",
    en: "Phase 3 — 30 March 2027",
  },
  {
    value: "चतुर्थ एवं अंतिम चरण - 21 जुलाई 2027 (21 July 2027)",
    hi: "चतुर्थ एवं अंतिम चरण — 21 जुलाई 2027",
    en: "Phase 4 (Final) — 21 July 2027",
  },
];

const LABELS = {
  both: {
    pageTitle: "भव्य धार्मिक यात्रा पंजीयन / Yatra Registration",
    pageSubtitle:
      "रनेह से वृंदावन तक निःशुल्क धार्मिक यात्रा हेतु ऑनलाइन पंजीयन फॉर्म",
    name: "पूरा नाम / Full Name",
    namePlaceholder: "अपना पूरा नाम लिखें / Enter full name",
    fatherName: "पिता का नाम / Father's Name",
    fatherPlaceholder: "पिता का नाम लिखें / Enter father's name",
    aadhar: "आधार कार्ड नंबर (12 अंक) / Aadhaar Card Number (12 Digits)",
    aadharPlaceholder: "12 अंकों का आधार नंबर / 12-digit Aadhaar number",
    category: "वर्ग / Category",
    categorySelect: "-- वर्ग चुनें / Select Category --",
    mobile: "मोबाइल नंबर (10 अंक) / Mobile Number (10 Digits)",
    mobilePlaceholder: "10 अंकों का मोबाइल नंबर / 10-digit mobile number",
    address: "पूरा पता (मकान नं., ग्राम/मोहल्ला) / Full Address",
    addressPlaceholder:
      "मकान नं., ग्राम / मोहल्ला लिखें / Enter house no., village/street",
    city: "शहर / नगर / City",
    cityPlaceholder: "शहर का नाम / Enter city",
    state: "राज्य / State",
    statePlaceholder: "राज्य का नाम / Enter state",
    yatraDate: "यात्रा का चरण / तिथि / Yatra Phase & Date",
    yatraDateSelect: "-- यात्रा तिथि चुनें / Select Yatra Date --",
    submit: "पंजीयन जमा करें / Submit Registration",
    submitting: "जमा हो रहा है... / Submitting...",
  },
  hi: {
    pageTitle: "भव्य धार्मिक यात्रा पंजीयन",
    pageSubtitle:
      "रनेह से वृंदावन तक निःशुल्क धार्मिक यात्रा हेतु ऑनलाइन पंजीयन फॉर्म",
    name: "पूरा नाम",
    namePlaceholder: "अपना पूरा नाम लिखें",
    fatherName: "पिता का नाम",
    fatherPlaceholder: "पिता का नाम लिखें",
    aadhar: "आधार कार्ड नंबर (12 अंक)",
    aadharPlaceholder: "12 अंकों का आधार नंबर दर्ज करें",
    category: "वर्ग",
    categorySelect: "-- वर्ग चुनें --",
    mobile: "मोबाइल नंबर (10 अंक)",
    mobilePlaceholder: "10 अंकों का मोबाइल नंबर दर्ज करें",
    address: "पूरा पता (मकान नं., ग्राम/मोहल्ला)",
    addressPlaceholder: "मकान नं., ग्राम / मोहल्ला लिखें",
    city: "शहर / नगर",
    cityPlaceholder: "शहर का नाम लिखें",
    state: "राज्य",
    statePlaceholder: "राज्य का नाम लिखें",
    yatraDate: "यात्रा का चरण / तिथि",
    yatraDateSelect: "-- यात्रा तिथि चुनें --",
    submit: "पंजीयन जमा करें",
    submitting: "जमा हो रहा है...",
  },
  en: {
    pageTitle: "Bhavya Dharmik Yatra Registration",
    pageSubtitle:
      "Online Registration Form for Free Religious Yatra from Raneh to Vrindavan",
    name: "Full Name",
    namePlaceholder: "Enter your full name",
    fatherName: "Father's Name",
    fatherPlaceholder: "Enter father's name",
    aadhar: "Aadhaar Card Number (12 Digits)",
    aadharPlaceholder: "Enter 12-digit Aadhaar number",
    category: "Category",
    categorySelect: "-- Select Category --",
    mobile: "Mobile Number (10 Digits)",
    mobilePlaceholder: "Enter 10-digit mobile number",
    address: "Full Address (House No., Village/Street)",
    addressPlaceholder: "Enter house no., village or street",
    city: "City",
    cityPlaceholder: "Enter city",
    state: "State",
    statePlaceholder: "Enter state",
    yatraDate: "Yatra Phase & Date",
    yatraDateSelect: "-- Select Yatra Date --",
    submit: "Submit Registration",
    submitting: "Submitting...",
  },
};

export default function YatraRegistrationPage() {
  const [lang, setLang] = useState("both");
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const t = LABELS[lang];

  const handleChange = (e) => {
    const { name, value } = e.target;
    let nextValue = value;

    if (name === "aadharNumber") {
      nextValue = value.replace(/\D/g, "").slice(0, 12);
    } else if (name === "mobileNumber") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = "नाम आवश्यक है / Name is required";
    }
    if (!formData.fatherName.trim()) {
      nextErrors.fatherName = "पिता का नाम आवश्यक है / Father's name is required";
    }
    if (!/^\d{12}$/.test(formData.aadharNumber)) {
      nextErrors.aadharNumber =
        "आधार नंबर पूरे 12 अंकों का होना चाहिए / Aadhaar number must be exactly 12 digits";
    }
    if (!formData.category) {
      nextErrors.category = "कृपया वर्ग चुनें / Please select a category";
    }
    if (!/^\d{10}$/.test(formData.mobileNumber)) {
      nextErrors.mobileNumber =
        "मोबाइल नंबर 10 अंकों का होना चाहिए / Mobile number must be exactly 10 digits";
    }
    if (!formData.address.trim()) {
      nextErrors.address = "पूरा पता आवश्यक है / Full address is required";
    }
    if (!formData.city.trim()) {
      nextErrors.city = "शहर आवश्यक है / City is required";
    }
    if (!formData.state.trim()) {
      nextErrors.state = "राज्य आवश्यक है / State is required";
    }
    if (!formData.yatraDate) {
      nextErrors.yatraDate =
        "कृपया यात्रा की तिथि चुनें / Please select Yatra date";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("कृपया सभी फ़ील्ड सही से भरें / Please fix the highlighted errors");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${BASE_URL}/yatra/register`, formData);
      if (response.data?.success) {
        toast.success(response.data.message || "Registration successful!");
        setSubmittedRecord(response.data.data);
        setFormData(INITIAL_FORM);
      } else {
        toast.error(response.data?.message || "Registration failed");
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        "सर्वर से जुड़ने में समस्या / Failed to submit registration";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50/40 to-white pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Heading + Language Switcher */}
        <div className="text-center mb-8">
          <p className="text-sm font-semibold text-[#7a1b14] tracking-wide mb-1">
            ॥ राधे राधे ॥ &nbsp; • &nbsp; ॥ जय श्री बांके बिहारी जी ॥
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#4a0e0a]">
            {t.pageTitle}
          </h1>
          <p className="text-gray-700 mt-2 text-sm sm:text-base">
            {t.pageSubtitle}
          </p>

          {/* Language Toggle */}
          <div className="inline-flex items-center gap-1 mt-4 p-1 bg-amber-100 border border-amber-300 rounded-xl">
            {[
              { id: "both", label: "हिन्दी + English" },
              { id: "hi", label: "हिन्दी" },
              { id: "en", label: "English" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLang(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                  lang === item.id
                    ? "bg-[#7a1b14] text-white shadow"
                    : "text-[#4a0e0a] hover:bg-amber-200/70"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid: Side Tribute Card + Registration Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Side Tribute & Leadership Card */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-gradient-to-b from-[#5b120e] to-[#3a0a07] text-white rounded-2xl shadow-xl border-2 border-amber-400 overflow-hidden">
              <div className="p-5 text-center">
                <div className="inline-block p-1.5 rounded-xl bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-200 shadow-lg">
                  <img
                    src="/images/vrindavan-tiwari-ji.jpg"
                    alt="स्वर्गीय श्री वृंदावन तिवारी जी / Late Sri Vrindavan Tiwari Ji"
                    className="w-60 h-72 object-cover rounded-lg mx-auto"
                  />
                </div>

                <p className="mt-4 text-xs uppercase tracking-widest text-amber-300 font-semibold">
                  पावन स्मृति में / In Loving Memory
                </p>
                <h2 className="mt-1 text-2xl font-bold text-amber-200">
                  स्वर्गीय श्री वृंदावन तिवारी जी
                </h2>
                <p className="text-base font-bold text-white/95 mt-0.5">
                  Late (Past) Sri Vrindavan Tiwari Ji
                </p>

                <div className="mt-5 pt-4 border-t border-amber-400/30 text-sm text-amber-100 space-y-2 text-left">
                  <p className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="font-bold">आयोजक: डॉ. बृजेश तिवारी जी</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>सम्पर्क / Contact: 9202553151</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>रनेह से श्रीधाम वृंदावन (निःशुल्क यात्रा)</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Founder & CEO Bold Card */}
            <div className="bg-white rounded-2xl shadow-xl border-2 border-amber-300 p-5">
              <h3 className="text-center text-sm font-extrabold uppercase tracking-wider text-[#7a1b14] mb-4">
                नेतृत्व / Leadership — Brij International Services
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center bg-amber-50/70 rounded-xl p-3 border border-amber-200">
                  <img
                    src="/images/brijesh-tiwari.jpg"
                    alt="Dr. Brijesh Tiwari"
                    className="w-24 h-28 object-cover object-top rounded-lg mx-auto shadow-md border border-amber-300"
                  />
                  <p className="mt-2.5 text-sm font-extrabold text-[#4a0e0a]">
                    Dr. Brijesh Tiwari
                  </p>
                  <p className="text-xs font-bold text-[#7a1b14] mt-0.5">
                    Founder &amp; Managing Director
                  </p>
                  <p className="text-[11px] font-bold text-gray-800 mt-0.5">
                    Brij International Services
                  </p>
                </div>

                <div className="text-center bg-amber-50/70 rounded-xl p-3 border border-amber-200">
                  <img
                    src="/images/prachi.jpg"
                    alt="Mrs. Prachi"
                    className="w-24 h-28 object-cover object-top rounded-lg mx-auto shadow-md border border-amber-300"
                  />
                  <p className="mt-2.5 text-sm font-extrabold text-[#4a0e0a]">
                    Mrs. Prachi
                  </p>
                  <p className="text-xs font-bold text-[#7a1b14] mt-0.5">
                    CEO
                  </p>
                  <p className="text-[11px] font-bold text-gray-800 mt-0.5">
                    Brij International Services
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Form Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl shadow-xl border border-amber-200 p-6 sm:p-8">
            {submittedRecord && (
              <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-300 text-green-900 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold">
                    पंजीयन सफलतापूर्वक हो गया है! / Registration Successful!
                  </p>
                  <p className="mt-1">
                    Name: <strong>{submittedRecord.name}</strong> | Category:{" "}
                    <strong>{submittedRecord.category}</strong> | Mobile:{" "}
                    <strong>{submittedRecord.mobileNumber}</strong>
                  </p>
                  <p className="text-xs text-green-700 mt-0.5">
                    Registration ID: {submittedRecord._id}
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Name & Father's Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-4 h-4 text-[#7a1b14]" />
                      {t.name} <span className="text-red-600">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t.namePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                    {t.fatherName} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder={t.fatherPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                  />
                  {errors.fatherName && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.fatherName}
                    </p>
                  )}
                </div>
              </div>

              {/* Aadhaar Number & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-semibold text-gray-800">
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-[#7a1b14]" />
                        {t.aadhar} <span className="text-red-600">*</span>
                      </span>
                    </label>
                    <span
                      className={`text-xs font-mono ${
                        formData.aadharNumber.length === 12
                          ? "text-green-600 font-semibold"
                          : "text-gray-500"
                      }`}
                    >
                      {formData.aadharNumber.length}/12
                    </span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="aadharNumber"
                    value={formData.aadharNumber}
                    onChange={handleChange}
                    maxLength={12}
                    placeholder={t.aadharPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm tracking-wider"
                  />
                  {errors.aadharNumber && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.aadharNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                    {t.category} <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                  >
                    <option value="">{t.categorySelect}</option>
                    <option value="General">General / सामान्य</option>
                    <option value="OBC">OBC / अन्य पिछड़ा वर्ग</option>
                    <option value="SC">SC / अनुसूचित जाति</option>
                    <option value="ST">ST / अनुसूचित जनजाति</option>
                  </select>
                  {errors.category && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.category}
                    </p>
                  )}
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-gray-800">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-[#7a1b14]" />
                      {t.mobile} <span className="text-red-600">*</span>
                    </span>
                  </label>
                  <span
                    className={`text-xs font-mono ${
                      formData.mobileNumber.length === 10
                        ? "text-green-600 font-semibold"
                        : "text-gray-500"
                    }`}
                  >
                    {formData.mobileNumber.length}/10
                  </span>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  maxLength={10}
                  placeholder={t.mobilePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                />
                {errors.mobileNumber && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.mobileNumber}
                  </p>
                )}
              </div>

              {/* Full Address */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#7a1b14]" />
                    {t.address} <span className="text-red-600">*</span>
                  </span>
                </label>
                <textarea
                  name="address"
                  rows={2}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder={t.addressPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                />
                {errors.address && (
                  <p className="text-xs text-red-600 mt-1">{errors.address}</p>
                )}
              </div>

              {/* City & State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                    {t.city} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder={t.cityPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                  />
                  {errors.city && (
                    <p className="text-xs text-red-600 mt-1">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                    {t.state} <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder={t.statePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                  />
                  {errors.state && (
                    <p className="text-xs text-red-600 mt-1">{errors.state}</p>
                  )}
                </div>
              </div>

              {/* Yatra Date Dropdown */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#7a1b14]" />
                    {t.yatraDate} <span className="text-red-600">*</span>
                  </span>
                </label>
                <select
                  name="yatraDate"
                  value={formData.yatraDate}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#7a1b14] text-sm"
                >
                  <option value="">{t.yatraDateSelect}</option>
                  {YATRA_DATES.map((d) => (
                    <option key={d.value} value={d.value}>
                      {lang === "hi"
                        ? d.hi
                        : lang === "en"
                        ? d.en
                        : `${d.hi} / ${d.en}`}
                    </option>
                  ))}
                </select>
                {errors.yatraDate && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.yatraDate}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#7a1b14] to-[#5b120e] hover:from-[#8f2119] hover:to-[#6d1611] text-white font-bold text-base shadow-lg transition disabled:opacity-60"
              >
                {loading ? t.submitting : t.submit}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
