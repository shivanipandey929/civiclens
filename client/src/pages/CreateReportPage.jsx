import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import LocationPicker from '../components/LocationPicker';
import { CATEGORIES, SEVERITIES } from '../utils/constants';
import {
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
  const { user } = useAuth();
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
    else if (title.trim().length > 100) errs.title = 'Title cannot exceed 100 characters';

    if (!category) errs.category = 'Please select a category';
    if (!severity) errs.severity = 'Please select a severity level';

    if (!description.trim()) errs.description = 'Description is required';
    else if (description.trim().length < 15)
      errs.description = 'Please provide at least 15 characters describing the issue';
    else if (description.trim().length > 500)
      errs.description = 'Description cannot exceed 500 characters';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step 2 Validation
  const validateStep2 = () => {
    const errs = {};
    if (!locationData.lat || !locationData.lng) {
      errs.location = 'Please place a pin on the map';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setCurrentStep((prev) => Math.min(prev + 1, 4));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Photo handlers
  const handlePhotoSelect = (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showAlert('Please upload a valid image file (JPEG, PNG, WebP)', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showAlert('Photo size exceeds 5MB limit', 'error');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) handlePhotoSelect(file);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handlePhotoSelect(file);
  };

  const handleRemovePhoto = () => {
    setImageFile(null);
    setImagePreview('');
  };

  // Final Submit
  const handleSubmit = async () => {
    if (!validateStep1() || !validateStep2()) {
      showAlert('Please complete all required fields.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('severity', severity);
      formData.append('latitude', String(locationData.lat));
      formData.append('longitude', String(locationData.lng));
      formData.append('addressLabel', locationData.addressLabel);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await api.post('/api/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success) {
        setSubmittedReport(res.data.report);
        showAlert('Report submitted successfully!', 'success');
      } else {
        showAlert(res.data?.message || 'Failed to submit report', 'error');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error submitting report';
      showAlert(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Screen
  if (submittedReport) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-6">
        <div className="w-16 h-16 bg-[#DFF5E8] text-[#05944F] rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <Badge variant="resolved" size="md">Report Registered</Badge>
          <h1 className="text-2xl font-bold text-[#000000] mt-3">
            Thank you for improving our city!
          </h1>
          <p className="text-xs sm:text-sm text-[#545454] mt-1.5">
            Your civic report has been queued for municipal verification and assigned a tracking reference.
          </p>
        </div>

        <div className="bg-white p-6 rounded-[12px] border border-[#E2E2E2] shadow-none max-w-md mx-auto text-left space-y-3">
          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E2E2]">
            <span className="text-xs text-[#545454]">Report Reference:</span>
            <span className="font-mono font-bold text-sm text-[#000000]">
              {submittedReport.reportCode}
            </span>
          </div>

          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E2E2]">
            <span className="text-xs text-[#545454]">Current Status:</span>
            <Badge variant={submittedReport.status} size="sm">
              {submittedReport.status}
            </Badge>
          </div>

          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E2E2]">
            <span className="text-xs text-[#545454]">Category & Severity:</span>
            <span className="text-xs font-semibold text-[#000000]">
              {submittedReport.category} • {submittedReport.severity}
            </span>
          </div>

          <div className="flex justify-between items-center pb-2.5 border-b border-[#E2E2E2] dark:border-[#262626]">
            <span className="text-xs text-[#545454] dark:text-[#A3A3A3]">Location:</span>
            <span className="text-xs font-medium text-[#000000] dark:text-[#FFFFFF] truncate max-w-[200px]">
              {submittedReport.addressLabel || `${submittedReport.location?.coordinates?.[1]?.toFixed(4)}, ${submittedReport.location?.coordinates?.[0]?.toFixed(4)}`}
            </span>
          </div>

          <div className="p-3 rounded-[8px] bg-[#F3F3F3] dark:bg-[#1C1C1C] text-xs text-[#545454] dark:text-[#A3A3A3] leading-relaxed">
            <strong className="text-[#000000] dark:text-[#FFFFFF] block mb-0.5">What happens next?</strong>
            Your report is currently <strong>Submitted</strong> (not yet verified or in progress). Moderators typically review new reports and photos within 24 hours. You&apos;ll receive an alert in Notifications on every update.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate(`/reports/${submittedReport._id}`)}
          >
            Track on Live Timeline
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              setSubmittedReport(null);
              setCurrentStep(1);
              setTitle('');
              setDescription('');
              setImageFile(null);
              setImagePreview('');
            }}
          >
            Report another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8 text-[#000000] dark:text-[#FFFFFF]">
      {/* Header & Single 4-Step Stepper */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
            Report a Civic Issue
          </h1>
          <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
            Submit local infrastructure defects directly to the triage queue.
          </p>
        </div>

        {/* Stepper (Exactly 4 steps, no Section A/B/C/D labels) */}
        <div className="bg-white p-4 sm:p-5 rounded-[12px] border border-[#E2E2E2]">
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
            <label className="block text-xs font-semibold text-[#000000] uppercase tracking-wider">
              Category <span className="text-[#E11900]">*</span>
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
                  className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] border transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-[#E8F0FE] text-[#276EF1] border-[#276EF1]'
                      : 'bg-[#F3F3F3] text-[#545454] border-transparent hover:text-[#000000]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.category && <p className="text-xs text-[#E11900]">{errors.category}</p>}
          </div>

          {/* Severity Chips */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#000000] uppercase tracking-wider">
              Severity Level <span className="text-[#E11900]">*</span>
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
                  className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] border transition-all cursor-pointer ${
                    severity === sev
                      ? 'bg-[#E8F0FE] text-[#276EF1] border-[#276EF1]'
                      : 'bg-[#F3F3F3] text-[#545454] border-transparent hover:text-[#000000]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
            {errors.severity && <p className="text-xs text-[#E11900]">{errors.severity}</p>}
          </div>

          {/* Title Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#000000] uppercase tracking-wider">
              Issue Title <span className="text-[#E11900]">*</span>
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
              className={`w-full h-[48px] px-4 text-sm text-[#000000] bg-[#F3F3F3] border-none rounded-[8px] outline-none transition-all placeholder:text-[#888888] ${
                errors.title
                  ? 'ring-2 ring-[#E11900]'
                  : 'focus:outline-2 focus:outline-[#000000] focus:outline-offset-0'
              }`}
            />
            {errors.title && <p className="text-xs text-[#E11900]">{errors.title}</p>}
          </div>

          {/* Description with Character Counter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#000000] uppercase tracking-wider">
                Detailed Description <span className="text-[#E11900]">*</span>
              </label>
              <span className={`text-xs ${description.length < 15 ? 'text-[#545454]' : 'text-[#05944F] font-semibold'}`}>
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
              className={`w-full p-3.5 text-sm text-[#000000] bg-[#F3F3F3] border-none rounded-[8px] outline-none transition-all resize-y placeholder:text-[#888888] ${
                errors.description
                  ? 'ring-2 ring-[#E11900]'
                  : 'focus:outline-2 focus:outline-[#000000] focus:outline-offset-0'
              }`}
            />
            {errors.description && <p className="text-xs text-[#E11900]">{errors.description}</p>}
          </div>
        </Card>
      )}

      {/* STEP 2: LOCATION */}
      {currentStep === 2 && (
        <Card className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#000000]">Exact Map Location</h3>
            <p className="text-xs text-[#545454] mt-0.5">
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
          {errors.location && <p className="text-xs text-[#E11900]">{errors.location}</p>}

          {/* Live Duplicate Warning Card listing nearby open reports within 250m */}
          {nearbyDuplicates.length > 0 && (
            <div className="p-4 rounded-[12px] bg-[#FFF3D6] border border-[#FDE68A] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#B76E00]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {nearbyDuplicates.length} nearby {category.toLowerCase()} report(s) found within 250m:
                </span>
              </div>
              <p className="text-xs text-[#545454]">
                To prevent duplicate entries, please review existing reports before submitting.
              </p>
              <div className="space-y-1.5 pt-1">
                {nearbyDuplicates.map((dup) => (
                  <div
                    key={dup._id}
                    className="flex items-center justify-between p-2.5 bg-white rounded-[8px] border border-[#E2E2E2] text-xs"
                  >
                    <div className="truncate mr-2">
                      <span className="font-mono font-bold text-[#276EF1] mr-2">
                        {dup.reportCode}
                      </span>
                      <span className="font-medium text-[#000000] truncate">
                        {dup.title}
                      </span>
                    </div>
                    <Link
                      to={`/reports/${dup._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline shrink-0"
                    >
                      <span>View report</span>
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
              <h3 className="text-sm font-bold text-[#000000]">Photograph Evidence</h3>
              <span className="text-xs text-[#545454] bg-[#F3F3F3] px-2.5 py-0.5 rounded-full font-medium">
                Optional
              </span>
            </div>
            <p className="text-xs text-[#545454] mt-0.5">
              Upload a clear photo to help the municipal field crew evaluate equipment and severity. Max 5MB (JPEG, PNG, WebP).
            </p>
          </div>

          {imagePreview ? (
            <div className="space-y-3">
              <div className="relative rounded-[8px] overflow-hidden border border-[#E2E2E2] dark:border-[#262626] bg-[#F3F3F3] dark:bg-[#1C1C1C] max-h-80 flex items-center justify-center">
                <img
                  src={imagePreview}
                  alt="Evidence preview"
                  className="w-full h-auto max-h-80 object-cover"
                />
              </div>
              {imageFile && (
                <div className="p-3 rounded-[8px] bg-[#F6F6F6] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#000000] dark:text-[#FFFFFF] truncate max-w-[240px]">
                    {imageFile.name} ({Math.max(1, Math.round(imageFile.size / 1024))} KB)
                  </span>
                  <span className="text-[#545454] dark:text-[#A3A3A3]">
                    Attached for human moderator review
                  </span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#000000] transition-colors">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Replace Photo
                  </span>
                </label>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#FDECEA] text-[#E11900] hover:bg-[#FCDAD7] transition-colors cursor-pointer"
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
              className={`border-2 border-dashed rounded-[12px] p-8 text-center transition-all ${
                isDragging
                  ? 'border-[#000000] bg-[#F3F3F3]'
                  : 'border-[#E2E2E2] bg-[#F6F6F6] hover:border-[#888888]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#F3F3F3] text-[#000000] flex items-center justify-center mx-auto mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#000000] mb-1">
                Drag and drop your photo here
              </h4>
              <p className="text-xs text-[#545454] mb-4">
                Supports JPG, PNG, WebP up to 5MB
              </p>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E2E2E2] text-xs font-semibold text-[#000000] rounded-[8px] hover:bg-[#F3F3F3] transition-colors">
                  <Camera className="w-4 h-4 text-[#000000]" />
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
          <div className="border-b border-[#E2E2E2] pb-3">
            <h3 className="text-sm font-bold text-[#000000]">Summary & Final Review</h3>
            <p className="text-xs text-[#545454] mt-0.5">
              Review all information before submitting to the municipal dispatch queue.
            </p>
          </div>

          {/* Section 1 Review */}
          <div className="p-4 rounded-[8px] bg-[#F3F3F3] border border-[#E2E2E2] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
                1. Issue Details
              </span>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            <p className="text-sm font-bold text-[#000000]">{title}</p>
            <div className="flex gap-2">
              <Badge variant="default" size="sm">{category}</Badge>
              <Badge variant={severity?.toLowerCase()} size="sm">{severity} Severity</Badge>
            </div>
            <p className="text-xs text-[#545454] leading-relaxed pt-1">{description}</p>
          </div>

          {/* Section 2 Review */}
          <div className="p-4 rounded-[8px] bg-[#F3F3F3] border border-[#E2E2E2] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
                2. Location
              </span>
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#000000]">{locationData.addressLabel}</p>
                <p className="text-xs font-mono text-[#545454]">
                  Coordinates: {locationData.lat.toFixed(4)}, {locationData.lng.toFixed(4)}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3 Review */}
          <div className="p-4 rounded-[8px] bg-[#F3F3F3] border border-[#E2E2E2] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#545454] uppercase tracking-wider">
                3. Photo Evidence
              </span>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Edit
              </button>
            </div>
            {imagePreview ? (
              <div className="flex items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Evidence"
                  className="w-16 h-16 object-cover rounded-[8px] border border-[#E2E2E2]"
                />
                <span className="text-xs text-[#05944F] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Photo attached
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#545454] italic">No photo attached (Optional)</p>
            )}
          </div>
        </Card>
      )}

      {/* STICKY ACTION BAR aligned with form card */}
      <div className="sticky bottom-16 md:bottom-0 bg-white dark:bg-[#141414] border border-[#E2E2E2] dark:border-[#262626] rounded-[12px] p-4 mt-6 z-20 flex items-center justify-between gap-3">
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
  );
};

export default CreateReportPage;
