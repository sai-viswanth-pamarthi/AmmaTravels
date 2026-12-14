import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Car,
  Bike,
  Settings,
  Fuel,
  Users,
  Shield,
  Gauge,
  Briefcase,
  Wind,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  Calendar,
  Image as ImageIcon,
  Check,
  ChevronRight,
  ChevronLeft,
  Info,
  Maximize2
} from 'lucide-react';
import { Vehicle } from '@/types';
import { getVehicleWhatsAppUrl } from '@/lib/whatsapp';
import {
  resolveVehicleColorVariants,
  resolveVehicleImageForColor,
  resolveCompleteVehicleGallery,
} from '@/lib/vehicleMedia';
import {
  useLanguage,
  translateTransmission,
  translateFuel,
  translateVehicleStatus,
  translateSubType,
} from '@/lib/i18n';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  initialColor?: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectInterest: (vehicle: Vehicle, selectedColor?: string) => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({
  vehicle,
  initialColor,
  isOpen,
  onClose,
  onSelectInterest,
}) => {
  const { lang, tr } = useLanguage();
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryActiveIndex, setGalleryActiveIndex] = useState(0);
  const [activeColorPhotoIndex, setActiveColorPhotoIndex] = useState(0);

  // Compute available colors (model-specific / admin-configured variants with photos)
  const availableColors = useMemo(() => {
    return vehicle ? resolveVehicleColorVariants(vehicle) : [];
  }, [vehicle]);

  const [selectedColor, setSelectedColor] = useState<string>(
    initialColor || availableColors[0]?.name || 'Standard Factory'
  );

  // Sync selected color when vehicle or initialColor changes
  useEffect(() => {
    if (vehicle) {
      const cols = resolveVehicleColorVariants(vehicle);
      if (initialColor && cols.some((c) => c.name.toLowerCase() === initialColor.toLowerCase())) {
        const matched = cols.find((c) => c.name.toLowerCase() === initialColor.toLowerCase());
        setSelectedColor(matched?.name || initialColor);
      } else if (cols.length > 0) {
        setSelectedColor(cols[0].name);
      }
      setActiveColorPhotoIndex(0);
    }
  }, [vehicle, initialColor]);

  // Complete multi-view & multi-color photo gallery
  const galleryItems = useMemo(() => {
    return vehicle ? resolveCompleteVehicleGallery(vehicle) : [];
  }, [vehicle]);

  // Multiple photos for the currently selected color
  const currentColorPhotos = useMemo(() => {
    if (!vehicle) return [];
    const activeVariant = availableColors.find(
      (c) => c.name.toLowerCase() === selectedColor.toLowerCase()
    );
    if (activeVariant) {
      const imgs = Array.from(
        new Set([activeVariant.image, ...(activeVariant.images || [])].filter(Boolean))
      );
      if (imgs.length > 0) return imgs;
    }
    return [resolveVehicleImageForColor(vehicle, selectedColor)].filter(Boolean);
  }, [vehicle, availableColors, selectedColor]);

  // Dynamically resolve active image for chosen color + selected photo index
  const currentVehicleImage = useMemo(() => {
    if (!vehicle) return '';
    return currentColorPhotos[activeColorPhotoIndex] || resolveVehicleImageForColor(vehicle, selectedColor);
  }, [vehicle, currentColorPhotos, activeColorPhotoIndex, selectedColor]);

  // Strict background scroll-locking: stops Lenis momentum scroll and locks body & html
  useEffect(() => {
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
          if (isGalleryOpen) {
            setIsGalleryOpen(false);
          } else {
            onClose();
          }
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
  }, [isOpen, isGalleryOpen, onClose]);

  if (!isOpen || !vehicle) return null;

  const isBike = vehicle.type === 'bike';
  const engineCc = vehicle.specs?.engineCc || (isBike ? 350 : 1197);
  const mileage = vehicle.specs?.mileageKmpl || (isBike ? 36 : 21);
  const bootSpace = vehicle.specs?.bootSpaceLiters || (isBike ? 25 : 378);

  const handleInterestClick = () => {
    onSelectInterest(vehicle, selectedColor);
    onClose();
  };

  const whatsappUrl = getVehicleWhatsAppUrl(
    `${vehicle.name} (${selectedColor} color)`
  );

  return (
    <>
      {/* --- MAIN VEHICLE DETAILS DIALOG (SCROLL IS ISOLATED TO THIS DIALOG ONLY) --- */}
      <div
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/80 backdrop-blur-md overflow-hidden animate-in fade-in duration-200"
      >
        <div
          data-lenis-prevent
          className="relative w-full max-w-5xl bg-[#FFFDF7] dark:bg-slate-900 rounded-[2rem] border border-[#E8DFCF] dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
        >
          {/* Sticky Modal Top Bar with Brand & Gallery Button */}
          <div className="px-5 sm:px-6 py-4 border-b border-[#E8DFCF] dark:border-slate-800 flex items-center justify-between bg-[#F8F3E6]/90 dark:bg-slate-950/80 backdrop-blur-md flex-shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  isBike
                    ? 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
                    : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                }`}
              >
                {isBike ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 dark:text-white truncate">
                    {vehicle.name}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isBike
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                        : 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border border-blue-500/30'
                    }`}
                  >
                    {isBike ? tr('Two Wheeler (Bike / Scooter)', 'టూ వీలర్ (బైక్ / స్కూటర్)') : tr('Four Wheeler (Car / SUV)', 'ఫోర్ వీలర్ (కారు / SUV)')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {vehicle.brand} • {translateSubType(vehicle.subType, lang)} • {tr('Model Year', 'మోడల్ సంవత్సరం')} {vehicle.year}
                </p>
              </div>
            </div>

            {/* Gallery Button & Close Trigger */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Photo Gallery Trigger Button */}
              <button
                type="button"
                onClick={() => {
                  setGalleryActiveIndex(0);
                  setIsGalleryOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-all active:scale-95 btn-interactive"
                title="Open photo gallery"
              >
                <ImageIcon className="w-4 h-4" />
                <span className="hidden sm:inline">{tr('View Photo Gallery', 'ఫోటో గ్యాలరీ చూడండి')}</span>
                <span className="text-[11px] bg-white/20 px-1.5 py-0.5 rounded-full">
                  {galleryItems.length}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors focus-visible:outline-none"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Content Container (Isolated Scrollable Area) */}
          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7 space-y-6"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              
              {/* === LEFT COLUMN: COLOR SELECTION ON TOP + DYNAMIC VEHICLE IMAGE + DETAILED SPECS === */}
              <div className="lg:col-span-7 space-y-5">
                
                {/* 1. COLOR OPTIONS ON TOP OF VEHICLE IMAGE */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-[#E8DFCF] dark:border-slate-800 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                      <span>{tr('Choose Color Variant:', 'రంగును ఎంచుకోండి:')}</span>
                    </span>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-900/40">
                      {tr('Active:', 'ఎంచుకున్నది:')} {selectedColor}
                    </span>
                  </div>

                  {/* Clickable Color Swatches */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {availableColors.map((col, idx) => {
                      const isSelected = selectedColor === col.name;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedColor(col.name);
                            setActiveColorPhotoIndex(0);
                          }}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/30 ring-2 ring-blue-400/50 scale-105'
                              : 'bg-[#FAF6EC] dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-inner flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: col.hex }}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                          </span>
                          <span className="truncate max-w-[130px]">{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. DYNAMIC VEHICLE IMAGE DISPLAY (CHANGES ON COLOR SELECTION) */}
                <div className="relative aspect-[16/10] w-full rounded-3xl overflow-hidden bg-gradient-to-tr from-[#F4EEDF] to-[#FAF6EC] dark:from-slate-950 dark:to-slate-850 border border-[#E8DFCF] dark:border-slate-800 shadow-xl flex items-center justify-center p-4 group">
                  <img
                    key={currentVehicleImage}
                    src={currentVehicleImage}
                    alt={`${vehicle.name} in ${selectedColor}`}
                    className="w-full h-full object-contain filter drop-shadow-xl transition-all duration-300 animate-in fade-in"
                  />

                  {/* Top Left: SubType & Status Badges */}
                  <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-900/85 text-white backdrop-blur-md shadow-sm">
                      {translateSubType(vehicle.subType, lang)}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase ${
                        vehicle.status === 'Available'
                          ? 'bg-emerald-500 text-white'
                          : vehicle.status === 'Booked'
                          ? 'bg-red-600 text-white'
                          : 'bg-amber-500 text-slate-950'
                      }`}
                    >
                      {translateVehicleStatus(vehicle.status, lang)}
                    </span>
                  </div>

                  {/* Bottom Right: Quick Photo Gallery Pill */}
                  <button
                    type="button"
                    onClick={() => {
                      setGalleryActiveIndex(0);
                      setIsGalleryOpen(true);
                    }}
                    className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-slate-900/85 hover:bg-blue-600 text-white text-xs font-bold backdrop-blur-md border border-white/20 shadow-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{tr('All Photos', 'అన్ని ఫోటోలు')} ({galleryItems.length})</span>
                  </button>

                  {/* Bottom Left: Selected Color Indicator Pill */}
                  <div className="absolute bottom-4 left-4">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white backdrop-blur-md border border-[#E8DFCF] dark:border-slate-700 shadow-md flex items-center gap-1.5">
                      <span>{tr('Live Color:', 'రంగు:')}</span>
                      <strong className="text-blue-600 dark:text-blue-400">{selectedColor}</strong>
                    </span>
                  </div>
                </div>

                {/* Multiple Photos for Selected Color (if > 1) */}
                {currentColorPhotos.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {currentColorPhotos.map((imgUrl, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => setActiveColorPhotoIndex(pIdx)}
                        className={`relative w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                          activeColorPhotoIndex === pIdx
                            ? 'border-blue-600 scale-105 shadow-md'
                            : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${selectedColor} view ${pIdx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {vehicle.statusNote && (
                  <div className="px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-300 font-semibold">
                    Status Note: {vehicle.statusNote}
                  </div>
                )}

                {/* 3. MEANINGFUL TECHNICAL SPECIFICATION CARDS */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                      <Settings className="w-4 h-4 text-blue-600" />
                      <span>{tr('Technical Specifications', 'సాంకేతిక వివరాలు')}</span>
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {tr('OEM Verified', 'కంపెనీ ధృవీకరించినవి')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Gearbox / Transmission */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Gearbox', 'గేర్ బాక్స్')}</span>
                        <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                          <Settings className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {translateTransmission(vehicle.transmission, lang)}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{tr('Smooth shifting', 'స్మూత్ డ్రైవ్')}</span>
                      </div>
                    </div>

                    {/* Displacement / Engine CC */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Engine', 'ఇంజిన్')}</span>
                        <div className="w-6 h-6 rounded-lg bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                          <Gauge className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {engineCc} CC
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{tr('Power plant', 'శక్తివంతమైన ఇంజిన్')}</span>
                      </div>
                    </div>

                    {/* Fuel & Mileage */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Efficiency', 'మైలేజ్')}</span>
                        <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                          <Fuel className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block truncate">
                          {translateFuel(vehicle.fuel, lang)}
                        </span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">~{mileage} km/l</span>
                      </div>
                    </div>

                    {/* Seating */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Cabin', 'సీట్లు')}</span>
                        <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                          <Users className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {vehicle.seats} {vehicle.seats === 1 ? tr('Rider', 'రైడర్') : tr('Persons', 'వ్యక్తులు')}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{tr('Comfort seats', 'సౌకర్యవంతమైన సీట్లు')}</span>
                      </div>
                    </div>

                    {/* Luggage Space */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Boot Space', 'లగేజీ స్థలం')}</span>
                        <div className="w-6 h-6 rounded-lg bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                          <Briefcase className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {bootSpace} L
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {isBike ? tr('Pannier ready', 'బ్యాగ్ సౌకర్యం') : tr('Luggage trunk', 'లగేజీ డిక్కీ')}
                        </span>
                      </div>
                    </div>

                    {/* Climate / Comfort */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Comfort', 'సౌకర్యం')}</span>
                        <div className="w-6 h-6 rounded-lg bg-cyan-50 dark:bg-cyan-950/70 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                          <Wind className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {isBike ? tr('Free Helmet', 'ఉచిత హెల్మెట్') : tr('Chilled AC', 'చల్లని AC')}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{tr('Included', 'చేర్చబడింది')}</span>
                      </div>
                    </div>

                    {/* Safety */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Safety', 'భద్రత')}</span>
                        <div className="w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                          <Shield className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {isBike ? tr('Disc ABS', 'డిస్క్ ABS') : tr('Dual Airbags', 'డ్యూయల్ ఎయిర్‌బ్యాగ్స్')}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{tr('Verified security', 'ధృవీకరించబడిన భద్రత')}</span>
                      </div>
                    </div>

                    {/* Usage Allowance */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{tr('Daily Run', 'రోజువారీ కి.మీ')}</span>
                        <div className="w-6 h-6 rounded-lg bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {vehicle.kmLimit} {tr('KM / Day', 'కి.మీ / రోజు')}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">₹{vehicle.excessKmRate}/{tr('extra km', 'అదనపు కి.మీ')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* === RIGHT COLUMN: KEY TARIFFS & ACTIONS === */}
              <div className="lg:col-span-5 space-y-5">
                
                {/* Tariff Card */}
                <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-600/20 space-y-4">
                  <div className="flex items-baseline justify-between border-b border-white/20 pb-3">
                    <div>
                      <span className="text-xs uppercase font-bold text-blue-200 tracking-wider block">
                        {tr('Rental Tariff', 'అద్దె ధర')}
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="font-display font-black text-3xl sm:text-4xl text-white">
                          ₹{vehicle.pricePerDay.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-blue-100 font-medium">{tr('/ 24 Hours', '/ 24 గంటలు')}</span>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-full text-xs font-black bg-white/20 backdrop-blur-md text-white border border-white/30">
                      {tr('Standard', 'ప్రామాణికం')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15">
                      <span className="text-[10px] text-blue-200 uppercase font-bold block">{tr('7-Day Weekly Rate', '7-రోజుల వారపు ధర')}</span>
                      <span className="font-black text-sm text-white">₹{vehicle.pricePerWeek.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15">
                      <span className="text-[10px] text-blue-200 uppercase font-bold block">{tr('Security Deposit', 'సెక్యూరిటీ డిపాజిట్')}</span>
                      <span className="font-black text-sm text-white">₹{vehicle.deposit.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-blue-100 flex items-center gap-1.5 pt-1">
                    <Info className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{tr('Fuel not included. Deposit refunded on return.', 'ఇంధనం అదనం. వాహనం తిరిగి ఇచ్చిన వెంటనే డిపాజిట్ వాపసు చేయబడుతుంది.')}</span>
                  </div>
                </div>

                {/* Selected Color Confirmation Box */}
                <div className="p-4 rounded-2xl bg-[#FAF6EC] dark:bg-slate-950 border border-[#E8DFCF] dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      {tr('Selected Variant Color:', 'ఎంచుకున్న రంగు:')}
                    </span>
                    <span className="font-black text-sm text-slate-900 dark:text-white">
                      {selectedColor}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{tr('Applied to vehicle', 'వాహనానికి ఎంచుకోబడింది')}</span>
                  </div>
                </div>

                {/* Features & Inclusions List */}
                <div className="p-5 rounded-3xl bg-white dark:bg-slate-950 border border-[#E8DFCF] dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {tr('Included With Your Rental', 'మీ అద్దెతో పాటు లభించేవి')}
                  </h4>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{tr('Original RC & Comprehensive Insurance', 'ఒరిజినల్ RC & పూర్తి ఇన్సూరెన్స్')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{tr('Sanitized & Cleaned Before Delivery', 'డెలివరీకి ముందు పూర్తిగా శుభ్రం & శానిటైజ్ చేయబడుతుంది')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{tr('24/7 Roadside Assistance in Kakinada', 'కాకినాడలో 24/7 రోడ్‌సైడ్ సహాయం')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span>{tr('Zero Advance Payment to Express Interest', 'ఆసక్తి తెలపడానికి ముందస్తు చెల్లింపు లేదు')}</span>
                    </div>
                    {vehicle.features && vehicle.features.slice(0, 3).map((feat, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={handleInterestClick}
                    disabled={vehicle.status === 'Maintenance'}
                    className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm sm:text-base tracking-wide shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {vehicle.status === 'Maintenance'
                        ? tr('Currently in Temporary Servicing', 'ప్రస్తుతం తాత్కాలిక సర్వీసింగ్‌లో ఉంది')
                        : vehicle.status === 'Booked'
                        ? tr('Currently Booked — Express Interest for Next Slot', 'ప్రస్తుతం బుక్ అయింది — తదుపరి స్లాట్ కోసం ఆసక్తి తెలపండి')
                        : tr("I'm Interested in This Vehicle", 'ఈ వాహనంపై నాకు ఆసక్తి ఉంది')}
                    </span>
                    {vehicle.status !== 'Maintenance' && <ChevronRight className="w-4 h-4" />}
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-center shadow-md shadow-emerald-600/20"
                    >
                      <span>💬 {tr('WhatsApp Enquiry', 'వాట్సాప్ విచారణ')}</span>
                    </a>

                    <a
                      href="tel:+918885757966"
                      className="py-3 px-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors text-center border border-slate-200 dark:border-slate-700"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
                      <span>{tr('Call Support', 'కాల్ చేయండి')}</span>
                    </a>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- PHOTO GALLERY LIGHTBOX (WHEN USER CLICKS VIEW PHOTO GALLERY) --- */}
      {isGalleryOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-xl animate-in fade-in duration-200"
        >
          <div className="relative w-full max-w-5xl h-[88vh] flex flex-col justify-between">
            {/* Gallery Lightbox Top Bar */}
            <div className="flex items-center justify-between text-white pb-3 border-b border-white/10 flex-shrink-0">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-base sm:text-lg">
                  {vehicle.name} — {tr('Photo Showcase & Colors', 'ఫోటో షోకేస్ & రంగులు')}
                </h3>
                <span className="text-xs text-slate-400">
                  ({galleryActiveIndex + 1} {tr('of', '/')} {galleryItems.length})
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsGalleryOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close photo gallery"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Active Photo with Prev/Next Controls */}
            <div className="relative flex-1 my-3 rounded-3xl overflow-hidden bg-black/50 border border-white/10 flex items-center justify-center">
              {galleryItems[galleryActiveIndex] && (
                <img
                  src={galleryItems[galleryActiveIndex].url}
                  alt={galleryItems[galleryActiveIndex].label}
                  className="max-h-full max-w-full object-contain filter drop-shadow-2xl transition-all duration-300"
                />
              )}

              {/* Angle / Color Label Tag */}
              {galleryItems[galleryActiveIndex] && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold shadow-xl text-center pointer-events-none max-w-[90%] truncate">
                  {galleryItems[galleryActiveIndex].label}
                </div>
              )}

              {/* Prev Button */}
              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setGalleryActiveIndex((prev) =>
                      prev === 0 ? galleryItems.length - 1 : prev - 1
                    )
                  }
                  className="absolute left-4 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-xl transition-transform active:scale-90"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              {/* Next Button */}
              {galleryItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setGalleryActiveIndex((prev) =>
                      prev === galleryItems.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="absolute right-4 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-xl transition-transform active:scale-90"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Bottom Thumbnails Strip */}
            <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto py-2 px-1 flex-shrink-0">
              {galleryItems.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setGalleryActiveIndex(idx)}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all group ${
                    galleryActiveIndex === idx
                      ? 'border-blue-500 scale-105 shadow-lg'
                      : 'border-white/20 opacity-50 hover:opacity-100'
                  }`}
                  title={item.label}
                >
                  <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 bg-black/80 text-[8px] text-white truncate px-1 text-center font-medium">
                    {item.label.split('—')[1]?.trim() || item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
