import React, { useState } from 'react';
import {
  Car,
  Calendar,
  MapPin,
  FileCheck,
  CheckCircle2,
  X,
  Sparkles,
  PhoneCall,
  Clock,
  ShieldCheck,
  AlertCircle,
  UploadCloud,
  Search
} from 'lucide-react';
import { Vehicle, InterestSubmission } from '@/types';
import { api } from '@/lib/api';
import { getVehicleWhatsAppUrl } from '@/lib/whatsapp';
import { useLanguage } from '@/lib/i18n';

interface VehicleInterestModalProps {
  vehicle: Vehicle | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (submission: InterestSubmission) => void;
  selectedColor?: string;
  initialParams?: {
    pickupLocation?: string;
    pickupDate?: string;
    returnDate?: string;
  } | null;
  onOpenTrack?: (refId?: string) => void;
}

export const VehicleInterestModal: React.FC<VehicleInterestModalProps> = ({
  vehicle,
  isOpen,
  onClose,
  onSuccess,
  selectedColor,
  initialParams,
  onOpenTrack,
}) => {
  const { tr } = useLanguage();
  const resetAndClose = React.useCallback(() => {
    setSubmittedData(null);
    setName('');
    setPhone('');
    setEmail('');
    setPickupDate('');
    setReturnDate('');
    setMessage('');
    setError(null);
    setFieldErrors({});
    setTouched({});
    onClose();
  }, [onClose]);

  // Prevent background scrolling and stop Lenis momentum smooth scroll while modal is open
  React.useEffect(() => {
    if (isOpen) {
      const origBodyOverflow = document.body.style.overflow;
      const origHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      const lenis = (window as any).__lenis;
      if (lenis && typeof lenis.stop === 'function') {
        lenis.stop();
      }

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          resetAndClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = origBodyOverflow;
        document.documentElement.style.overflow = origHtmlOverflow;
        if (lenis && typeof lenis.start === 'function') {
          lenis.start();
        }
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, resetAndClose]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [pickupLocation, setPickupLocation] = useState('Kakinada Main Hub (Bhanugudi Junction)');
  const [idProofUrl, setIdProofUrl] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Anti-bot honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submittedData, setSubmittedData] = useState<InterestSubmission | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeExistingEnquiry, setActiveExistingEnquiry] = useState<{
    refId: string;
    phone?: string;
    itemName?: string;
    createdAt?: string;
    progressStage?: string;
  } | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      const active = api.getActiveUserEnquiry();
      setActiveExistingEnquiry(active);
    }
  }, [isOpen]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError(tr('File exceeds 5MB limit. Please upload a smaller image or PDF.', 'ఫైల్ 5MB పరిమితిని మించింది. దయచేసి చిన్న ఫోటో లేదా PDF అప్‌లోడ్ చేయండి.'));
      return;
    }
    setUploadError(null);
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setIdProofUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Pre-fill fields from search bar if available
  React.useEffect(() => {
    if (isOpen && initialParams) {
      if (initialParams.pickupDate) setPickupDate(initialParams.pickupDate);
      if (initialParams.returnDate) setReturnDate(initialParams.returnDate);
      if (initialParams.pickupLocation) setPickupLocation(initialParams.pickupLocation);
    }
  }, [isOpen, initialParams]);

  if (!isOpen || !vehicle) return null;

  const validate = (fieldsToValidate?: { name?: string; phone?: string; pickupDate?: string; returnDate?: string }) => {
    const valName = fieldsToValidate?.name !== undefined ? fieldsToValidate.name : name;
    const valPhone = fieldsToValidate?.phone !== undefined ? fieldsToValidate.phone : phone;
    const valPickup = fieldsToValidate?.pickupDate !== undefined ? fieldsToValidate.pickupDate : pickupDate;
    const valReturn = fieldsToValidate?.returnDate !== undefined ? fieldsToValidate.returnDate : returnDate;

    const errs: Record<string, string> = {};

    if (!valName.trim()) {
      errs.name = tr('Full name is required', 'పూర్తి పేరు అవసరం');
    } else if (valName.trim().length < 2) {
      errs.name = tr('Name must be at least 2 characters', 'పేరు కనీసం 2 అక్షరాలు ఉండాలి');
    }

    const cleanPhone = valPhone.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      errs.phone = tr('Mobile phone number is required', 'మొబైల్ నంబర్ అవసరం');
    } else if (cleanPhone.length !== 10) {
      errs.phone = tr('Please enter a valid 10-digit mobile number', 'దయచేసి సరైన 10-అంకెల మొబైల్ నంబర్ నమోదు చేయండి');
    }

    if (!valPickup) {
      errs.pickupDate = tr('Pickup date is required', 'పికప్ తేదీ అవసరం');
    }

    if (!valReturn) {
      errs.returnDate = tr('Return date is required', 'తిరిగి ఇచ్చే తేదీ అవసరం');
    } else if (valPickup && new Date(valReturn) < new Date(valPickup)) {
      errs.returnDate = tr('Return date cannot be earlier than pickup date', 'తిరిగి ఇచ్చే తేదీ పికప్ తేదీ కంటే ముందు ఉండకూడదు');
    }

    setFieldErrors(errs);
    return errs;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validate();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      // Bot detected, silently reject
      return;
    }

    // Active enquiry check
    if (activeExistingEnquiry) {
      setError(`You already have an active reservation enquiry (Ref ID: ${activeExistingEnquiry.refId}). Each user is limited to 1 active enquiry to prevent duplicate submissions.`);
      return;
    }

    setTouched({ name: true, phone: true, pickupDate: true, returnDate: true });
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setError(tr('Please resolve the highlighted errors before submitting.', 'దయచేసి సబ్మిట్ చేసే ముందు ఎరుపు రంగులో ఉన్న వివరాలను సరిచేయండి.'));
      return;
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    setSubmitting(true);
    setError(null);

    try {
      const submission = await api.submitInterest({
        type: 'vehicle',
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        selectedColor,
        name: name.trim(),
        phone: cleanPhone,
        email: email.trim(),
        pickupDate,
        returnDate,
        pickupLocation,
        idProofUrl: idProofUrl.trim() || undefined,
        message: message.trim() || undefined,
        honeypot,
      });

      setActiveExistingEnquiry({
        refId: submission.refId,
        phone: cleanPhone,
        itemName: submission.vehicleName,
        createdAt: submission.createdAt,
        progressStage: submission.progressStage,
      });
      setSubmittedData(submission);
      onSuccess(submission);
    } catch (err: any) {
      const active = api.getActiveUserEnquiry();
      if (active) {
        setActiveExistingEnquiry(active);
      }
      setError(err?.message || 'Failed to submit booking inquiry. Please try again or WhatsApp us.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          resetAndClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        data-lenis-prevent
        className="relative w-full max-w-xl bg-[#FFFDF7] dark:bg-slate-900 rounded-3xl border border-[#E8DFCF] dark:border-slate-800 shadow-2xl overflow-y-auto max-h-[90dvh] my-auto p-5 sm:p-7"
      >
        {/* Universal Top-Right Close Button (Always visible on Form & Success states) */}
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 p-2 min-w-[38px] min-h-[38px] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-full bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Success View */}
        {submittedData ? (
          <div className="text-center py-2 sm:py-3 space-y-3.5 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="px-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {tr('Interest Successfully Registered', 'విచారణ విజయవంతంగా నమోదు చేయబడింది')}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {tr('Your Interest is Registered!', 'మీ ఆసక్తి నమోదు చేయబడింది!')}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {tr('Our Kakinada team has received your enquiry details for', 'మా కాకినాడ బృందం మీ విచారణ వివరాలను అందుకుంది: ')}{' '}
                <strong className="text-slate-900 dark:text-white">{vehicle.name}</strong>{' '}
                {tr('and will contact you directly to confirm availability and schedule pickup.', 'మరియు వాహన లభ్యతను నిర్ధారించి పికప్ కోసం మిమ్మల్ని నేరుగా సంప్రదిస్తారు.')}
              </p>
            </div>

            {/* Reference ID Callout Box */}
            <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
              <p className="text-[10px] sm:text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
                {tr('Interest Reference ID', 'విచారణ రిఫరెన్స్ ఐడి')}
              </p>
              <p className="font-mono text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-wider">
                {submittedData.refId}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {tr(`Save this Reference ID to track status anytime with your phone number (${submittedData.phone})`, `మీ ఫోన్ నంబర్ (${submittedData.phone})తో స్టేటస్ ట్రాక్ చేయడానికి ఈ రిఫరెన్స్ ఐడిని సేవ్ చేసుకోండి`)}
              </p>
            </div>

            {/* Requested Rental Dates & Booking Summary Card */}
            <div className="p-3 sm:p-3.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-left space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-blue-900 dark:text-blue-300">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>{tr('Requested Rental Dates', 'కోరిన అద్దె తేదీలు')}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 font-extrabold text-[10px]">
                  {tr('No Payment Required Upfront', 'ముందస్తు చెల్లింపు అవసరం లేదు')}
                </span>
              </div>

              <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-blue-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">{tr('Pickup Date', 'పికప్ తేదీ')}</span>
                  <strong className="text-xs sm:text-sm text-slate-900 dark:text-white font-mono">{submittedData.pickupDate}</strong>
                </div>
                <div className="text-slate-400 font-bold px-2">→</div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">{tr('Return Date', 'తిరిగి ఇచ్చే తేదీ')}</span>
                  <strong className="text-xs sm:text-sm text-slate-900 dark:text-white font-mono">{submittedData.returnDate}</strong>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                <span>{tr('Selected Pickup Hub:', 'ఎంచుకున్న పికప్ స్థానం:')}</span>
                <strong className="text-slate-900 dark:text-white truncate max-w-[240px]">{submittedData.pickupLocation}</strong>
              </div>
            </div>

            {/* WhatsApp Deep Link CTA & Action Buttons */}
            <div className="space-y-2.5 pt-1">
              <a
                href={getVehicleWhatsAppUrl(
                  vehicle.name,
                  submittedData.refId,
                  submittedData.pickupDate,
                  submittedData.returnDate
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm tracking-wide shadow-md flex items-center justify-center gap-2 transition-all btn-interactive"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{tr('Confirm Interest on WhatsApp', 'వాట్సాప్‌లో నిర్ధారించండి')}</span>
              </a>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{tr('Done / Return to Fleet', 'పూర్తయింది / వాహనాలకు తిరిగి వెళ్ళండి')}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <div>
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 pr-12">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Car className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {tr('Express Interest', 'ఆసక్తి తెలపండి')}
                  </span>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {vehicle.name}
                    </h3>
                    {selectedColor && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        {tr('Color:', 'రంగు:')} {selectedColor}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tariff highlight */}
            <div className="my-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                {tr('Tariff:', 'ధర:')} <strong className="text-slate-900 dark:text-white">₹{vehicle.pricePerDay}/{tr('day', 'రోజు')}</strong>
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {tr('Deposit:', 'డిపాజిట్:')} <strong className="text-slate-900 dark:text-white">₹{vehicle.deposit}</strong>
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {tr('Free Run:', 'ఉచిత కి.మీ:')} <strong className="text-slate-900 dark:text-white">{vehicle.kmLimit} {tr('km/day', 'కి.మీ/రోజు')}</strong>
              </span>
            </div>

            {/* Active Reservation Anti-Abuse Notification */}
            {activeExistingEnquiry && (
              <div className="mb-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 animate-in fade-in">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center justify-between flex-wrap gap-1.5">
                      <span className="font-bold text-xs text-amber-800 dark:text-amber-300">
                        {tr('Active Reservation Enquiry Detected', 'యాక్టివ్ రిజర్వేషన్ విచారణ గుర్తించబడింది')}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                        {tr('Limit: 1 Active Enquiry', 'పరిమితి: 1 యాక్టివ్ విచారణ')}
                      </span>
                    </div>
                    <p className="text-xs text-amber-800/90 dark:text-amber-200/90 mt-1 leading-relaxed">
                      {tr(
                        `You already have an active enquiry (Ref ID: ${activeExistingEnquiry.refId}${activeExistingEnquiry.itemName ? ` for ${activeExistingEnquiry.itemName}` : ''}). To prevent duplicate bookings and spam flood attacks, each customer is limited to 1 active request.`,
                        `మీరు ఇప్పటికే ఒక విచారణను నమోదు చేశారు (రిఫరెన్స్ ఐడి: ${activeExistingEnquiry.refId}). డూప్లికేట్ బుకింగ్‌లను నివారించడానికి ఒక కస్టమర్‌కు 1 యాక్టివ్ విచారణ మాత్రమే అనుమతించబడుతుంది.`
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      {onOpenTrack && (
                        <button
                          type="button"
                          onClick={() => {
                            resetAndClose();
                            onOpenTrack(activeExistingEnquiry.refId);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>{tr('Track Ref ID:', 'స్టేటస్ చూడండి:')} {activeExistingEnquiry.refId}</span>
                        </button>
                      )}
                      <a
                        href={getVehicleWhatsAppUrl(vehicle.name, activeExistingEnquiry.refId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{tr('Modify via WhatsApp', 'వాట్సాప్ ద్వారా మార్చండి')}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error banner */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              {/* Anti-spam honeypot (hidden from screen) */}
              <input
                type="text"
                name="website_source"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {tr('Your Full Name *', 'మీ పూర్తి పేరు *')}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (touched.name) validate({ name: e.target.value });
                    }}
                    onBlur={() => handleBlur('name')}
                    placeholder="e.g. Ramesh Varma"
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-slate-100 text-base sm:text-xs transition-colors duration-200 focus:outline-none focus:ring-2 ${
                      touched.name && fieldErrors.name
                        ? 'border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20'
                    }`}
                    aria-invalid={!!(touched.name && fieldErrors.name)}
                    aria-describedby={touched.name && fieldErrors.name ? 'name-error' : undefined}
                    required
                  />
                  {touched.name && fieldErrors.name && (
                    <p id="name-error" className="mt-1 text-[11px] text-rose-500 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />
                      <span>{fieldErrors.name}</span>
                    </p>
                  )}
                </div>

                {/* Mobile Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {tr('Mobile Phone *', 'మొబైల్ నంబర్ *')}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (touched.phone) validate({ phone: e.target.value });
                    }}
                    onBlur={() => handleBlur('phone')}
                    placeholder="e.g. 9876543210"
                    maxLength={10}
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-slate-100 text-base sm:text-xs transition-colors duration-200 focus:outline-none focus:ring-2 ${
                      touched.phone && fieldErrors.phone
                        ? 'border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20'
                    }`}
                    aria-invalid={!!(touched.phone && fieldErrors.phone)}
                    aria-describedby={touched.phone && fieldErrors.phone ? 'phone-error' : undefined}
                    required
                  />
                  {touched.phone && fieldErrors.phone && (
                    <p id="phone-error" className="mt-1 text-[11px] text-rose-500 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />
                      <span>{fieldErrors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Email Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {tr('Email Address (Optional)', 'ఈమెయిల్ చిరునామా (ఐచ్ఛికం)')}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ramesh@example.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-base sm:text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                  />
                </div>

                {/* Pickup Location */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {tr('Pickup Location', 'పికప్ స్థానం')}
                  </label>
                  <select
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-base sm:text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                  >
                    <option value="Kakinada Main Hub (Bhanugudi Junction)">
                      Kakinada Main Hub (Bhanugudi)
                    </option>
                    <option value="Kakinada Town Railway Station">
                      Kakinada Town Railway Station
                    </option>
                    <option value="Kakinada Port Railway Station">
                      Kakinada Port Railway Station
                    </option>
                    <option value="RTC Complex Kakinada">
                      RTC Complex Kakinada
                    </option>
                    <option value="Doorstep Delivery in Kakinada">
                      Doorstep Delivery (+₹200)
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Pickup Date */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {tr('Pickup Date & Time *', 'పికప్ తేదీ *')}
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => {
                      setPickupDate(e.target.value);
                      if (touched.pickupDate) validate({ pickupDate: e.target.value });
                    }}
                    onBlur={() => handleBlur('pickupDate')}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-slate-100 text-base sm:text-xs transition-colors duration-200 focus:outline-none focus:ring-2 ${
                      touched.pickupDate && fieldErrors.pickupDate
                        ? 'border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20'
                    }`}
                    aria-invalid={!!(touched.pickupDate && fieldErrors.pickupDate)}
                    aria-describedby={touched.pickupDate && fieldErrors.pickupDate ? 'pickup-error' : undefined}
                    required
                  />
                  {touched.pickupDate && fieldErrors.pickupDate && (
                    <p id="pickup-error" className="mt-1 text-[11px] text-rose-500 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />
                      <span>{fieldErrors.pickupDate}</span>
                    </p>
                  )}
                </div>

                {/* Return Date */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {tr('Return Date & Time *', 'తిరిగి ఇచ్చే తేదీ *')}
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => {
                      setReturnDate(e.target.value);
                      if (touched.returnDate) validate({ returnDate: e.target.value });
                    }}
                    onBlur={() => handleBlur('returnDate')}
                    min={pickupDate || new Date().toISOString().split('T')[0]}
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-slate-100 text-base sm:text-xs transition-colors duration-200 focus:outline-none focus:ring-2 ${
                      touched.returnDate && fieldErrors.returnDate
                        ? 'border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20'
                    }`}
                    aria-invalid={!!(touched.returnDate && fieldErrors.returnDate)}
                    aria-describedby={touched.returnDate && fieldErrors.returnDate ? 'return-error' : undefined}
                    required
                  />
                  {touched.returnDate && fieldErrors.returnDate && (
                    <p id="return-error" className="mt-1 text-[11px] text-rose-500 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />
                      <span>{fieldErrors.returnDate}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {tr('Driving Licence / ID Proof (Optional for Faster Handover)', 'డ్రైవింగ్ లైసెన్స్ / ID ప్రూఫ్ (ఐచ్ఛికం)')}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-blue-400 dark:border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-semibold transition-colors">
                    <UploadCloud className="w-4 h-4" />
                    <span className="truncate max-w-[200px]">
                      {uploadedFileName
                        ? `${tr('Attached:', 'జతచేయబడింది:')} ${uploadedFileName}`
                        : tr('Upload Licence (Image/PDF)', 'లైసెన్స్ అప్‌లోడ్ చేయండి (ఫోటో/PDF)')}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={idProofUrl.startsWith('data:') ? '' : idProofUrl}
                    onChange={(e) => {
                      setIdProofUrl(e.target.value);
                      setUploadedFileName(null);
                    }}
                    placeholder={idProofUrl.startsWith('data:') ? 'Document attached via upload' : 'Or Drive / DigiLocker / Pickup link'}
                    disabled={idProofUrl.startsWith('data:')}
                    className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-base sm:text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors disabled:opacity-75 disabled:cursor-not-allowed"
                  />
                </div>
                {uploadedFileName && idProofUrl.startsWith('data:') && (
                  <div className="flex items-center justify-between mt-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-[11px] text-emerald-700 dark:text-emerald-300">
                    <span className="truncate">✓ Document ready for verification: {uploadedFileName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIdProofUrl('');
                        setUploadedFileName(null);
                      }}
                      className="text-xs text-rose-500 hover:text-rose-700 ml-2 font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {uploadError && (
                  <p className="text-[11px] text-rose-500 mt-1 font-medium">{uploadError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {tr('Specific Requests or Message (Optional)', 'ప్రత్యేక అభ్యర్థనలు లేదా సందేశం (ఐచ్ఛికం)')}
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={tr('Need extra helmet, child seat, early morning pickup...', 'అదనపు హెల్మెట్, చైల్డ్ సీట్, ఉదయం పికప్ కావాలి...')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-base sm:text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none resize-none transition-colors"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                {activeExistingEnquiry ? (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-2">
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                      {tr(`Enquiry already in progress (Ref: ${activeExistingEnquiry.refId})`, `విచారణ ఇప్పటికే కొనసాగుతోంది (రిఫరెన్స్: ${activeExistingEnquiry.refId})`)}
                    </p>
                    <p className="text-[11px] text-amber-700/90 dark:text-amber-300/90">
                      {tr(
                        'Submissions are restricted to 1 active reservation per user to protect system resources. Please track your enquiry above or contact us directly on WhatsApp to make changes.',
                        'సిస్టమ్ వనరులను కాపాడటానికి ఒక్కో యూజర్‌కు 1 యాక్టివ్ విచారణ మాత్రమే అనుమతించబడుతుంది. మార్పుల కోసం దయచేసి పైన ట్రాక్ చేయండి లేదా వాట్సాప్‌లో మమ్మల్ని సంప్రదించండి.'
                      )}
                    </p>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-4 min-h-[48px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm tracking-wide shadow-md shadow-blue-600/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60 btn-interactive"
                  >
                    {submitting ? (
                      <Clock className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-white" />
                    )}
                    <span>
                      {submitting
                        ? tr('Registering Interest...', 'నమోదు అవుతోంది...')
                        : tr("Submit My Interest (I'm Interested)", 'నా ఆసక్తిని నమోదు చేయండి (సబ్మిట్)')}
                    </span>
                  </button>
                )}
                <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-2">
                  🔒 {tr('No payment required upfront. Amma Travels team will coordinate your pickup directly.', 'ముందస్తు చెల్లింపు అవసరం లేదు. అమ్మా ట్రావెల్స్ టీమ్ నేరుగా మిమ్మల్ని సంప్రదించి ఏర్పాట్లు చేస్తుంది.')}
                </p>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
