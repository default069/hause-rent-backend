import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  Car,
  CheckCircle2,
  Link2,
  Trash2,
  Upload,
  Wifi
} from 'lucide-react';
import { createHause, createHauseWithImages, getImageUrl, importImageByUrl } from '../api/endpoints';
import { Field } from '../components/ui';

type PhotoTab = 'upload' | 'import';

interface LocalPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface ImportedPhoto {
  id: string;
  storedName: string;
  previewUrl: string;
}

interface HauseFormState {
  title: string;
  city: string;
  address: string;
  description: string;
  price_per_month: string;
  utilities_price: string;
  cleaning_fee: string;
  deposit: string;
  bedrooms: string;
  bathrooms: string;
  guests: string;
  floor: string;
  available_from: string;
  wifi: boolean;
  elevator: boolean;
  parking: boolean;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png)$/i;

const INITIAL_FORM: HauseFormState = {
  title: '',
  city: '',
  address: '',
  description: '',
  price_per_month: '',
  utilities_price: '0',
  cleaning_fee: '0',
  deposit: '0',
  bedrooms: '1',
  bathrooms: '1',
  guests: '2',
  floor: '1',
  available_from: '',
  wifi: true,
  elevator: false,
  parking: false
};

const makeId = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const validateImageFile = (file: File): string | null => {
  if (!ALLOWED_MIME_TYPES.has(file.type) || !ALLOWED_EXTENSIONS.test(file.name)) {
    return `"${file.name}" is not a valid .jpeg, .jpg, or .png image.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB file size limit.`;
  }
  return null;
};

