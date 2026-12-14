import React, { useState, useEffect, useRef } from 'react';
import {
  Car,
  Bike,
  Plus,
  Edit2,
  Trash2,
  X,
  Search,
  Settings,
  Flame,
  KeyRound,
  Palette,
  ImagePlus,
  Upload,
  Star,
  AlertCircle,
  CheckCircle2,
  Wrench
} from 'lucide-react';
import {
  Vehicle,
  VehicleStatus,
  VehicleColorVariant,
  User,
  InterestSubmission
} from '@/types';
import { api } from '@/lib/api';
import { resolvePrimaryVehicleImage, resolveVehicleColorVariants } from '@/lib/vehicleMedia';

interface AdminFleetManagerProps {
  vehicles: Vehicle[];
  leads: InterestSubmission[];
  currentUser: User;
  initialStatusFilter?: string;
  onRefreshVehicles: () => void;
  onOpen360: (v: Vehicle) => void;
  onViewVehicleInterests: (vehicleName: string) => void;
}

const PRESET_COLOR_SWATCHES = [
  { name: 'Pearl White', hex: '#F8FAFC' },
  { name: 'Crimson Red', hex: '#DC2626' },
  { name: 'Midnight Black', hex: '#0F172A' },
  { name: 'Royal Blue', hex: '#1D4ED8' },
  { name: 'Splendid Silver', hex: '#CBD5E1' },
  { name: 'Granite Grey', hex: '#4B5563' },
  { name: 'Forest Green', hex: '#14532D' },
  { name: 'Sunset Orange', hex: '#EA580C' },
];

