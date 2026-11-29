import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import LocationPicker from '../components/LocationPicker';
import { CATEGORIES, SEVERITIES } from '../utils/constants';
import {
  FileText,
  MapPin,
  Camera,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  X,
  Upload,
  RefreshCw,
  ExternalLink,
  Edit2
} from 'lucide-react';
import { Button, Stepper, Badge, Card } from '../components/ui';

const WIZARD_STEPS = [
  { id: 1, title: 'Details', subtitle: 'Category & info' },
  { id: 2, title: 'Location', subtitle: 'Pin on map' },
  { id: 3, title: 'Photo', subtitle: 'Optional evidence' },
  { id: 4, title: 'Review', subtitle: 'Confirm & submit' },
];

const CreateReportPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  // 4-Step Stepper State: 1 = Details, 2 = Location, 3 = Photo, 4 = Review
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Details
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Potholes');
  const [severity, setSeverity] = useState('Medium');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  // Step 2: Location
  const [locationData, setLocationData] = useState({
    lat: 19.0760,
    lng: 72.8777,
    addressLabel: 'Bandra West, Mumbai'
  });
  const [nearbyDuplicates, setNearbyDuplicates] = useState([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  // Step 3: Photo (optional)
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Step 4: Submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState(null);

  useEffect(() => {
    document.title = 'Report an Issue | CivicLens';
  }, []);

  // Check nearby duplicates whenever category or location changes in Step 2
  useEffect(() => {
    if (currentStep === 2 && locationData.lat && locationData.lng) {
      checkNearbyDuplicates();
    }
  }, [currentStep, locationData.lat, locationData.lng, category]);

  const checkNearbyDuplicates = async () => {
    setCheckingDuplicates(true);
    try {
      const res = await api.get('/api/reports/nearby', {
        params: {
          lat: locationData.lat,
          lng: locationData.lng,
          category,
          maxDistance: 250
        }
      });
      if (res.data?.success) {
        setNearbyDuplicates(res.data.candidateDuplicates || []);
      }
    } catch {
      setNearbyDuplicates([]);
    } finally {
      setCheckingDuplicates(false);
    }
  };

  // Step 1 Validation
  const validateStep1 = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Title is required';
    else if (title.trim().length < 5) errs.title = 'Title must be at least 5 characters';
    
    if (!category) errs.category = 'Please select a category';
    if (!severity) errs.severity = 'Please select a severity';
    
    if (!description.trim()) errs.description = 'Description is required';
    else if (description.trim().length < 15) errs.description = 'Please provide at least 15 characters describing the issue';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step 2 Validation
  const validateStep2 = () => {
    const errs = {};
    if (!locationData.lat || !locationData.lng || !locationData.addressLabel) {
      errs.location = 'Please place a pin or enter an address for this report';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step navigation
  const handleNext = () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!validateStep2()) return;
      setCurrentStep(3);
    } else if (currentStep === 3) {
      // Photo is optional
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setErrors({});
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Photo handlers
  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    validateAndSetFile(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      showAlert('Only JPEG, PNG, or WebP images are allowed', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showAlert('Photo size must not exceed 5MB', 'error');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setImageFile(null);
    setImagePreview('');
  };

  // Submission
  const handleSubmit = async () => {
    if (!isAuthenticated) {
      showAlert('Please sign in to submit a report', 'warning');
      navigate('/login', { state: { from: { pathname: '/report' } } });
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('severity', severity);
      formData.append('latitude', locationData.lat);
      formData.append('longitude', locationData.lng);
      formData.append('addressLabel', locationData.addressLabel);

      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await api.post('/api/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        showAlert('Civic issue reported successfully!', 'success');
        setSubmittedReport(res.data.report);
      }
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Submission failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForNew = () => {
    setTitle('');
    setDescription('');
    setCategory('Potholes');
    setSeverity('Medium');
    setImageFile(null);
    setImagePreview('');
    setSubmittedReport(null);
    setCurrentStep(1);
  };

  // SUCCESS SCREEN (matches Stage 3 spec)
  if (submittedReport) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <Badge variant="resolved" size="md">Report Registered</Badge>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-3">
            Thank you for improving our city!
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1.5">
            Your civic report has been queued for municipal verification and assigned a tracking reference.
          </p>
        </div>

        <div className="bg-white p-6 rounded-[16px] border border-[#E2E8F0] shadow-sm max-w-md mx-auto text-left space-y-3">
          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E8F0]">
            <span className="text-xs text-[#64748B]">Report Reference:</span>
            <span className="font-mono font-bold text-sm text-[#1D4ED8]">
              {submittedReport.reportCode}
            </span>
          </div>

          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E8F0]">
            <span className="text-xs text-[#64748B]">Current Status:</span>
            <Badge variant={submittedReport.status} size="sm">
              {submittedReport.status}
            </Badge>
          </div>

          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E8F0]">
            <span className="text-xs text-[#64748B]">Category & Severity:</span>
            <span className="text-xs font-semibold text-[#0F172A]">
              {submittedReport.category} • {submittedReport.severity}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-[#64748B]">Location:</span>
            <span className="text-xs text-[#0F172A] font-medium truncate max-w-[200px]">
              {submittedReport.addressLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link to={`/app/reports/${submittedReport._id || submittedReport.reportCode}`}>
            <Button variant="primary" size="md">
              Track this report
            </Button>
          </Link>
          <Button variant="secondary" size="md" onClick={handleResetForNew}>
            Report another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Header & Single 4-Step Stepper */}
      <div className="space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Report a Civic Issue
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Submit local infrastructure defects directly to your municipal field triage team.
          </p>
        </div>

        {/* Stepper (Exactly 4 steps, no Section A/B/C/D labels) */}
        <div className="bg-white p-4 sm:p-5 rounded-[16px] border border-[#E2E8F0] shadow-sm">
          <Stepper
            steps={WIZARD_STEPS}
            currentStep={currentStep}
            onStepClick={(step) => setCurrentStep(step)}
          />
        </div>
      </div>

      {/* STEP 1: DETAILS */}
      {currentStep === 1 && (
        <Card className="space-y-5">
          {/* Category Chips */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
              Category <span className="text-[#DC2626]">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (errors.category) setErrors({ ...errors, category: null });
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-[12px] border transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] ring-1 ring-[#BFDBFE]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.category && <p className="text-xs text-[#DC2626]">{errors.category}</p>}
          </div>

          {/* Severity Chips */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
              Severity Level <span className="text-[#DC2626]">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {SEVERITIES.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => {
                    setSeverity(sev);
                    if (errors.severity) setErrors({ ...errors, severity: null });
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-[12px] border transition-all cursor-pointer ${
                    severity === sev
                      ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] ring-1 ring-[#BFDBFE]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
            {errors.severity && <p className="text-xs text-[#DC2626]">{errors.severity}</p>}
          </div>

          {/* Title Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
              Issue Title <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: null });
              }}
              placeholder="E.g. Deep pothole causing vehicular hazard near crosswalk"
              className={`w-full h-11 px-4 text-sm text-[#0F172A] bg-white border rounded-[12px] outline-none transition-all ${
                errors.title
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF]'
              }`}
            />
            {errors.title && <p className="text-xs text-[#DC2626]">{errors.title}</p>}
          </div>

          {/* Description with Character Counter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
                Detailed Description <span className="text-[#DC2626]">*</span>
              </label>
              <span className={`text-[11px] ${description.length < 15 ? 'text-[#64748B]' : 'text-[#16A34A] font-semibold'}`}>
                {description.length} / 500 characters
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={500}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors({ ...errors, description: null });
              }}
              placeholder="Describe what needs repair, hazards present, or landmarks to help field technicians locate the problem quickly."
              className={`w-full p-3.5 text-sm text-[#0F172A] bg-white border rounded-[12px] outline-none transition-all resize-y ${
                errors.description
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF]'
              }`}
            />
            {errors.description && <p className="text-xs text-[#DC2626]">{errors.description}</p>}
          </div>
        </Card>
      )}

      {/* STEP 2: LOCATION */}
      {currentStep === 2 && (
        <Card className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">Exact Map Location</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Drag or click the map to place the pin at the defect's exact position.
            </p>
          </div>

          <LocationPicker
            latitude={locationData.lat}
            longitude={locationData.lng}
            addressLabel={locationData.addressLabel}
            onChange={(loc) => {
              setLocationData(loc);
              if (errors.location) setErrors({ ...errors, location: null });
            }}
          />
          {errors.location && <p className="text-xs text-[#DC2626]">{errors.location}</p>}

          {/* Live Duplicate Warning Card listing nearby open reports within 250m */}
          {nearbyDuplicates.length > 0 && (
            <div className="p-4 rounded-[12px] bg-[#FEF3C7] border border-[#FDE68A] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#D97706]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {nearbyDuplicates.length} nearby {category.toLowerCase()} report(s) found within 250m:
                </span>
              </div>
              <p className="text-xs text-[#0F172A]/80">
                To prevent duplicate entries, please review existing reports before submitting.
              </p>
              <div className="space-y-1.5 pt-1">
                {nearbyDuplicates.map((dup) => (
                  <div
                    key={dup._id}
                    className="flex items-center justify-between p-2 bg-white rounded-lg border border-[#FDE68A] text-xs"
                  >
                    <div className="truncate mr-2">
                      <span className="font-mono font-bold text-[#1D4ED8] mr-2">
                        {dup.reportCode}
                      </span>
                      <span className="font-medium text-[#0F172A] truncate">
                        {dup.title}
                      </span>
                    </div>
                    <Link
                      to={`/reports/${dup._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline shrink-0"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* STEP 3: PHOTO (Optional) */}
      {currentStep === 3 && (
        <Card className="space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">Photograph Evidence</h3>
              <span className="text-xs text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-full">
                Optional
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Upload a clear photo to help the municipal field crew evaluate equipment and severity. Max 5MB (JPEG, PNG, WebP).
            </p>
          </div>

          {imagePreview ? (
            <div className="space-y-3">
              <div className="relative rounded-[16px] overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] max-h-80 flex items-center justify-center">
                <img
                  src={imagePreview}
                  alt="Evidence preview"
                  className="w-full h-auto max-h-80 object-cover"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-[12px] bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] hover:bg-[#DBEAFE] transition-colors">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Replace Photo
                  </span>
                </label>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-[12px] bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA] hover:bg-[#FCDAD7] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
              className={`border-2 border-dashed rounded-[16px] p-8 text-center transition-all ${
                isDragging
                  ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center mx-auto mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#0F172A] mb-1">
                Drag and drop your photo here
              </h4>
              <p className="text-xs text-[#64748B] mb-4">
                Supports JPG, PNG, WebP up to 5MB
              </p>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] rounded-[12px] hover:bg-[#F1F5F9] transition-colors shadow-xs">
                  <Camera className="w-4 h-4 text-[#1D4ED8]" />
                  Browse Photo from Device
                </span>
              </label>
            </div>
          )}
        </Card>
      )}

      {/* STEP 4: REVIEW & SUBMIT */}
      {currentStep === 4 && (
        <Card className="space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Summary & Final Review</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Review all information before submitting to the municipal dispatch queue.
            </p>
          </div>

          {/* Section 1 Review */}
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                1. Issue Details
              </span>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            <p className="text-sm font-bold text-[#0F172A]">{title}</p>
            <div className="flex gap-2">
              <Badge variant="default" size="sm">{category}</Badge>
              <Badge variant={severity?.toLowerCase()} size="sm">{severity} Severity</Badge>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed pt-1">{description}</p>
          </div>

          {/* Section 2 Review */}
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                2. Location
              </span>
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">{locationData.addressLabel}</p>
                <p className="text-[11px] font-mono text-[#64748B]">
                  Coordinates: {locationData.lat.toFixed(4)}, {locationData.lng.toFixed(4)}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3 Review */}
          <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                3. Photo Evidence
              </span>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            {imagePreview ? (
              <div className="flex items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Evidence"
                  className="w-16 h-16 object-cover rounded-[8px] border border-[#E2E8F0]"
                />
                <span className="text-xs text-[#16A34A] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Photo attached
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#64748B] italic">No photo attached (Optional)</p>
            )}
          </div>
        </Card>
      )}

      {/* STICKY FOOTER with Back and Next / Submit */}
      <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-xs border-t border-[#E2E8F0] p-4 z-30 shadow-lg">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <Button
              variant="secondary"
              size="md"
              onClick={handleBack}
              icon={ArrowLeft}
              iconPosition="left"
            >
              Back
            </Button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <Button
              variant="primary"
              size="md"
              onClick={handleNext}
              icon={ArrowRight}
              iconPosition="right"
            >
              Continue to {WIZARD_STEPS[currentStep]?.title || 'Next'}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              loading={isSubmitting}
              onClick={handleSubmit}
              icon={CheckCircle2}
              iconPosition="right"
            >
              Submit Report
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateReportPage;
