// src/users/pages/supplier/PostWaste.jsx
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Package, MapPin, FileText, Upload, X, Calendar, Clock,
  Phone, User, Building2, Tag, Info, ChevronRight, ChevronLeft,
  Loader, CheckCircle, AlertCircle, ShieldCheck, Image as ImageIcon,
  Check
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function PostWaste() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [formData, setFormData] = useState({
    waste_type: "",
    category: "",
    quantity: "",
    unit: "kg",
    location: "",
    pickup_address: "",
    pickup_date: "",
    pickup_time: "",
    availability_window: "business_hours",
    description: "",
    image_url: "",
    special_handling: "",
    contact_person: "",
    contact_phone: "",
    additional_notes: "",
  });

  // ─── Load user data ──────────────────────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const userData = JSON.parse(stored);
        setFormData((prev) => ({
          ...prev,
          contact_person: userData.full_name || "",
          contact_phone: userData.phone || "",
        }));
      } catch {}
    }
  }, []);

  // ─── Validation Logic (Unchanged) ─────────────────────────────
  const validateField = (name, value) => {
    switch (name) {
      case "waste_type": return value.trim() ? "" : "Waste type is required";
      case "category": return value ? "" : "Category is required";
      case "quantity": return value && Number(value) > 0 ? "" : "Enter a valid quantity";
      case "location": return value.trim() ? "" : "Location is required";
      case "pickup_address": return value.trim() ? "" : "Pickup address is required";
      case "pickup_date": return value ? "" : "Pickup date is required";
      case "pickup_time": return value ? "" : "Pickup time is required";
      default: return "";
    }
  };

  const validateStep = (stepNumber) => {
    const errors = {};
    let fields = [];
    if (stepNumber === 1) fields = ["waste_type", "category", "quantity"];
    if (stepNumber === 2) fields = ["location", "pickup_address", "pickup_date", "pickup_time"];

    fields.forEach((field) => {
      const err = validateField(field, formData[field]);
      if (err) errors[field] = err;
    });

    setFormErrors(errors);
    setTouched((prev) => {
      const next = { ...prev };
      fields.forEach((f) => (next[f] = true));
      return next;
    });

    return Object.keys(errors).length === 0;
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, value);
    setFormErrors((prev) => (err ? { ...prev, [name]: err } : { ...prev, [name]: undefined }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // ─── Image handling ──────────────────────────────────────────
  const handleImage = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please upload an image file.");
    if (file.size > 5 * 1024 * 1024) return setError("Image must be less than 5MB.");
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
      setFormData((prev) => ({ ...prev, image_url: e.target.result }));
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview("");
    setFormData((prev) => ({ ...prev, image_url: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ─── Navigation ──────────────────────────────────────────────
  const nextStep = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, 3));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Submit ──────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2)) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("You are not logged in.");

      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        waste_type: formData.waste_type.trim(),
        location: formData.location.trim(),
        pickup_address: formData.pickup_address.trim(),
        description: formData.description.trim(),
        special_handling: formData.special_handling.trim(),
        contact_person: formData.contact_person.trim(),
        contact_phone: formData.contact_phone.trim(),
        additional_notes: formData.additional_notes.trim(),
      };

      const response = await fetch(`${API_URL}/supplier/listings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to create waste listing.");

      setSuccess("Listing published successfully! Producers are being notified.");
      setTimeout(() => navigate("/dashboard/listings"), 2000);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const wasteTypes = [
    "Organic Waste", "Food Waste", "Agricultural Waste", "Plastic Waste",
    "Paper & Cardboard", "Industrial Waste", "E-Waste", "Textile Waste",
    "Construction Waste", "Biomass Waste", "Mixed Waste", "Other",
  ];

  // ─── Render ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F4F7F5] pb-24 font-sans text-slate-900 selection:bg-[#9CF06B]/30">
      
      {/* Background Grid (Subtle) */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(17, 64, 45, 0.08) 1px, transparent 1px)",
          backgroundSize: "24px 24px"
        }}
      />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-10">
        
        {/* ─── Header ─── */}
        <header className="mb-10">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate("/dashboard/listings")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Post Waste Listing</h1>
              <p className="text-sm text-slate-500">Offer your waste to verified producers in the network.</p>
            </div>
          </div>

          {/* ─── Stepper ─── */}
          <div className="flex items-center justify-between sm:justify-start sm:gap-4">
            {[
              { num: 1, label: "Waste Details" },
              { num: 2, label: "Logistics" },
              { num: 3, label: "Finalize" },
            ].map((s, i) => (
              <div key={s.num} className="flex items-center gap-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${
                      step === s.num
                        ? "bg-[#11402D] text-white ring-4 ring-[#11402D]/10"
                        : step > s.num
                        ? "bg-[#9CF06B] text-[#11402D]"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {step > s.num ? <Check className="h-4 w-4" /> : s.num}
                  </div>
                  <span className={`text-sm font-semibold hidden sm:block ${step === s.num ? "text-slate-900" : step > s.num ? "text-slate-700" : "text-slate-400"}`}>
                    {s.label}
                  </span>
                </div>
                {i < 2 && (
                  <div className={`h-px w-8 sm:w-16 ${step > s.num ? "bg-[#9CF06B]" : "bg-slate-200"}`} />
                )}
              </div>
            ))}
          </div>
        </header>

        {/* ─── Form Card ─── */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <form onSubmit={handleSubmit} noValidate>
            <AnimatePresence mode="wait">
              
              {/* ═══ STEP 1: Details ═══ */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="p-6 sm:p-8 space-y-8"
                >
                  <div className="space-y-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label="Waste Type" error={touched.waste_type && formErrors.waste_type} required>
                        <div className={`relative group ${touched.waste_type && formErrors.waste_type ? "error" : ""}`}>
                          <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <select
                            name="waste_type"
                            value={formData.waste_type}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          >
                            <option value="">Select type...</option>
                            {wasteTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                          <ChevronRight className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 rotate-90 pointer-events-none" />
                        </div>
                      </Field>

                      <Field label="Category" error={touched.category && formErrors.category} required>
                        <div className={`relative group ${touched.category && formErrors.category ? "error" : ""}`}>
                          <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          >
                            <option value="">Select category...</option>
                            <option value="food_waste">Food Waste</option>
                            <option value="agricultural">Agricultural Waste</option>
                            <option value="plastic">Plastic Waste</option>
                            <option value="industrial">Industrial Waste</option>
                            <option value="biomass">Biomass Waste</option>
                            <option value="mixed">Mixed Waste</option>
                            <option value="other">Other</option>
                          </select>
                          <ChevronRight className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 rotate-90 pointer-events-none" />
                        </div>
                      </Field>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label="Quantity" error={touched.quantity && formErrors.quantity} required>
                        <div className={`relative group ${touched.quantity && formErrors.quantity ? "error" : ""}`}>
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 group-focus-within:text-[#11402D]">#</span>
                          <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="e.g. 500"
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>

                      <Field label="Unit">
                        <div className="relative group">
                          <Package className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <select
                            name="unit"
                            value={formData.unit}
                            onChange={handleChange}
                            className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          >
                            <option value="kg">Kilograms (kg)</option>
                            <option value="tons">Tons</option>
                            <option value="cubic_metres">Cubic Metres</option>
                          </select>
                          <ChevronRight className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 rotate-90 pointer-events-none" />
                        </div>
                      </Field>
                    </div>
                  </div>

                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 flex gap-3 items-start">
                    <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-blue-900">Platform Pricing Applies</h4>
                      <p className="text-xs text-blue-700/80 mt-1 leading-relaxed">
                        You don't need to set a price. The platform automatically applies the fixed waste value and transport fee configured by the admin.
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button type="button" onClick={nextStep} className="flex items-center gap-2 rounded-xl bg-[#11402D] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0E2A1C]">
                      Continue <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ═══ STEP 2: Logistics ═══ */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="p-6 sm:p-8 space-y-8"
                >
                  <div className="space-y-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label="City / Region" error={touched.location && formErrors.location} required>
                        <div className={`relative group ${touched.location && formErrors.location ? "error" : ""}`}>
                          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="e.g. Nairobi"
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>

                      <Field label="Pickup Address" error={touched.pickup_address && formErrors.pickup_address} required>
                        <div className={`relative group ${touched.pickup_address && formErrors.pickup_address ? "error" : ""}`}>
                          <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            name="pickup_address"
                            value={formData.pickup_address}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Street, building..."
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label="Pickup Date" error={touched.pickup_date && formErrors.pickup_date} required>
                        <div className={`relative group ${touched.pickup_date && formErrors.pickup_date ? "error" : ""}`}>
                          <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            type="date"
                            name="pickup_date"
                            value={formData.pickup_date}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>

                      <Field label="Pickup Time" error={touched.pickup_time && formErrors.pickup_time} required>
                        <div className={`relative group ${touched.pickup_time && formErrors.pickup_time ? "error" : ""}`}>
                          <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            type="time"
                            name="pickup_time"
                            value={formData.pickup_time}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>
                    </div>

                    <Field label="Availability Window">
                      <div className="relative group">
                        <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                        <select
                          name="availability_window"
                          value={formData.availability_window}
                          onChange={handleChange}
                          className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                        >
                          <option value="business_hours">Business Hours (8AM – 6PM)</option>
                          <option value="extended">Extended Hours (6AM – 10PM)</option>
                          <option value="24_7">24/7</option>
                          <option value="weekdays_only">Weekdays Only</option>
                          <option value="weekends_only">Weekends Only</option>
                          <option value="by_appointment">By Appointment</option>
                        </select>
                        <ChevronRight className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 rotate-90 pointer-events-none" />
                      </div>
                    </Field>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-between">
                    <button type="button" onClick={prevStep} className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">
                      <ChevronLeft className="h-4 w-4" /> Back
                    </button>
                    <button type="button" onClick={nextStep} className="flex items-center gap-2 rounded-xl bg-[#11402D] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0E2A1C]">
                      Continue <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ═══ STEP 3: Finalize ═══ */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="p-6 sm:p-8 space-y-8"
                >
                  <div className="space-y-6">
                    {/* Image Upload */}
                    <Field label="Waste Image (Optional)">
                      <div
                        onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleImage(e.dataTransfer.files?.[0]); }}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                          isDragging ? "border-[#11402D] bg-[#11402D]/5" : "border-slate-300 bg-slate-50 hover:border-[#11402D]/50 hover:bg-slate-100/50"
                        }`}
                      >
                        {imagePreview ? (
                          <div className="relative inline-block group">
                            <img src={imagePreview} alt="Waste" className="max-h-64 rounded-xl object-contain shadow-sm border border-slate-200" />
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -right-3 -top-3 rounded-full bg-white p-2 text-slate-400 shadow-md border border-slate-100 transition hover:text-red-500 hover:scale-105"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="pointer-events-none">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm border border-slate-200">
                              <Upload className="h-5 w-5 text-slate-600" />
                            </div>
                            <p className="text-sm font-semibold text-slate-700">Click to upload or drag and drop</p>
                            <p className="mt-1 text-xs text-slate-400">SVG, PNG, JPG (max. 5MB)</p>
                          </div>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImage(e.target.files?.[0])}
                          className="absolute inset-0 cursor-pointer opacity-0"
                        />
                      </div>
                    </Field>

                    <Field label="Description">
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Describe the quality, source, and condition of the waste..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                      />
                    </Field>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label="Special Handling (Optional)">
                        <div className="relative group">
                          <Info className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            name="special_handling"
                            value={formData.special_handling}
                            onChange={handleChange}
                            placeholder="e.g. Needs sealed bags"
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>

                      <Field label="Additional Notes (Optional)">
                        <div className="relative group">
                          <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            name="additional_notes"
                            value={formData.additional_notes}
                            onChange={handleChange}
                            placeholder="Any extra details"
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label="Contact Person">
                        <div className="relative group">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            name="contact_person"
                            value={formData.contact_person}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>

                      <Field label="Contact Phone">
                        <div className="relative group">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-[#11402D] transition-colors" />
                          <input
                            name="contact_phone"
                            value={formData.contact_phone}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-[#11402D] focus:ring-4 focus:ring-[#11402D]/10"
                          />
                        </div>
                      </Field>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 flex gap-3 items-start">
                    <ShieldCheck className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-500 leading-relaxed">
                      By publishing this listing, all active energy producers will be notified via email and it will appear in their marketplace.
                    </p>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 p-3 text-sm font-medium text-red-600">
                        <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                      </motion.div>
                    )}
                    {success && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-sm font-medium text-emerald-700">
                        <CheckCircle className="h-4 w-4 shrink-0" /> {success}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="pt-4 border-t border-slate-100 flex justify-between">
                    <button type="button" onClick={prevStep} className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">
                      <ChevronLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 rounded-xl bg-[#11402D] px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0E2A1C] disabled:opacity-70"
                    >
                      {loading ? <><Loader className="h-4 w-4 animate-spin" /> Publishing...</> : <><CheckCircle className="h-4 w-4" /> Publish Listing</>}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Standard Field Wrapper ───────────────────────────────────
function Field({ label, error, required, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-xs font-medium text-red-500">
            <AlertCircle className="h-3 w-3 shrink-0" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}