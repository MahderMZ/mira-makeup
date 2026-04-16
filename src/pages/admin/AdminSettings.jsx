import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebase';
import { defaultSettings } from '../../context/SettingsContext';
import {
  Settings,
  Save,
  UploadCloud,
  Image as ImageIcon,
  Eye,
  LayoutGrid,
  Type,
  Phone,
  Share2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Reusable primitives
// ─────────────────────────────────────────────────────────────────────────────

const SectionCard = ({ icon: Icon, title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center text-primary-600 dark:text-primary-400">
            <Icon size={16} />
          </div>
          <span className="font-semibold text-gray-900 dark:text-white">{title}</span>
        </div>
        {open
          ? <ChevronUp size={18} className="text-gray-400" />
          : <ChevronDown size={18} className="text-gray-400" />}
      </button>
      {open && (
        <div className="px-6 pb-6 pt-3 space-y-5 border-t border-gray-100 dark:border-gray-800">
          {children}
        </div>
      )}
    </div>
  );
};

const Field = ({ label, hint, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
      {label}
    </label>
    {children}
    {hint && <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">{hint}</p>}
  </div>
);

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition text-sm';

const TextInput = ({ name, value, onChange, placeholder, type = 'text' }) => (
  <input
    type={type}
    name={name}
    value={value ?? ''}
    onChange={onChange}
    placeholder={placeholder}
    className={inputCls}
  />
);

const TextArea = ({ name, value, onChange, rows = 3, placeholder }) => (
  <textarea
    name={name}
    value={value ?? ''}
    onChange={onChange}
    rows={rows}
    placeholder={placeholder}
    className={`${inputCls} resize-none`}
  />
);

const Toggle = ({ label, description, checked, onChange }) => (
  <div className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <div className="min-w-0">
      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</p>
      {description && <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{description}</p>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
        checked ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

const ImageUploader = ({ label, hint, fieldKey, currentUrl, onUpload, progress }) => (
  <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-3">
    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
      <ImageIcon size={14} /> {label}
    </p>
    {currentUrl && (
      <img
        src={currentUrl}
        alt={label}
        className="w-full h-32 object-cover rounded-lg opacity-90"
      />
    )}
    <div className="flex items-center gap-3">
      <label className="cursor-pointer inline-flex items-center gap-2 bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors">
        <UploadCloud size={15} />
        {progress > 0 ? `Uploading ${Math.round(progress)}%…` : 'Upload Image'}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onUpload(e, fieldKey)}
        />
      </label>
      {progress > 0 && (
        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
    {hint && <p className="text-xs text-gray-400 leading-relaxed">{hint}</p>}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

const AdminSettings = () => {
  const [formData, setFormData] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | success | error
  const [uploadProgress, setUploadProgress] = useState({});

  // Load saved settings from Firestore once on mount
  useEffect(() => {
    let cancelled = false;
    const fetchSettings = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'site_settings', 'global'));
        if (!cancelled && docSnap.exists()) {
          setFormData((prev) => ({ ...prev, ...docSnap.data() }));
        }
      } catch (err) {
        console.warn('Could not fetch settings:', err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchSettings();
    return () => { cancelled = true; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const storageRef = ref(storage, `site_images/${field}_${Date.now()}`);
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      'state_changed',
      (snap) => {
        const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
        setUploadProgress((prev) => ({ ...prev, [field]: pct }));
      },
      (err) => console.error('Upload failed', err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        setFormData((prev) => ({ ...prev, [field]: url }));
        setUploadProgress((prev) => ({ ...prev, [field]: 0 }));
      }
    );
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      await setDoc(doc(db, 'site_settings', 'global'), formData, { merge: true });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3500);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 4000);
    }
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 size={36} className="text-primary-500 animate-spin" />
        <p className="text-gray-500 dark:text-gray-400 text-sm">Loading settings…</p>
      </div>
    );
  }

  // ── Form ──
  return (
    // Extra bottom padding so content isn't hidden behind the fixed save bar
    <div className="max-w-3xl mx-auto space-y-5 pb-28">

      {/* Page header */}
      <div className="flex items-center gap-4 pb-2">
        <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
          <Settings size={22} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Site Settings</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Manage homepage content, sections, images, and contact info.
          </p>
        </div>
      </div>

      {/* ── 1. Section Visibility ── */}
      <SectionCard icon={Eye} title="Section Visibility">
        <Toggle
          label="Services Section"
          description="Show the service cards on the home page."
          checked={formData.showServicesSection !== false}
          onChange={(v) => handleToggle('showServicesSection', v)}
        />
        <Toggle
          label="About Section"
          description="Show the about / founder section on the home page."
          checked={formData.showAboutSection !== false}
          onChange={(v) => handleToggle('showAboutSection', v)}
        />
        <Toggle
          label="Client Reviews Section"
          description="Show the reviews grid on the home page."
          checked={formData.showReviewsSection !== false}
          onChange={(v) => handleToggle('showReviewsSection', v)}
        />
        <Toggle
          label="Review Submission Form"
          description="Allow visitors to submit new reviews from the home page."
          checked={formData.showReviewForm !== false}
          onChange={(v) => handleToggle('showReviewForm', v)}
        />
      </SectionCard>

      {/* ── 2. Hero ── */}
      <SectionCard icon={Type} title="Hero Section">
        <Field
          label="Hero Title"
          hint="Press Enter to split into two lines. The second line renders in the accent colour."
        >
          <TextArea
            name="heroTitle"
            value={formData.heroTitle}
            onChange={handleChange}
            rows={2}
            placeholder={'Enhancing Your Beauty,\nOne Brush at a Time'}
          />
        </Field>
        <Field label="Hero Subtitle">
          <TextArea
            name="heroSubtitle"
            value={formData.heroSubtitle}
            onChange={handleChange}
            rows={2}
            placeholder="Luxury bridal, party, and editorial makeup services…"
          />
        </Field>
        <ImageUploader
          label="Hero Background Image"
          hint="Recommended: 1920 × 1080 px or larger. JPEG or WebP preferred."
          fieldKey="heroImage"
          currentUrl={formData.heroImage}
          onUpload={handleImageUpload}
          progress={uploadProgress.heroImage || 0}
        />
      </SectionCard>

      {/* ── 3. Service Cards ── */}
      <SectionCard icon={LayoutGrid} title="Service Cards">
        <p className="text-xs text-gray-400 -mt-2 mb-1">
          Toggle each card on or off, and edit its title and description.
        </p>
        {[1, 2, 3, 4].map((n) => {
          const enabled = formData[`service${n}Enabled`] !== false;
          return (
            <div
              key={n}
              className="border border-gray-100 dark:border-gray-800 rounded-xl p-4 space-y-4"
            >
              <Toggle
                label={`Card ${n} — ${formData[`service${n}Title`] || `Service ${n}`}`}
                description="Enable or disable this card on the home page."
                checked={enabled}
                onChange={(v) => handleToggle(`service${n}Enabled`, v)}
              />
              {enabled && (
                <>
                  <Field label="Title">
                    <TextInput
                      name={`service${n}Title`}
                      value={formData[`service${n}Title`]}
                      onChange={handleChange}
                      placeholder="e.g. Bridal Makeup"
                    />
                  </Field>
                  <Field label="Description">
                    <TextArea
                      name={`service${n}Desc`}
                      value={formData[`service${n}Desc`]}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Short description of this service…"
                    />
                  </Field>
                </>
              )}
            </div>
          );
        })}
      </SectionCard>

      {/* ── 4. About Section (Home) ── */}
      <SectionCard icon={Type} title="About Section — Home Page">
        <Field label="Heading">
          <TextInput
            name="aboutTitle"
            value={formData.aboutTitle}
            onChange={handleChange}
            placeholder="Passion for beauty, dedication to perfection."
          />
        </Field>
        <Field label="First Paragraph">
          <TextArea
            name="aboutBody1"
            value={formData.aboutBody1}
            onChange={handleChange}
            rows={3}
          />
        </Field>
        <Field label="Second Paragraph">
          <TextArea
            name="aboutBody2"
            value={formData.aboutBody2}
            onChange={handleChange}
            rows={3}
          />
        </Field>
        <ImageUploader
          label="Founder / About Image"
          hint="Recommended: portrait orientation (4 : 5 ratio)."
          fieldKey="founderImage"
          currentUrl={formData.founderImage}
          onUpload={handleImageUpload}
          progress={uploadProgress.founderImage || 0}
        />
      </SectionCard>

      {/* ── 5. About Page ── */}
      <SectionCard icon={Type} title="About Page Content" defaultOpen={false}>
        <Field label="Page Heading">
          <TextInput
            name="aboutPageTitle"
            value={formData.aboutPageTitle}
            onChange={handleChange}
            placeholder="Enhancing your natural glow."
          />
        </Field>
        <Field label="Bio — First Paragraph">
          <TextArea
            name="aboutPageBio1"
            value={formData.aboutPageBio1}
            onChange={handleChange}
            rows={4}
          />
        </Field>
        <Field label="Bio — Second Paragraph">
          <TextArea
            name="aboutPageBio2"
            value={formData.aboutPageBio2}
            onChange={handleChange}
            rows={4}
          />
        </Field>
      </SectionCard>

      {/* ── 6. Contact Info ── */}
      <SectionCard icon={Phone} title="Contact Information" defaultOpen={false}>
        <Field label="Phone Number">
          <TextInput
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+1 (555) 123-4567"
          />
        </Field>
        <Field label="Email Address">
          <TextInput
            name="email"
            value={formData.email}
            onChange={handleChange}
            type="email"
            placeholder="hello@studio.com"
          />
        </Field>
        <Field label="Studio Address">
          <TextArea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows={2}
            placeholder="123 Beauty Lane, City, State"
          />
        </Field>
      </SectionCard>

      {/* ── 7. Social Media ── */}
      <SectionCard icon={Share2} title="Social Media Links" defaultOpen={false}>
        <Field label="Instagram URL">
          <TextInput
            name="instagram"
            value={formData.instagram}
            onChange={handleChange}
            placeholder="https://instagram.com/yourstudio"
          />
        </Field>
        <Field label="Facebook URL">
          <TextInput
            name="facebook"
            value={formData.facebook}
            onChange={handleChange}
            placeholder="https://facebook.com/yourstudio"
          />
        </Field>
        <Field label="Twitter / X URL">
          <TextInput
            name="twitter"
            value={formData.twitter}
            onChange={handleChange}
            placeholder="https://twitter.com/yourstudio"
          />
        </Field>
      </SectionCard>

      {/* ── Fixed Save Bar ── */}
      {/*
        The admin layout uses `overflow-auto` on the content pane, so `sticky`
        doesn't anchor to the viewport. We use `fixed` instead and offset it
        from the left to clear the 256 px sidebar on md+ screens.
      */}
      <div className="fixed bottom-0 left-0 md:left-64 right-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between gap-4 shadow-2xl">
        <div className="text-sm min-h-[20px]">
          {saveStatus === 'success' && (
            <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-medium">
              <CheckCircle2 size={16} /> Settings saved successfully.
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="flex items-center gap-1.5 text-red-500 font-medium">
              <AlertCircle size={16} /> Failed to save. Please try again.
            </span>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary-500/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
        >
          {saveStatus === 'saving' ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save size={17} /> Save Changes
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;