export const CreateHauseRequestPage: React.FC = () => {
  const [form, setForm] = useState<HauseFormState>(INITIAL_FORM);
  const [photoTab, setPhotoTab] = useState<PhotoTab>('upload');
  const [dragActive, setDragActive] = useState(false);
  const [localPhotos, setLocalPhotos] = useState<LocalPhoto[]>([]);
  const [photoError, setPhotoError] = useState('');

  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [importedPhotos, setImportedPhotos] = useState<ImportedPhoto[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string; createdId?: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeObjectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const activeUrls = activeObjectUrlsRef.current;
    return () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
  }, []);

  const addLocalFiles = (files: FileList | File[]) => {
    setPhotoError('');
    const nextPhotos: LocalPhoto[] = [];
    const errors: string[] = [];

    Array.from(files).forEach((file) => {
      const validationError = validateImageFile(file);
      if (validationError) {
        errors.push(validationError);
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      activeObjectUrlsRef.current.add(previewUrl);
      nextPhotos.push({
        id: `${file.name}-${file.size}-${makeId()}`,
        file,
        previewUrl
      });
    });

    if (errors.length > 0) {
      setPhotoError(errors.join(' '));
    }
    if (nextPhotos.length > 0) {
      setLocalPhotos((prev) => [...prev, ...nextPhotos]);
    }
  };

  const removeLocalPhoto = (id: string) => {
    setLocalPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        activeObjectUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const clearAllLocalPhotos = () => {
    setLocalPhotos((prev) => {
      prev.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
        activeObjectUrlsRef.current.delete(item.previewUrl);
      });
      return [];
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      addLocalFiles(e.dataTransfer.files);
    }
  };

  const handleImportByUrl = async () => {
    const trimmed = importUrl.trim();
    setPhotoError('');
    if (!/^https?:\/\/\S+/i.test(trimmed)) {
      setPhotoError('Enter a valid http:// or https:// image URL to import.');
      return;
    }

    setImporting(true);
    try {
      const storedName = await importImageByUrl(trimmed);
      if (!storedName) {
        throw new Error('The server did not return an image filename.');
      }
      setImportedPhotos((prev) => [
        ...prev,
        {
          id: makeId(),
          storedName,
          previewUrl: getImageUrl(storedName)
        }
      ]);
      setImportUrl('');
    } catch (err) {
      setPhotoError((err as Error).message || 'Failed to import image from URL.');
    } finally {
      setImporting(false);
    }
  };

  const removeImportedPhoto = (id: string) => {
    setImportedPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const updateField = <K extends keyof HauseFormState>(key: K, value: HauseFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const title = form.title.trim();
    const city = form.city.trim();
    const address = form.address.trim();
    const description = form.description.trim();
    const pricePerMonth = Number(form.price_per_month);
    const bedrooms = Number(form.bedrooms);

    if (!title || !city || !address || !description) {
      setFeedback({ ok: false, text: 'Please fill in title, city, address, and description.' });
      return;
    }
    if (!Number.isFinite(pricePerMonth) || pricePerMonth <= 0) {
      setFeedback({ ok: false, text: 'Monthly rent must be greater than 0.' });
      return;
    }
    if (!Number.isFinite(bedrooms) || bedrooms < 1) {
      setFeedback({ ok: false, text: 'Bedrooms must be at least 1.' });
      return;
    }
    if (localPhotos.length === 0 && importedPhotos.length === 0) {
      setFeedback({ ok: false, text: 'Please upload at least one photo or import an image by URL.' });
      return;
    }

    setSubmitting(true);
    try {
      let createdId: number | undefined;

      if (localPhotos.length > 0) {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('city', city);
        formData.append('address', address);
        formData.append('description', description);
        formData.append('price', String(pricePerMonth));
        formData.append('price_per_month', String(pricePerMonth));
        formData.append('utilities_price', String(Number(form.utilities_price) || 0));
        formData.append('cleaning_fee', String(Number(form.cleaning_fee) || 0));
        formData.append('deposit', String(Number(form.deposit) || 0));
        formData.append('room', String(bedrooms));
        formData.append('bedrooms', String(bedrooms));
        formData.append('bathrooms', String(Number(form.bathrooms) || 1));
        formData.append('guests', String(Number(form.guests) || 1));
        formData.append('floor', String(Number(form.floor) || 0));
        if (form.available_from) {
          formData.append('available_from', form.available_from);
        }
        formData.append('wifi', String(form.wifi));
        formData.append('elevator', String(form.elevator));
        formData.append('parking', String(form.parking));

        localPhotos.forEach((photo) => {
          formData.append('images', photo.file);
        });
        importedPhotos.forEach((photo) => {
          formData.append('img', photo.storedName);
        });

        const created = await createHauseWithImages(formData);
        createdId = created?.id;
      } else {
        const created = await createHause({
          title,
          city,
          address,
          description,
          price: pricePerMonth,
          price_per_month: pricePerMonth,
          utilities_price: Number(form.utilities_price) || 0,
          cleaning_fee: Number(form.cleaning_fee) || 0,
          deposit: Number(form.deposit) || 0,
          room: bedrooms,
          bedrooms,
          bathrooms: Number(form.bathrooms) || 1,
          guests: Number(form.guests) || 1,
          floor: Number(form.floor) || 0,
          available_from: form.available_from || undefined,
          wifi: form.wifi,
          elevator: form.elevator,
          parking: form.parking,
          img: importedPhotos[0].storedName,
          images: importedPhotos.map((photo) => photo.storedName)
        });
        createdId = created?.id;
      }

      clearAllLocalPhotos();
      setImportedPhotos([]);
      setImportUrl('');
      setPhotoError('');
      setForm(INITIAL_FORM);
      setFeedback({
        ok: true,
        text: createdId
          ? `Property listing #${createdId} submitted successfully.`
          : 'Property listing submitted successfully.',
        createdId
      });
    } catch (err) {
      setFeedback({
        ok: false,
        text: (err as Error).message || 'Unable to submit your property listing. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const tabClass = (active: boolean) =>
    `flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors ${
      active
        ? 'bg-[#064749] text-white'
        : 'text-zinc-600 hover:text-[#064749]'
    }`;

  return (
    <div className="page !max-w-4xl pt-6 sm:pt-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block bg-[#E2F1E8] text-[#064749] text-xs font-semibold px-3.5 py-1 rounded-full">
            New Property Request
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-zinc-900">
            Submit a House Listing
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Add property details, pricing, amenities, and photos to publish a new Flex Living home.
          </p>
        </div>
        <Link to="/landlords" className="text-sm font-semibold text-[#064749] hover:underline">
          Manage existing listings
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-8 bg-white border border-zinc-200 rounded-3xl p-6 sm:p-8"
      >
        {/* Photo Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-zinc-900">Property Photos</h2>
              <p className="text-xs text-zinc-500">
                Upload local .jpeg / .png files (up to 5 MB each) or import an image by URL.
              </p>
            </div>
            <div className="flex bg-[#F4F4F4] p-1 rounded-full">
              <button
                type="button"
                onClick={() => setPhotoTab('upload')}
                className={tabClass(photoTab === 'upload')}
              >
                <Upload className="w-4 h-4" />
                Upload Files
              </button>
              <button
                type="button"
                onClick={() => setPhotoTab('import')}
                className={tabClass(photoTab === 'import')}
              >
                <Link2 className="w-4 h-4" />
                Import by URL
              </button>
            </div>
          </div>

          {photoTab === 'upload' ? (
            <div className="space-y-4">
              <div
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                }}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-[#064749] bg-[#E2F1E8]/40'
                    : 'border-zinc-300 bg-[#F4F4F4]/70 hover:border-[#064749]/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="property-photos"
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      addLocalFiles(e.target.files);
                    }
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
                <div className="mx-auto w-12 h-12 rounded-full bg-[#E2F1E8] text-[#064749] flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-zinc-900">
                  Drag and drop property photos here
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  JPEG or PNG only, maximum 5 MB per file
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary mt-4 !py-2.5 !px-5 text-sm"
                >
                  Choose Files
                </button>
              </div>

              {localPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {localPhotos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="group relative bg-[#F4F4F4] rounded-2xl overflow-hidden border border-zinc-200"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-zinc-100">
                        <img
                          src={photo.previewUrl}
                          alt={photo.file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {index === 0 && (
                        <span className="absolute top-2 left-2 bg-[#E2F1E8] text-[#064749] text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeLocalPhoto(photo.id)}
                        aria-label={`Remove ${photo.file.name}`}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-zinc-700 hover:text-red-600 flex items-center justify-center shadow-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="p-2.5">
                        <p className="text-xs font-medium text-zinc-800 truncate">{photo.file.name}</p>
                        <p className="text-[11px] text-zinc-500">{formatFileSize(photo.file.size)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="url"
                  aria-label="Image URL to import"
                  placeholder="https://images.unsplash.com/..."
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  className="input-pill flex-1"
                />
                <button
                  type="button"
                  onClick={handleImportByUrl}
                  disabled={importing}
                  className="btn-primary shrink-0"
                >
                  {importing ? 'Importing...' : 'Import'}
                </button>
              </div>

              {importedPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {importedPhotos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="relative bg-[#F4F4F4] rounded-2xl overflow-hidden border border-zinc-200"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-zinc-100">
                        <img
                          src={photo.previewUrl}
                          alt={`Imported property ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {localPhotos.length === 0 && index === 0 && (
                        <span className="absolute top-2 left-2 bg-[#E2F1E8] text-[#064749] text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-sm">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImportedPhoto(photo.id)}
                        aria-label={`Remove imported image ${index + 1}`}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-zinc-700 hover:text-red-600 flex items-center justify-center shadow-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="p-2.5">
                        <p className="text-xs font-medium text-zinc-700 truncate">{photo.storedName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {photoError && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-red-50 text-red-700 text-sm font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{photoError}</span>
            </div>
          )}
        </section>

        <hr className="border-zinc-200" />

        {/* Basic Info */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900">Basic Information</h2>
          <Field label="Property Title">
            <input
              type="text"
              required
              maxLength={300}
              placeholder="Sunlit 2-Bedroom Apartment in Soho"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="input-pill"
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="City">
              <input
                type="text"
                required
                placeholder="London"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Address">
              <input
                type="text"
                required
                placeholder="24 Wardour Street, W1D 6QJ"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                className="input-pill"
              />
            </Field>
          </div>
          <Field label="Description" hint={`${form.description.length}/1500`}>
            <textarea
              rows={4}
              required
              maxLength={1500}
              placeholder="Describe the layout, neighborhood highlights, and workspace setup..."
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="input-pill"
            />
          </Field>
        </section>

        <hr className="border-zinc-200" />

        {/* Pricing */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900">Pricing (£)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Price per month">
              <input
                type="number"
                required
                min={1}
                step={1}
                inputMode="numeric"
                placeholder="2800"
                value={form.price_per_month}
                onChange={(e) => updateField('price_per_month', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Utilities price">
              <input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={form.utilities_price}
                onChange={(e) => updateField('utilities_price', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Cleaning fee">
              <input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={form.cleaning_fee}
                onChange={(e) => updateField('cleaning_fee', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Deposit">
              <input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={form.deposit}
                onChange={(e) => updateField('deposit', e.target.value)}
                className="input-pill"
              />
            </Field>
          </div>
        </section>

        <hr className="border-zinc-200" />

        {/* Specs */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900">Property Specifications</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <Field label="Bedrooms">
              <input
                type="number"
                required
                min={1}
                step={1}
                inputMode="numeric"
                value={form.bedrooms}
                onChange={(e) => updateField('bedrooms', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Bathrooms">
              <input
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={form.bathrooms}
                onChange={(e) => updateField('bathrooms', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Guests">
              <input
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={form.guests}
                onChange={(e) => updateField('guests', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Floor">
              <input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={form.floor}
                onChange={(e) => updateField('floor', e.target.value)}
                className="input-pill"
              />
            </Field>
            <Field label="Available from">
              <input
                type="date"
                value={form.available_from}
                onChange={(e) => updateField('available_from', e.target.value)}
                className="input-pill"
              />
            </Field>
          </div>
        </section>

        <hr className="border-zinc-200" />

        {/* Amenities */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-zinc-900">Amenities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F4F4F4] cursor-pointer hover:bg-[#ececec] transition-colors">
              <input
                type="checkbox"
                checked={form.wifi}
                onChange={(e) => updateField('wifi', e.target.checked)}
                className="w-4 h-4 accent-[#064749] rounded"
              />
              <Wifi className="w-4 h-4 text-[#064749]" />
              <span className="text-sm font-medium text-zinc-800">High-speed Wi-Fi</span>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F4F4F4] cursor-pointer hover:bg-[#ececec] transition-colors">
              <input
                type="checkbox"
                checked={form.elevator}
                onChange={(e) => updateField('elevator', e.target.checked)}
                className="w-4 h-4 accent-[#064749] rounded"
              />
              <ArrowUpDown className="w-4 h-4 text-[#064749]" />
              <span className="text-sm font-medium text-zinc-800">Elevator</span>
            </label>

            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F4F4F4] cursor-pointer hover:bg-[#ececec] transition-colors">
              <input
                type="checkbox"
                checked={form.parking}
                onChange={(e) => updateField('parking', e.target.checked)}
                className="w-4 h-4 accent-[#064749] rounded"
              />
              <Car className="w-4 h-4 text-[#064749]" />
              <span className="text-sm font-medium text-zinc-800">Parking</span>
            </label>
          </div>
        </section>

        {feedback && (
          <div
            role={feedback.ok ? 'status' : 'alert'}
            className={`p-4 rounded-2xl text-sm font-medium flex items-start gap-2.5 ${
              feedback.ok ? 'bg-[#E2F1E8] text-[#064749]' : 'bg-red-50 text-red-700'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <div className="min-w-0 break-words">
              {feedback.text}{' '}
              {feedback.createdId && (
                <Link to={`/checkout/${feedback.createdId}`} className="underline font-semibold">
                  View listing
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full sm:w-auto bg-[#064749] hover:bg-[#043638]"
          >
            {submitting ? 'Submitting...' : 'Submit Property Request'}
          </button>
          <span className="text-xs text-zinc-500">
            {localPhotos.length + importedPhotos.length}{' '}
            {localPhotos.length + importedPhotos.length === 1 ? 'photo' : 'photos'} attached
          </span>
        </div>
      </form>
    </div>
  );
};