export const AdminFleetManager: React.FC<AdminFleetManagerProps> = ({
  vehicles,
  leads,
  currentUser,
  initialStatusFilter = 'all',
  onRefreshVehicles,
  onViewVehicleInterests,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>(initialStatusFilter);
  const [editingVehicle, setEditingVehicle] = useState<Partial<Vehicle> | null>(null);
  const [colorVariants, setColorVariants] = useState<VehicleColorVariant[]>([]);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [newGalleryUrlInput, setNewGalleryUrlInput] = useState('');
  const [newColorUrlInputs, setNewColorUrlInputs] = useState<Record<number, string>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalNotice, setModalNotice] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);

  const colorsSectionRef = useRef<HTMLDivElement>(null);

  // Strict scroll locking: stops Lenis momentum scroll and locks body & html
  useEffect(() => {
    if (isModalOpen) {
      const origBodyOverflow = document.body.style.overflow;
      const origHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      const lenis = (window as any).__lenis;
      if (lenis && typeof lenis.stop === 'function') {
        lenis.stop();
      }

      return () => {
        document.body.style.overflow = origBodyOverflow;
        document.documentElement.style.overflow = origHtmlOverflow;
        if (lenis && typeof lenis.start === 'function') {
          lenis.start();
        }
      };
    }
  }, [isModalOpen]);

  useEffect(() => {
    if (initialStatusFilter) {
      setFilterStatus(initialStatusFilter);
    }
  }, [initialStatusFilter]);

  const bookedCount = vehicles.filter((v) => v.status === 'Booked').length;
  const availableCount = vehicles.filter((v) => v.status === 'Available').length;
  const maintenanceCount = vehicles.filter((v) => v.status === 'Maintenance').length;

  const filtered = vehicles.filter((v) => {
    if (filterType !== 'all' && v.type !== filterType) return false;
    if (filterStatus !== 'all' && v.status !== filterStatus) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getVehicleInterestCount = (vehicle: Vehicle) => {
    return leads.filter(
      (l) =>
        l.vehicleId === vehicle.id ||
        (l.vehicleName && l.vehicleName.toLowerCase() === vehicle.name.toLowerCase())
    ).length;
  };

  const handleOpenAdd = () => {
    const starterImg = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80';
    setModalError(null);
    setModalNotice(null);
    setNewGalleryUrlInput('');
    setNewColorUrlInputs({});
    setEditingVehicle({
      type: 'car',
      subType: 'Hatchback',
      brand: '',
      model: '',
      name: '',
      year: new Date().getFullYear(),
      transmission: 'Manual',
      fuel: 'Petrol',
      seats: 5,
      pricePerDay: 1800,
      pricePerWeek: 11000,
      deposit: 3000,
      kmLimit: 250,
      excessKmRate: 8,
      status: 'Available',
      statusNote: '',
      primaryImage: starterImg,
      gallery: [starterImg],
      features: ['Dual Airbags', 'Touchscreen Infotainment', 'Chilled AC', 'Bluetooth Audio'],
      specs: { engineCc: 1197, mileageKmpl: 22, bootSpaceLiters: 268 },
      has360View: false,
    });
    setColorVariants([
      {
        name: 'Pearl White',
        hex: '#F8FAFC',
        image: starterImg,
        images: [starterImg],
      },
    ]);
    setGalleryUrls([starterImg]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle, openAddNewColor = false) => {
    setModalError(null);
    setModalNotice(null);
    setNewGalleryUrlInput('');
    setNewColorUrlInputs({});

    const resolvedColors = resolveVehicleColorVariants(v).map((c) => ({
      name: c.name,
      hex: c.hex,
      image: c.image || v.primaryImage,
      images: Array.from(new Set([c.image, ...(c.images || [])].filter(Boolean) as string[])),
    }));

    if (openAddNewColor) {
      resolvedColors.push({
        name: '',
        hex: '#2563EB',
        image: '',
        images: [],
      });
    }

    const existingGallery = Array.from(
      new Set([v.primaryImage, ...(v.gallery || [])].filter(Boolean) as string[])
    );

    setEditingVehicle({ ...v });
    setColorVariants(resolvedColors);
    setGalleryUrls(existingGallery);
    setIsModalOpen(true);

    if (openAddNewColor) {
      setTimeout(() => {
        colorsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 180);
    }
  };

  const handleAddColorVariant = () => {
    setColorVariants((prev) => [
      ...prev,
      {
        name: '',
        hex: '#DC2626',
        image: '',
        images: [],
      },
    ]);
    setTimeout(() => {
      colorsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 100);
  };

  const handleUpdateColorField = (
    index: number,
    patch: Partial<VehicleColorVariant>
  ) => {
    setColorVariants((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, ...patch } : c))
    );
  };

  const handleRemoveColorVariant = (index: number) => {
    setColorVariants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUploadColorPhotos = async (index: number, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    setModalError(null);
    setModalNotice(null);
    try {
      const files = Array.from(fileList);
      const uploadedUrls = await api.uploadVehicleImages(files);
      if (uploadedUrls.length > 0) {
        setColorVariants((prev) =>
          prev.map((c, idx) => {
            if (idx !== index) return c;
            const mergedImgs = Array.from(
              new Set([...(c.images || []), ...(c.image ? [c.image] : []), ...uploadedUrls].filter(Boolean))
            );
            return {
              ...c,
              image: c.image || uploadedUrls[0],
              images: mergedImgs,
            };
          })
        );
        setGalleryUrls((prev) => Array.from(new Set([...prev, ...uploadedUrls])));
        if (!editingVehicle?.primaryImage) {
          setEditingVehicle((prev) => (prev ? { ...prev, primaryImage: uploadedUrls[0] } : prev));
        }
        setModalNotice(
          `${uploadedUrls.length} photo${uploadedUrls.length > 1 ? 's' : ''} uploaded to public/uploads/vehicles/ and linked to this color.`
        );
      }
    } catch (err: any) {
      setModalError(err?.message || 'Failed to upload color photos.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddColorPhotoUrl = (index: number) => {
    const raw = (newColorUrlInputs[index] || '').trim();
    if (!raw) return;
    const urls = raw
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length === 0) return;

    setColorVariants((prev) =>
      prev.map((c, idx) => {
        if (idx !== index) return c;
        const mergedImgs = Array.from(
          new Set([...(c.images || []), ...(c.image ? [c.image] : []), ...urls].filter(Boolean))
        );
        return {
          ...c,
          image: c.image || urls[0],
          images: mergedImgs,
        };
      })
    );
    setGalleryUrls((prev) => Array.from(new Set([...prev, ...urls])));
    setNewColorUrlInputs((prev) => ({ ...prev, [index]: '' }));
  };

  const handleRemoveColorPhoto = (colorIdx: number, photoUrl: string) => {
    setColorVariants((prev) =>
      prev.map((c, idx) => {
        if (idx !== colorIdx) return c;
        const remaining = (c.images || []).filter((u) => u !== photoUrl);
        return {
          ...c,
          image: c.image === photoUrl ? remaining[0] || '' : c.image,
          images: remaining,
        };
      })
    );
  };

  const handleUploadGalleryPhotos = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    setModalError(null);
    setModalNotice(null);
    try {
      const files = Array.from(fileList);
      const uploadedUrls = await api.uploadVehicleImages(files);
      if (uploadedUrls.length > 0) {
        setGalleryUrls((prev) => Array.from(new Set([...prev, ...uploadedUrls])));
        if (!editingVehicle?.primaryImage) {
          setEditingVehicle((prev) => (prev ? { ...prev, primaryImage: uploadedUrls[0] } : prev));
        }
        setModalNotice(
          `${uploadedUrls.length} gallery photo${uploadedUrls.length > 1 ? 's' : ''} saved to public/uploads/vehicles/.`
        );
      }
    } catch (err: any) {
      setModalError(err?.message || 'Failed to upload gallery photos.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddGalleryUrls = () => {
    const raw = newGalleryUrlInput.trim();
    if (!raw) return;
    const urls = raw
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length === 0) return;
    setGalleryUrls((prev) => Array.from(new Set([...prev, ...urls])));
    if (!editingVehicle?.primaryImage && urls[0]) {
      setEditingVehicle((prev) => (prev ? { ...prev, primaryImage: urls[0] } : prev));
    }
    setNewGalleryUrlInput('');
  };

  const handleRemoveGalleryPhoto = (urlToRemove: string) => {
    const next = galleryUrls.filter((u) => u !== urlToRemove);
    setGalleryUrls(next);
    if (editingVehicle?.primaryImage === urlToRemove) {
      setEditingVehicle((prev) => (prev ? { ...prev, primaryImage: next[0] || '' } : prev));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVehicle || !editingVehicle.name?.trim()) {
      setModalError('Please enter the Vehicle Full Name.');
      return;
    }

    setModalError(null);

    // Clean and validate color variants
    const cleanedColors: VehicleColorVariant[] = colorVariants
      .filter((c) => c.name.trim())
      .map((c) => {
        const imgs = Array.from(new Set([c.image, ...(c.images || [])].filter(Boolean) as string[]));
        const primaryForColor = imgs[0] || editingVehicle.primaryImage || galleryUrls[0] || '';
        return {
          name: c.name.trim(),
          hex: c.hex || '#3B82F6',
          image: primaryForColor,
          images: imgs.length > 0 ? imgs : primaryForColor ? [primaryForColor] : [],
        };
      });

    // Combine all gallery photos + color photos so every added photo is visible in gallery
    const allColorImages = cleanedColors.flatMap((c) => [c.image, ...(c.images || [])].filter(Boolean) as string[]);
    const primaryImg =
      editingVehicle.primaryImage?.trim() ||
      cleanedColors[0]?.image ||
      galleryUrls[0] ||
      '';

    const mergedGallery = Array.from(
      new Set([primaryImg, ...allColorImages, ...galleryUrls].filter(Boolean))
    );

    if (!primaryImg) {
      setModalError('Please upload or provide at least one vehicle photo.');
      return;
    }

    const payload: Partial<Vehicle> = {
      ...editingVehicle,
      name: editingVehicle.name.trim(),
      brand: (editingVehicle.brand || '').trim() || editingVehicle.name.trim().split(' ')[0],
      model: (editingVehicle.model || '').trim() || editingVehicle.name.trim(),
      pricePerWeek:
        editingVehicle.pricePerWeek ||
        Math.round((editingVehicle.pricePerDay || 1000) * 6),
      primaryImage: primaryImg,
      gallery: mergedGallery,
      colors: cleanedColors,
    };

    setIsSaving(true);
    try {
      await api.saveVehicle(payload);
      setIsModalOpen(false);
      setEditingVehicle(null);
      onRefreshVehicles();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to save vehicle changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name} from the active fleet?`)) {
      setTableError(null);
      try {
        await api.deleteVehicle(id);
        onRefreshVehicles();
      } catch (err: any) {
        setTableError(err?.message || 'Failed to delete vehicle.');
      }
    }
  };

  const handleQuickStatusChange = async (vehicle: Vehicle, status: VehicleStatus) => {
    setTableError(null);
    try {
      await api.saveVehicle({ ...vehicle, status });
      onRefreshVehicles();
    } catch (err: any) {
      setTableError(err?.message || 'Failed to update vehicle status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Filter Pills: All, Booked, Available, Temporary Servicing */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
            filterStatus === 'all'
              ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
              : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400'
          }`}
        >
          All Fleet ({vehicles.length})
        </button>

        <button
          onClick={() => setFilterStatus('Booked')}
          className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            filterStatus === 'Booked'
              ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
              : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-900 hover:bg-red-600 hover:text-white'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Booked ({bookedCount})</span>
        </button>

        <button
          onClick={() => setFilterStatus('Available')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
            filterStatus === 'Available'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-400'
          }`}
        >
          Available ({availableCount})
        </button>

        <button
          onClick={() => setFilterStatus('Maintenance')}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
            filterStatus === 'Maintenance'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 hover:border-amber-400'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Temporary Servicing ({maintenanceCount})</span>
        </button>
      </div>

      {tableError && (
        <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{tableError}</span>
          </div>
          <button onClick={() => setTableError(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search, Filter Type & Add New Vehicle Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-neutral-900 rounded-2xl p-4 sm:p-5 border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search fleet by name or brand..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="py-2 px-3 text-xs rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
            aria-label="Filter vehicle type"
          >
            <option value="all">Type: All</option>
            <option value="car">Cars Only</option>
            <option value="bike">Bikes Only</option>
          </select>

          {currentUser.role === 'admin' && (
            <button
              onClick={handleOpenAdd}
              className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs flex items-center gap-1.5 transition-all shadow-md shadow-red-600/30 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>New Vehicle</span>
            </button>
          )}
        </div>
      </div>

      {/* Fleet Table */}
      <div className="bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-700 dark:text-neutral-300 font-extrabold uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Vehicle & Colors</th>
                <th className="py-3.5 px-4">Type & Specs</th>
                <th className="py-3.5 px-4">Tariff / Day</th>
                <th className="py-3.5 px-4">Live Status</th>
                <th className="py-3.5 px-4">Interests</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {filtered.map((v) => {
                const interestCount = getVehicleInterestCount(v);
                const vColors = resolveVehicleColorVariants(v);
                const photoCount = new Set([
                  v.primaryImage,
                  ...(v.gallery || []),
                  ...vColors.flatMap((c) => [c.image, ...(c.images || [])]),
                ].filter(Boolean)).size;

                return (
                  <tr key={v.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-850 transition-colors">
                    {/* Vehicle Name, Image & Color Swatches */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-11 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex-shrink-0 flex items-center justify-center p-0.5">
                          <img src={resolvePrimaryVehicleImage(v)} alt={v.name} className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-1">
                          <span className="font-bold text-black dark:text-white block">
                            {v.name}
                          </span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] text-neutral-400">
                              {v.brand} • {v.year} • {photoCount} photos
                            </span>
                            <div className="flex items-center gap-1">
                              {vColors.map((col, idx) => (
                                <span
                                  key={idx}
                                  title={col.name}
                                  className="w-3 h-3 rounded-full border border-neutral-300 dark:border-neutral-600 inline-block"
                                  style={{ backgroundColor: col.hex }}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Type & Specs */}
                    <td className="py-3 px-4">
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200 block">
                        {v.subType} ({v.type.toUpperCase()})
                      </span>
                      <span className="text-[10px] text-neutral-400">
                        {v.transmission} • {v.fuel} • {v.seats} Seats
                      </span>
                    </td>

                    {/* Tariff */}
                    <td className="py-3 px-4">
                      <span className="font-black text-black dark:text-white font-display">
                        ₹{v.pricePerDay}
                      </span>
                      <span className="text-[10px] text-neutral-400 block">
                        Deposit: ₹{v.deposit}
                      </span>
                    </td>

                    {/* Status Toggle Dropdown (Available / Booked / Temporary Servicing) */}
                    <td className="py-3 px-4">
                      <select
                        value={v.status}
                        onChange={(e) => handleQuickStatusChange(v, e.target.value as VehicleStatus)}
                        disabled={currentUser.role !== 'admin'}
                        className={`py-1.5 px-3 rounded-xl text-xs font-black border transition-colors focus:outline-none cursor-pointer ${
                          v.status === 'Available'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : v.status === 'Booked'
                            ? 'bg-red-600 text-white border-red-700 shadow-sm'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                        }`}
                        aria-label="Change vehicle status"
                      >
                        <option value="Available">Available</option>
                        <option value="Booked">Booked (On Rent)</option>
                        <option value="Maintenance">Temporary Servicing</option>
                      </select>
                      {v.statusNote && (
                        <span className="block text-[10px] text-neutral-500 mt-1 truncate max-w-[160px]" title={v.statusNote}>
                          {v.statusNote}
                        </span>
                      )}
                    </td>

                    {/* Customer Inquiries Counter */}
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onViewVehicleInterests(v.name)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 hover:border-amber-400 transition-colors"
                      >
                        <Flame className="w-3.5 h-3.5 text-amber-500" />
                        <span>{interestCount} {interestCount === 1 ? 'Inquiry' : 'Inquiries'}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {currentUser.role === 'admin' && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(v, true)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                              title="Add new color & photos to this vehicle"
                            >
                              <Palette className="w-3.5 h-3.5" />
                              <span>+ Color</span>
                            </button>

                            <button
                              onClick={() => handleOpenEdit(v, false)}
                              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200"
                              title="Edit Vehicle"
                              aria-label="Edit vehicle"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDelete(v.id, v.name)}
                              className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 hover:bg-rose-100"
                              title="Delete Vehicle"
                              aria-label="Delete vehicle"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Vehicle Modal */}
      {isModalOpen && editingVehicle && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-hidden animate-in fade-in duration-200"
        >
          <div
            data-lenis-prevent
            className="bg-white dark:bg-neutral-900 rounded-[2rem] max-w-3xl w-full border border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden overscroll-contain"
          >
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-neutral-200 dark:border-neutral-800 flex-shrink-0 bg-neutral-50/70 dark:bg-neutral-950/70 backdrop-blur-md">
              <div>
                <h3 className="font-display font-black text-xl text-black dark:text-white">
                  {editingVehicle.id ? `Edit Vehicle: ${editingVehicle.name}` : 'Add New Fleet Vehicle'}
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Manage details, colors, multiple photos, and booking/servicing status
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-black dark:hover:text-white rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="fleet-edit-form"
              data-lenis-prevent
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5 text-xs"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {modalError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-center gap-2 font-semibold">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {modalNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{modalNotice}</span>
                </div>
              )}

              {/* Category / Type Selection */}
              <div>
                <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Vehicle Category (Two Wheeler vs Four Wheeler) *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVehicle({
                        ...editingVehicle,
                        type: 'car',
                        subType: editingVehicle.type === 'bike' ? 'Hatchback' : editingVehicle.subType,
                        seats: editingVehicle.seats && editingVehicle.seats > 2 ? editingVehicle.seats : 5,
                      });
                    }}
                    className={`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      editingVehicle.type === 'car'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-blue-400'
                    }`}
                  >
                    <Car className="w-4 h-4" />
                    <span>Four Wheeler (Car / SUV)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingVehicle({
                        ...editingVehicle,
                        type: 'bike',
                        subType: editingVehicle.type === 'car' ? 'Cruiser Bike' : editingVehicle.subType,
                        seats: 2,
                      });
                    }}
                    className={`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      editingVehicle.type === 'bike'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700 hover:border-blue-400'
                    }`}
                  >
                    <Bike className="w-4 h-4" />
                    <span>Two Wheeler (Bike / Scooter)</span>
                  </button>
                </div>
              </div>

              {/* Identity Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Vehicle Full Name *
                  </label>
                  <input
                    type="text"
                    value={editingVehicle.name || ''}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, name: e.target.value })}
                    placeholder="e.g. Maruti Suzuki Swift VXi"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Brand / Manufacturer *
                  </label>
                  <input
                    type="text"
                    value={editingVehicle.brand || ''}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, brand: e.target.value })}
                    placeholder="e.g. Maruti, Royal Enfield, Hyundai"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Sub-Category / Body Type *
                  </label>
                  <select
                    value={editingVehicle.subType || (editingVehicle.type === 'bike' ? 'Cruiser Bike' : 'Hatchback')}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, subType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none cursor-pointer"
                  >
                    {editingVehicle.type === 'bike' ? (
                      <>
                        <option value="Cruiser Bike">Cruiser Bike (Classic / Bullet)</option>
                        <option value="Adventure Bike">Adventure Tourer (Himalayan / Xpulse)</option>
                        <option value="Street / Roadster">Street Roadster (Duke / Hunter)</option>
                        <option value="Scooter">Scooter / Moped (Activa / Jupiter)</option>
                      </>
                    ) : (
                      <>
                        <option value="Hatchback">Hatchback (Swift / Baleno)</option>
                        <option value="Sedan">Sedan (Verna / Dzire / City)</option>
                        <option value="Compact SUV">Compact SUV (Brezza / Creta / Nexon)</option>
                        <option value="4x4 Adventure SUV">4x4 Adventure SUV (Thar / Jimny)</option>
                        <option value="7-Seater MPV">7-Seater MPV (Innova Crysta / Ertiga)</option>
                        <option value="Luxury Car">Luxury Car (BMW / Audi / Fortuner)</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Technical Specifications Section */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-neutral-850 border border-slate-200 dark:border-neutral-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  <Settings className="w-4 h-4" />
                  <span>Technical Specifications</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Transmission
                    </label>
                    <select
                      value={editingVehicle.transmission || 'Manual'}
                      onChange={(e) => setEditingVehicle({ ...editingVehicle, transmission: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    >
                      <option value="Manual">Manual</option>
                      <option value="Automatic">Automatic</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Fuel Type
                    </label>
                    <select
                      value={editingVehicle.fuel || 'Petrol'}
                      onChange={(e) => setEditingVehicle({ ...editingVehicle, fuel: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Electric">Electric</option>
                      <option value="CNG">CNG</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Seats Capacity
                    </label>
                    <input
                      type="number"
                      value={editingVehicle.seats || (editingVehicle.type === 'bike' ? 2 : 5)}
                      onChange={(e) => setEditingVehicle({ ...editingVehicle, seats: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                      min={1}
                      max={12}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Model Year
                    </label>
                    <input
                      type="number"
                      value={editingVehicle.year || 2024}
                      onChange={(e) => setEditingVehicle({ ...editingVehicle, year: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Engine Displacement (CC)
                    </label>
                    <input
                      type="number"
                      value={editingVehicle.specs?.engineCc || 0}
                      onChange={(e) =>
                        setEditingVehicle({
                          ...editingVehicle,
                          specs: { ...(editingVehicle.specs || {}), engineCc: Number(e.target.value) },
                        })
                      }
                      placeholder="e.g. 1197 or 350"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Mileage (km/l or km/chg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={editingVehicle.specs?.mileageKmpl || 0}
                      onChange={(e) =>
                        setEditingVehicle({
                          ...editingVehicle,
                          specs: { ...(editingVehicle.specs || {}), mileageKmpl: Number(e.target.value) },
                        })
                      }
                      placeholder="e.g. 22 or 38"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Boot Space (Liters)
                    </label>
                    <input
                      type="number"
                      value={editingVehicle.specs?.bootSpaceLiters || (editingVehicle.type === 'car' ? 300 : 20)}
                      onChange={(e) =>
                        setEditingVehicle({
                          ...editingVehicle,
                          specs: { ...(editingVehicle.specs || {}), bootSpaceLiters: Number(e.target.value) },
                        })
                      }
                      placeholder="e.g. 268"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Tariffs, Deposit & Availability / Temporary Servicing Status */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Tariff / Day (₹) *
                  </label>
                  <input
                    type="number"
                    value={editingVehicle.pricePerDay || 0}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, pricePerDay: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Deposit (₹) *
                  </label>
                  <input
                    type="number"
                    value={editingVehicle.deposit || 0}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, deposit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Daily KM Limit
                  </label>
                  <input
                    type="number"
                    value={editingVehicle.kmLimit || 250}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, kmLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Vehicle Availability *
                  </label>
                  <select
                    value={editingVehicle.status || 'Available'}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, status: e.target.value as VehicleStatus })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white font-bold focus:outline-none"
                  >
                    <option value="Available">Available</option>
                    <option value="Booked">Booked (On Rent)</option>
                    <option value="Maintenance">Temporary Servicing</option>
                  </select>
                </div>
              </div>

              {/* Optional Booking / Temporary Servicing Note */}
              <div>
                <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  Status / Servicing Note (Optional)
                </label>
                <input
                  type="text"
                  value={editingVehicle.statusNote || ''}
                  onChange={(e) => setEditingVehicle({ ...editingVehicle, statusNote: e.target.value })}
                  placeholder="e.g. Returning Friday 6 PM, or Temporary brake & oil servicing until tomorrow"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                />
              </div>

              {/* === COLOR VARIANTS & PER-COLOR PHOTOS SECTION === */}
              <div
                ref={colorsSectionRef}
                className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/50 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                      <Palette className="w-4 h-4" />
                      <span>Color Variants & Color-Specific Photos ({colorVariants.length})</span>
                    </div>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">
                      Each color shows as a clickable swatch on the vehicle page and displays its matching photo.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddColorVariant}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Color</span>
                  </button>
                </div>

                {colorVariants.length === 0 ? (
                  <p className="text-center py-4 text-neutral-500">
                    No colors added yet. Click <strong>"+ Add New Color"</strong> to add a color and its photos.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {colorVariants.map((color, idx) => {
                      const colorPhotos = Array.from(
                        new Set([color.image, ...(color.images || [])].filter(Boolean) as string[])
                      );
                      return (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3 shadow-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                              <input
                                type="color"
                                value={color.hex || '#DC2626'}
                                onChange={(e) => handleUpdateColorField(idx, { hex: e.target.value })}
                                className="w-8 h-8 rounded-lg border border-neutral-300 dark:border-neutral-700 cursor-pointer p-0.5 bg-transparent flex-shrink-0"
                                title="Pick color swatch"
                              />
                              <input
                                type="text"
                                value={color.name}
                                onChange={(e) => handleUpdateColorField(idx, { name: e.target.value })}
                                placeholder="Color Name (e.g. Crimson Red, Stealth Black)"
                                className="flex-1 px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>

                            {/* Quick Preset Swatches */}
                            <div className="flex items-center gap-1">
                              {PRESET_COLOR_SWATCHES.map((preset) => (
                                <button
                                  key={preset.name}
                                  type="button"
                                  onClick={() =>
                                    handleUpdateColorField(idx, {
                                      hex: preset.hex,
                                      name: color.name || preset.name,
                                    })
                                  }
                                  className="w-4 h-4 rounded-full border border-neutral-300 dark:border-neutral-600 hover:scale-125 transition-transform"
                                  style={{ backgroundColor: preset.hex }}
                                  title={`Use ${preset.name}`}
                                />
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveColorVariant(idx)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                              title="Remove this color"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Upload Multiple Photos OR Paste URL for this Color */}
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <label className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors flex-shrink-0">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{isUploading ? 'Uploading...' : 'Upload Color Photo(s)'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                disabled={isUploading}
                                onChange={(e) => {
                                  handleUploadColorPhotos(idx, e.target.files);
                                  e.target.value = '';
                                }}
                                className="hidden"
                              />
                            </label>

                            <div className="flex-1 flex items-center gap-1.5">
                              <input
                                type="text"
                                value={newColorUrlInputs[idx] || ''}
                                onChange={(e) =>
                                  setNewColorUrlInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                                }
                                placeholder="Or paste image URL(s) for this color..."
                                className="flex-1 px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddColorPhotoUrl(idx)}
                                className="px-3 py-1.5 rounded-xl bg-neutral-900 dark:bg-neutral-700 text-white font-bold text-[11px] hover:opacity-90"
                              >
                                Add URL
                              </button>
                            </div>
                          </div>

                          {/* Color Photo Thumbnails */}
                          {colorPhotos.length > 0 && (
                            <div className="flex items-center gap-2 flex-wrap pt-1">
                              {colorPhotos.map((photoUrl, pIdx) => (
                                <div
                                  key={pIdx}
                                  className="relative group w-20 h-14 rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800"
                                >
                                  <img
                                    src={photoUrl}
                                    alt={`${color.name || 'Color'} preview`}
                                    className="w-full h-full object-cover"
                                  />
                                  {color.image === photoUrl && (
                                    <span className="absolute bottom-0 inset-x-0 bg-blue-600/90 text-[8px] text-white font-bold text-center py-0.5">
                                      Cover
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateColorField(idx, { image: photoUrl })}
                                    className="absolute top-1 left-1 p-0.5 rounded bg-black/70 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Set as color main photo"
                                  >
                                    <Star className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveColorPhoto(idx, photoUrl)}
                                    className="absolute top-1 right-1 p-0.5 rounded bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Remove photo"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* === MULTIPLE PHOTOS & GALLERY MANAGER === */}
              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-850 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-neutral-800 dark:text-neutral-200">
                      <ImagePlus className="w-4 h-4 text-red-600" />
                      <span>Vehicle Gallery Photos ({galleryUrls.length} Photos)</span>
                    </div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      Uploaded photos are stored in <code className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1 rounded">public/uploads/vehicles/</code> & linked in <code className="font-mono text-[10px] bg-neutral-200 dark:bg-neutral-800 px-1 rounded">server/data/store.json</code>.
                    </p>
                  </div>

                  <label className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading...' : 'Upload Multiple Photos'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={isUploading}
                      onChange={(e) => {
                        handleUploadGalleryPhotos(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Primary Image URL */}
                <div>
                  <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                    Primary Display Photo URL *
                  </label>
                  <input
                    type="text"
                    value={editingVehicle.primaryImage || ''}
                    onChange={(e) => setEditingVehicle({ ...editingVehicle, primaryImage: e.target.value })}
                    placeholder="/uploads/vehicles/... or https://..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                    required
                  />
                </div>

                {/* Add Multiple Gallery URLs */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newGalleryUrlInput}
                    onChange={(e) => setNewGalleryUrlInput(e.target.value)}
                    placeholder="Add one or comma-separated photo URLs to gallery..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrls}
                    className="px-3.5 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-700 text-white font-bold text-xs hover:opacity-90"
                  >
                    + Add URL(s)
                  </button>
                </div>

                {/* Gallery Thumbnails Preview */}
                {galleryUrls.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
                    {galleryUrls.map((url, idx) => {
                      const isPrimary = editingVehicle.primaryImage === url;
                      return (
                        <div
                          key={idx}
                          className={`relative group aspect-[16/10] rounded-xl overflow-hidden border-2 bg-neutral-200 dark:bg-neutral-800 ${
                            isPrimary ? 'border-red-600' : 'border-neutral-200 dark:border-neutral-700'
                          }`}
                        >
                          <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                          {isPrimary && (
                            <span className="absolute bottom-0 inset-x-0 bg-red-600/90 text-[9px] text-white font-bold text-center py-0.5">
                              Main Photo
                            </span>
                          )}
                          {!isPrimary && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingVehicle((prev) => (prev ? { ...prev, primaryImage: url } : prev))
                              }
                              className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Set as Main Display Photo"
                            >
                              Set Main
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryPhoto(url)}
                            className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove from gallery"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Features and Inclusions */}
              <div>
                <label className="block font-bold text-neutral-700 dark:text-neutral-300 mb-1">
                  Key Features / Inclusions (comma-separated)
                </label>
                <input
                  type="text"
                  value={Array.isArray(editingVehicle.features) ? editingVehicle.features.join(', ') : ''}
                  onChange={(e) =>
                    setEditingVehicle({
                      ...editingVehicle,
                      features: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="e.g. Dual Airbags, Chilled AC, Touchscreen, Bluetooth, Free Helmet"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-black dark:text-white focus:outline-none"
                />
              </div>
            </form>

            {/* Modal Sticky Footer */}
            <div className="p-4 sm:p-5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/80 flex justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="fleet-edit-form"
                disabled={isSaving || isUploading}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black shadow-md shadow-red-600/30 transition-all disabled:opacity-50 active:scale-95"
              >
                {isSaving ? 'Saving...' : isUploading ? 'Uploading Photos...' : 'Save Vehicle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
