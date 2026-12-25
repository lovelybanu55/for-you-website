import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './supabaseClient';
import {
  Lock,
  Unlock,
  Disc3,
  Mail,
  Camera,
  Plus,
  Trash2,
  ExternalLink,
  Delete,
  X,
  Pencil,
  Check,
  Sparkles,
  Calendar,
  Heart,
} from 'lucide-react';

// ============================================================================
// CONFIGURATION — Change your 4-digit passcode right here!
// ============================================================================
const CORRECT_PIN = '1234';

// ============================================================================
// DEFAULT SEED DATA (used on first visit before localStorage is populated)
// ============================================================================
const DEFAULT_EDITS = [
  {
    id: 'e1',
    title: 'Midnight Stargaze',
    category: 'Video Edit',
    desc: 'A soft slow-motion edit made with our favorite late-night song.',
    link: '',
  },
  {
    id: 'e2',
    title: 'Polaroid Memories',
    category: 'Photo Collage',
    desc: 'Little snapshots of smiles, laughs, and peaceful afternoons.',
    link: '',
  },
  {
    id: 'e3',
    title: 'Our Playlist Tape',
    category: 'Audio Mix',
    desc: 'Every song that immediately makes me think of you.',
    link: '',
  },
];

const DEFAULT_LETTERS = [
  {
    id: 'l1',
    title: 'For Whenever You Miss Me',
    date: 'December 2026',
    body: `Hey love,\n\nI built this little corner of the internet just for you. On days when everything feels loud or busy, I hope you can unlock this page, take a deep breath, and remember how deeply you are appreciated.\n\nEvery small moment with you turns an ordinary day into something worth keeping forever.`,
    sign: '— Always yours',
  },
  {
    id: 'l2',
    title: 'Thank You For Being You',
    date: 'A Quiet Note',
    body: `You have this effortless way of making people feel seen and safe. I notice all the little things you do—your laugh when something catches you off guard, your kindness, and the warmth you bring into every conversation.\n\nI am genuinely lucky to know you and to share these memories with you.`,
    sign: '— With all my heart',
  },
];

const DEFAULT_MOMENTS = [
  {
    id: 'm1',
    title: 'Our First Long Conversation',
    date: '2026-01-14',
    note: 'We lost track of time completely and talked until the sky started turning light.',
  },
  {
    id: 'm2',
    title: 'The Song We Replayed Ten Times',
    date: '2026-05-02',
    note: 'Still gives me the exact same smile every single time it comes on shuffle.',
  },
];

// ============================================================================
// STORAGE HELPERS
// ============================================================================
function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Turn common YouTube links into embeddable URLs.
function getYouTubeEmbedUrl(url = '') {
  try {
    const parsed = new URL(url);
    let videoId = '';

    if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.hostname.includes('youtube.com')) {
      videoId = parsed.searchParams.get('v') || '';
      if (!videoId && parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
      if (!videoId && parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
    }

    return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
  } catch {
    return '';
  }
}

function isDirectVideoUrl(url = '') {
  return /\\.(mp4|webm|ogg)(\\?.*)?$/i.test(url);
}

function isImageUrl(url = '') {
  return /\\.(png|jpe?g|gif|webp|avif)(\\?.*)?$/i.test(url);
}

function MediaPreview({ url, title = 'Memory' }) {
  if (!url) return null;

  const youtubeUrl = getYouTubeEmbedUrl(url);

  if (youtubeUrl) {
    return (
      <div className="w-full aspect-video overflow-hidden rounded-xl border border-pink-300/15 bg-black/30">
        <iframe
          src={youtubeUrl}
          title={title}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  if (isDirectVideoUrl(url)) {
    return (
      <video
        src={url}
        controls
        preload="metadata"
        className="w-full max-h-80 rounded-xl border border-pink-300/15 bg-black/30"
      >
        Your browser does not support video playback.
      </video>
    );
  }

  if (isImageUrl(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="block">
        <img
          src={url}
          alt={title}
          loading="lazy"
          className="w-full max-h-80 object-cover rounded-xl border border-pink-300/15"
        />
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-pink-300 hover:text-pink-100 underline underline-offset-4"
    >
      Open attached link <ExternalLink className="w-3.5 h-3.5" />
    </a>
  );
}

// ============================================================================
// SUB-COMPONENT: Subtle Twinkling Starfield
// ============================================================================
function Starfield() {
  const stars = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        size: (Math.random() * 2.2 + 1).toFixed(2),
        left: `${(Math.random() * 100).toFixed(2)}%`,
        top: `${(Math.random() * 100).toFixed(2)}%`,
        duration: `${(Math.random() * 4 + 2.5).toFixed(2)}s`,
        delay: `${(Math.random() * 5).toFixed(2)}s`,
      })),
    []
  );

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full bg-white animate-twinkle"
          style={{
            width: `${s.size}px`,
            height: `${s.size}px`,
            left: s.left,
            top: s.top,
            animationDuration: s.duration,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  // Lock screen state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [unlockingAnim, setUnlockingAnim] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Navigation state
  const [activeTab, setActiveTab] = useState('edits');

  // Toast feedback
  const [toast, setToast] = useState(null);

  // Supabase admin access and cloud loading
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(true);

  // Persisted sections data
  const [edits, setEdits] = useState(() => loadStorage('fy_react_edits', DEFAULT_EDITS));
  const [letters, setLetters] = useState(() => loadStorage('fy_react_letters', DEFAULT_LETTERS));
  const [moments, setMoments] = useState(() => loadStorage('fy_react_moments', DEFAULT_MOMENTS));

  // Edits UI state
  const [showAddEdit, setShowAddEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'Video Edit',
    desc: '',
    link: '',
  });

  // Letters UI state
  const [selectedLetterId, setSelectedLetterId] = useState(() => letters[0]?.id || null);
  const [isEditingLetter, setIsEditingLetter] = useState(false);
  const [showAddLetter, setShowAddLetter] = useState(false);
  const [letterForm, setLetterForm] = useState({
    title: '',
    date: '',
    body: '',
    link: '',
    sign: '— Always yours',
  });

  // Moments UI state
  const [momentForm, setMomentForm] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
    link: '',
  });

  // Keep a local browser cache, and load the shared content from Supabase.
  useEffect(() => saveStorage('fy_react_edits', edits), [edits]);
  useEffect(() => saveStorage('fy_react_letters', letters), [letters]);
  useEffect(() => saveStorage('fy_react_moments', moments), [moments]);

  useEffect(() => {
    let alive = true;

    const loadCloudData = async () => {
      setCloudLoading(true);
      const [editsResult, lettersResult, momentsResult] = await Promise.all([
        supabase.from('edits').select('*').order('created_at', { ascending: false }),
        supabase.from('letters').select('*').order('created_at', { ascending: false }),
        supabase.from('moments').select('*').order('created_at', { ascending: false }),
      ]);

      if (!alive) return;

      const firstError = editsResult.error || lettersResult.error || momentsResult.error;
      if (firstError) {
        console.error('Supabase load error:', firstError);
        notify('Could not load cloud data. Check your Supabase setup.');
      } else {
        setEdits(editsResult.data?.length ? editsResult.data : loadStorage('fy_react_edits', DEFAULT_EDITS));
        setLetters(lettersResult.data?.length ? lettersResult.data : loadStorage('fy_react_letters', DEFAULT_LETTERS));
        setMoments(momentsResult.data?.length ? momentsResult.data : loadStorage('fy_react_moments', DEFAULT_MOMENTS));
      }
      setCloudLoading(false);
    };

    loadCloudData();

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (alive) setIsAdmin(Boolean(session?.user));
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(Boolean(session?.user));
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  // Show temporary toast message
  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({
      email: adminEmail.trim(),
      password: adminPassword,
    });
    if (error) {
      notify(`Admin login failed: ${error.message}`);
      return;
    }
    setAdminPassword('');
    setShowAdminLogin(false);
    notify('Admin mode enabled');

    // If a table is still empty, copy this browser's existing content to the cloud.
    const [eCheck, lCheck, mCheck] = await Promise.all([
      supabase.from('edits').select('id').limit(1),
      supabase.from('letters').select('id').limit(1),
      supabase.from('moments').select('id').limit(1),
    ]);
    if (!eCheck.error && !eCheck.data?.length && edits.length) {
      const { error: err } = await supabase.from('edits').upsert(edits);
      if (err) notify(`Edits backup failed: ${err.message}`);
    }
    if (!lCheck.error && !lCheck.data?.length && letters.length) {
      const { error: err } = await supabase.from('letters').upsert(letters);
      if (err) notify(`Letters backup failed: ${err.message}`);
    }
    if (!mCheck.error && !mCheck.data?.length && moments.length) {
      const { error: err } = await supabase.from('moments').upsert(moments);
      if (err) notify(`Moments backup failed: ${err.message}`);
    }
    const [newEdits, newLetters, newMoments] = await Promise.all([
      supabase.from('edits').select('*').order('created_at', { ascending: false }),
      supabase.from('letters').select('*').order('created_at', { ascending: false }),
      supabase.from('moments').select('*').order('created_at', { ascending: false }),
    ]);
    if (!newEdits.error) setEdits(newEdits.data || []);
    if (!newLetters.error) setLetters(newLetters.data || []);
    if (!newMoments.error) setMoments(newMoments.data || []);
  };

  const handleAdminLogout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    notify('Admin signed out');
  };

  // --------------------------------------------------------------------------
  // LOCK SCREEN HANDLERS
  // --------------------------------------------------------------------------
  const verifyPin = (candidate) => {
    if (candidate === CORRECT_PIN) {
      setUnlockingAnim(true);
      setTimeout(() => {
        setIsUnlocked(true);
        setUnlockingAnim(false);
        setPin('');
        setPinError(false);
      }, 480);
    } else {
      setPinError(true);
      setTimeout(() => {
        setPin('');
        setPinError(false);
      }, 600);
    }
  };

  const handleDigit = (digit) => {
    if (unlockingAnim || pinError || pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      verifyPin(next);
    }
  };

  const handleBackspace = () => {
    if (unlockingAnim || pinError) return;
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (unlockingAnim || pinError) return;
    setPin('');
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPin('');
    setPinError(false);
    setShowHint(false);
  };

  // Keyboard support for laptop users on lock screen
  useEffect(() => {
    if (isUnlocked) return;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      else if (e.key === 'Backspace') handleBackspace();
      else if (e.key === 'Escape') handleClear();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // --------------------------------------------------------------------------
  // EDITS HANDLERS
  // --------------------------------------------------------------------------
  const handleAddEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim()) return;
    const newItem = {
      id: `e_${Date.now()}`,
      title: editForm.title.trim(),
      category: editForm.category,
      desc: editForm.desc.trim(),
      link: editForm.link.trim(),
    };
    const { error } = await supabase.from('edits').upsert(newItem);
    if (error) { notify(`Could not save edit: ${error.message}`); return; }
    setEdits((prev) => [newItem, ...prev.filter((item) => item.id !== newItem.id)]);
    setEditForm({ title: '', category: 'Video Edit', desc: '', link: '' });
    setShowAddEdit(false);
    notify('Edit added to cloud');
  };

  const handleDeleteEdit = async (id) => {
    const { error } = await supabase.from('edits').delete().eq('id', id);
    if (error) { notify(`Could not delete edit: ${error.message}`); return; }
    setEdits((prev) => prev.filter((item) => item.id !== id));
    notify('Edit removed from cloud');
  };

  // --------------------------------------------------------------------------
  // LETTERS HANDLERS
  // --------------------------------------------------------------------------
  const activeLetter =
    letters.find((l) => l.id === selectedLetterId) || letters[0] || null;

  const startNewLetter = () => {
    setLetterForm({
      title: '',
      date: new Date().toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      }),
      body: '',
      link: '',
      sign: '— Always yours',
    });
    setIsEditingLetter(false);
    setShowAddLetter(true);
  };

  const startEditLetter = () => {
    if (!activeLetter) return;
    setLetterForm({
      title: activeLetter.title,
      date: activeLetter.date,
      body: activeLetter.body || '',
      link: activeLetter.link || '',
      sign: activeLetter.sign,
    });
    setShowAddLetter(false);
    setIsEditingLetter(true);
  };

  const handleSaveLetter = async (e) => {
    e.preventDefault();
    if (!letterForm.title.trim() || (!letterForm.body.trim() && !letterForm.link.trim())) return;

    if (showAddLetter) {
      const created = {
        id: `l_${Date.now()}`,
        title: letterForm.title.trim(),
        date: letterForm.date.trim() || 'Special Note',
        body: letterForm.body.trim(),
        link: letterForm.link.trim(),
        sign: letterForm.sign.trim() || '— Always yours',
      };
      const { error } = await supabase.from('letters').upsert(created);
      if (error) { notify(`Could not save letter: ${error.message}`); return; }
      setLetters((prev) => [created, ...prev]);
      setSelectedLetterId(created.id);
      setShowAddLetter(false);
      notify('New letter saved');
    } else if (isEditingLetter && activeLetter) {
      const updated = {
        ...activeLetter,
        title: letterForm.title.trim(),
        date: letterForm.date.trim(),
        body: letterForm.body.trim(),
        link: letterForm.link.trim(),
        sign: letterForm.sign.trim(),
      };
      const { error } = await supabase.from('letters').upsert(updated);
      if (error) { notify(`Could not update letter: ${error.message}`); return; }
      setLetters((prev) => prev.map((l) => l.id === activeLetter.id ? updated : l));
      setIsEditingLetter(false);
      notify('Letter updated in cloud');
    }
  };

  const handleDeleteLetter = async (id) => {
    const { error } = await supabase.from('letters').delete().eq('id', id);
    if (error) { notify(`Could not delete letter: ${error.message}`); return; }
    const remaining = letters.filter((l) => l.id !== id);
    setLetters(remaining);
    setSelectedLetterId(remaining[0]?.id || null);
    setIsEditingLetter(false);
    notify('Letter deleted');
  };

  // --------------------------------------------------------------------------
  // MOMENTS HANDLERS
  // --------------------------------------------------------------------------
  const sortedMoments = useMemo(
    () => [...moments].sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [moments]
  );

  const handleAddMoment = async (e) => {
    e.preventDefault();
    if (!momentForm.title.trim() || !momentForm.note.trim()) return;
    const item = {
      id: `m_${Date.now()}`,
      title: momentForm.title.trim(),
      date: momentForm.date,
      note: momentForm.note.trim(),
      link: momentForm.link.trim(),
    };
    const { error } = await supabase.from('moments').upsert(item);
    if (error) { notify(`Could not save moment: ${error.message}`); return; }
    setMoments((prev) => [item, ...prev]);
    setMomentForm({
      title: '',
      date: new Date().toISOString().split('T')[0],
      note: '',
      link: '',
    });
    notify('Moment saved to cloud');
  };

  const handleDeleteMoment = async (id) => {
    const { error } = await supabase.from('moments').delete().eq('id', id);
    if (error) { notify(`Could not delete moment: ${error.message}`); return; }
    setMoments((prev) => prev.filter((m) => m.id !== id));
    notify('Moment removed from cloud');
  };

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------
  return (
    <div
      className="relative min-h-screen w-full text-pink-50 overflow-x-hidden font-sans selection:bg-pink-500/30"
      style={{
        background:
          'radial-gradient(circle at 82% 16%, rgba(190, 24, 93, 0.28), transparent 42%), radial-gradient(circle at 18% 82%, rgba(88, 28, 135, 0.24), transparent 46%), linear-gradient(145deg, #070b14 0%, #13162b 52%, #421f36 100%)',
      }}
    >
      {/* Inline keyframes for custom subtle animations */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.12; transform: scale(0.75); }
          50% { opacity: 0.9; transform: scale(1.2); box-shadow: 0 0 8px rgba(251, 207, 232, 0.8); }
        }
        .animate-twinkle { animation: twinkle ease-in-out infinite; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-7px); }
          80% { transform: translateX(7px); }
        }
        .animate-shake { animation: shake 0.42s ease-in-out; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-up { animation: fadeUp 0.4s ease forwards; }
      `}</style>

      <Starfield />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-pink-400/40 text-sm text-pink-100 shadow-xl flex items-center gap-2 animate-fade-up">
          <Sparkles className="w-4 h-4 text-pink-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* ====================================================================
          1. LOCK SCREEN
         ==================================================================== */}
      {!isUnlocked ? (
        <main className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6">
          <div
            className={`w-full max-w-sm rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-pink-300/25 shadow-2xl p-7 sm:p-8 flex flex-col items-center text-center transition-all duration-500 ${
              pinError ? 'animate-shake border-red-400/60' : ''
            } ${unlockingAnim ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}`}
          >
            {/* Glowing Padlock */}
            <div
              className={`mb-5 p-4 rounded-2xl border transition-all duration-300 ${
                unlockingAnim
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.45)]'
                  : 'bg-pink-500/15 border-pink-400/30 text-pink-300 shadow-[0_0_22px_rgba(244,114,182,0.3)]'
              }`}
            >
              {unlockingAnim ? (
                <Unlock className="w-9 h-9" />
              ) : (
                <Lock className="w-9 h-9" />
              )}
            </div>

            <h1 className="text-3xl font-serif text-pink-100 tracking-wide mb-1 drop-shadow-[0_0_16px_rgba(244,114,182,0.5)]">
              For You
            </h1>
            <p
              className={`text-xs sm:text-sm mb-6 transition-colors ${
                pinError
                  ? 'text-red-300'
                  : unlockingAnim
                  ? 'text-emerald-300'
                  : 'text-pink-200/70'
              }`}
            >
              {pinError
                ? 'Wrong passcode — try again'
                : unlockingAnim
                ? 'Unlocked ✨'
                : 'Enter the 4-digit passcode'}
            </p>

            {/* PIN Dots */}
            <div className="flex items-center justify-center gap-4 mb-7">
              {[0, 1, 2, 3].map((i) => {
                const filled = i < pin.length;
                return (
                  <span
                    key={i}
                    className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                      pinError
                        ? 'bg-red-400 border-red-200 shadow-[0_0_12px_rgba(248,113,113,0.9)]'
                        : filled
                        ? 'bg-pink-400 border-pink-200 scale-110 shadow-[0_0_14px_rgba(244,114,182,0.9)]'
                        : 'bg-transparent border-pink-300/45'
                    }`}
                  />
                );
              })}
            </div>

            {/* Responsive Numeric Keypad */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-[264px]">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  onClick={() => handleDigit(digit)}
                  className="h-14 rounded-2xl bg-white/[0.06] border border-pink-300/20 text-xl font-medium text-pink-50 hover:bg-pink-500/20 hover:border-pink-400/60 active:scale-95 transition-all"
                >
                  {digit}
                </button>
              ))}
              <button
                onClick={handleClear}
                className="h-14 rounded-2xl bg-white/[0.06] border border-pink-300/20 text-xs font-medium uppercase tracking-wider text-pink-200/80 hover:bg-pink-500/20 hover:border-pink-400/60 active:scale-95 transition-all"
              >
                Clear
              </button>
              <button
                onClick={() => handleDigit('0')}
                className="h-14 rounded-2xl bg-white/[0.06] border border-pink-300/20 text-xl font-medium text-pink-50 hover:bg-pink-500/20 hover:border-pink-400/60 active:scale-95 transition-all"
              >
                0
              </button>
              <button
                onClick={handleBackspace}
                aria-label="Backspace"
                className="h-14 rounded-2xl bg-white/[0.06] border border-pink-300/20 flex items-center justify-center text-pink-200/90 hover:bg-pink-500/20 hover:border-pink-400/60 active:scale-95 transition-all"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            {/* Subtle Hint Toggle */}
            <div className="mt-6">
              <button
                onClick={() => setShowHint((h) => !h)}
                className="text-xs text-pink-300/60 hover:text-pink-200 underline underline-offset-4 transition-colors"
              >
                Need a hint?
              </button>
              {showHint && (
                <p className="mt-2 text-xs text-pink-100/85 bg-pink-500/15 border border-pink-400/25 px-3 py-1.5 rounded-full">
                  Default PIN: <span className="font-semibold tracking-widest text-pink-300">1234</span>
                </p>
              )}
            </div>
          </div>
        </main>
      ) : (
        /* ==================================================================
           2. UNLOCKED MAIN HUB
           ================================================================== */
        <div className="relative z-10 min-h-screen w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 animate-fade-up">
          {/* Header */}
          <header className="relative flex flex-col items-center text-center mb-8 sm:mb-10">
            <button
              onClick={handleLock}
              className="self-end sm:self-auto sm:absolute sm:right-0 sm:top-1 mb-4 sm:mb-0 px-4 py-2 rounded-full bg-white/[0.07] backdrop-blur-md border border-pink-300/30 text-xs sm:text-sm text-pink-100 hover:bg-pink-500/25 hover:border-pink-400/70 transition-all flex items-center gap-2"
            >
              <Lock className="w-4 h-4 text-pink-300" />
              <span>Lock</span>
            </button>

            <div className="w-40 sm:w-56 h-[2px] mb-4 bg-gradient-to-r from-transparent via-pink-400 to-transparent shadow-[0_0_14px_rgba(244,114,182,0.85)]" />
            <h1 className="text-3xl sm:text-5xl font-serif text-pink-100 tracking-wide drop-shadow-[0_0_20px_rgba(244,114,182,0.5)]">
              For You
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-pink-200/70 max-w-md">
              A quiet little corner of the sky saved just for us.
            </p>

            <div className="mt-4 w-full max-w-sm">
              {isAdmin ? (
                <button onClick={handleAdminLogout} className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-300/30 text-emerald-200 text-xs hover:bg-emerald-500/25">
                  Admin mode active · Sign out
                </button>
              ) : (
                <>
                  <button onClick={() => setShowAdminLogin((v) => !v)} className="text-xs text-pink-200/60 underline underline-offset-4 hover:text-pink-100">
                    {showAdminLogin ? 'Close admin login' : 'Admin login'}
                  </button>
                  {showAdminLogin && (
                    <form onSubmit={handleAdminLogin} className="mt-3 p-4 rounded-2xl bg-slate-950/60 border border-pink-300/20 space-y-2 text-left">
                      <input type="email" required placeholder="Admin email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-pink-300/25 text-sm text-pink-50" />
                      <input type="password" required placeholder="Admin password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-pink-300/25 text-sm text-pink-50" />
                      <button type="submit" className="w-full py-2 rounded-lg bg-pink-500 hover:bg-pink-400 text-white text-sm">Sign in</button>
                    </form>
                  )}
                </>
              )}
            </div>
          </header>

          {cloudLoading && <p className="text-center text-xs text-pink-200/60 mb-4">Loading shared memories…</p>}

          {/* 3 Responsive Navigation Cards */}
          <nav className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10">
            {[
              {
                id: 'edits',
                label: 'Your Edits',
                sub: 'Reels, videos & favorites',
                icon: Disc3,
              },
              {
                id: 'letters',
                label: 'Letters',
                sub: 'Words meant to be kept',
                icon: Mail,
              },
              {
                id: 'moments',
                label: 'Moments',
                sub: 'Our timeline & memories',
                icon: Camera,
              },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`rounded-3xl p-5 sm:p-7 backdrop-blur-xl border flex sm:flex-col items-center sm:justify-center gap-4 text-left sm:text-center transition-all duration-300 ${
                    isActive
                      ? 'bg-pink-500/15 border-pink-400/80 shadow-[0_0_26px_rgba(244,114,182,0.28)] -translate-y-1'
                      : 'bg-white/[0.055] border-pink-300/25 hover:bg-pink-500/10 hover:border-pink-400/60 hover:-translate-y-1'
                  }`}
                >
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-pink-500/15 border border-pink-400/30 text-pink-300 shrink-0">
                    <Icon
                      className={`w-7 h-7 sm:w-9 sm:h-9 drop-shadow-[0_0_10px_rgba(244,114,182,0.75)] ${
                        item.id === 'edits' && isActive ? 'animate-spin' : ''
                      }`}
                      style={item.id === 'edits' ? { animationDuration: '8s' } : undefined}
                    />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-pink-50">
                      {item.label}
                    </h2>
                    <p className="text-xs text-pink-200/65 mt-0.5">{item.sub}</p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* ================================================================
              SECTION 1: YOUR EDITS
             ================================================================ */}
          {activeTab === 'edits' && (
            <section className="rounded-3xl bg-white/[0.055] backdrop-blur-xl border border-pink-300/25 p-5 sm:p-8 shadow-2xl animate-fade-up">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-serif text-pink-100">
                    Your Edits
                  </h2>
                  <p className="text-xs sm:text-sm text-pink-200/65 mt-1">
                    Save links to your favorite video edits, reels, or photo collages.
                  </p>
                </div>
                {isAdmin && <button
                  onClick={() => setShowAddEdit((s) => !s)}
                  className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-pink-500/85 hover:bg-pink-500 text-white text-sm font-medium transition-all flex items-center gap-2 shadow-lg shadow-pink-500/25"
                >
                  {showAddEdit ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{showAddEdit ? 'Close' : 'Add Edit'}</span>
                </button>}
              </div>

              {isAdmin && showAddEdit && (
                <form
                  onSubmit={handleAddEdit}
                  className="mb-6 p-4 sm:p-5 rounded-2xl bg-slate-950/45 border border-pink-400/25 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Edit title (e.g., Sunset Reel)"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400"
                  />
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 border border-pink-300/25 text-sm text-pink-50 focus:outline-none focus:border-pink-400"
                  >
                    <option value="Video Edit">Video Edit</option>
                    <option value="Photo Collage">Photo Collage</option>
                    <option value="Audio Mix">Audio Mix</option>
                  </select>
                  <input
                    type="url"
                    placeholder="Link (YouTube / Drive / Instagram - optional)"
                    value={editForm.link}
                    onChange={(e) => setEditForm({ ...editForm, link: e.target.value })}
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short description..."
                    value={editForm.desc}
                    onChange={(e) => setEditForm({ ...editForm, desc: e.target.value })}
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400 resize-none"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-sm font-medium transition-colors"
                  >
                    Save Edit
                  </button>
                </form>
              )}

              {edits.length === 0 ? (
                <p className="text-center text-sm text-pink-200/60 py-10">
                  No edits yet. Click &quot;Add Edit&quot; to add your first one.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {edits.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-slate-950/45 border border-pink-400/20 hover:border-pink-400/55 p-4 flex flex-col gap-3 transition-all"
                    >
                      {item.link ? (
                        <MediaPreview url={item.link} title={item.title} />
                      ) : (
                        <div className="h-32 rounded-xl bg-gradient-to-br from-pink-500/20 via-purple-900/25 to-slate-900/70 border border-pink-300/15 flex items-center justify-center text-pink-300">
                          <Disc3 className="w-10 h-10 opacity-80" />
                        </div>
                      )}
                      <div className="flex-1">
                        <span className="text-[10px] uppercase tracking-wider text-pink-300/80">
                          {item.category}
                        </span>
                        <h3 className="text-base font-semibold text-pink-50 mt-0.5">
                          {item.title}
                        </h3>
                        <p className="text-xs text-pink-200/70 mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-pink-300/10">
                        {item.link ? (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-pink-300 hover:text-pink-200 flex items-center gap-1"
                          >
                            Open <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-[11px] text-pink-200/40">No link attached</span>
                        )}
                        {isAdmin && <button
                          onClick={() => handleDeleteEdit(item.id)}
                          aria-label="Delete edit"
                          className="p-1.5 rounded-lg text-pink-300/50 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ================================================================
              SECTION 2: LETTERS
             ================================================================ */}
          {activeTab === 'letters' && (
            <section className="rounded-3xl bg-white/[0.055] backdrop-blur-xl border border-pink-300/25 p-5 sm:p-8 shadow-2xl animate-fade-up">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-serif text-pink-100">
                    Letters
                  </h2>
                  <p className="text-xs sm:text-sm text-pink-200/65 mt-1">
                    Read saved letters, edit them, or write a brand-new one.
                  </p>
                </div>
                {isAdmin && <button
                  onClick={startNewLetter}
                  className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-pink-500/85 hover:bg-pink-500 text-white text-sm font-medium transition-all flex items-center gap-2 shadow-lg shadow-pink-500/25"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Letter</span>
                </button>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {/* Letter selector list */}
                <div className="flex flex-col gap-3">
                  {letters.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => {
                        setSelectedLetterId(l.id);
                        setShowAddLetter(false);
                        setIsEditingLetter(false);
                      }}
                      className={`text-left p-4 rounded-2xl border transition-all ${
                        activeLetter?.id === l.id && !showAddLetter
                          ? 'bg-pink-500/20 border-pink-400/75 shadow-md shadow-pink-500/15'
                          : 'bg-slate-950/35 border-pink-300/15 hover:border-pink-400/45'
                      }`}
                    >
                      <span className="text-[11px] uppercase tracking-wider text-pink-300/75">
                        {l.date}
                      </span>
                      <p className="text-sm font-medium text-pink-50 mt-1">{l.title}</p>
                    </button>
                  ))}
                </div>

                {/* Letter reader / editor */}
                <div className="md:col-span-2 rounded-2xl bg-slate-950/45 border border-pink-400/20 p-5 sm:p-8 min-h-[280px] flex flex-col justify-between">
                  {isAdmin && (showAddLetter || isEditingLetter) ? (
                    <form onSubmit={handleSaveLetter} className="space-y-4">
                      <h3 className="text-xl font-serif text-pink-100">
                        {showAddLetter ? 'Write a New Letter' : 'Edit Letter'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Letter title"
                          value={letterForm.title}
                          onChange={(e) =>
                            setLetterForm({ ...letterForm, title: e.target.value })
                          }
                          className="px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 focus:outline-none focus:border-pink-400"
                        />
                        <input
                          type="text"
                          placeholder="Date or label"
                          value={letterForm.date}
                          onChange={(e) =>
                            setLetterForm({ ...letterForm, date: e.target.value })
                          }
                          className="px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 focus:outline-none focus:border-pink-400"
                        />
                      </div>
                      <input
                        type="url"
                        placeholder="Optional letter/document link (Google Docs, Drive, etc.)"
                        value={letterForm.link}
                        onChange={(e) =>
                          setLetterForm({ ...letterForm, link: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400"
                      />
                      <textarea
                        rows={7}
                        placeholder="Write your message here (or add a link above)..."
                        value={letterForm.body}
                        onChange={(e) =>
                          setLetterForm({ ...letterForm, body: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 leading-relaxed focus:outline-none focus:border-pink-400 resize-none"
                      />
                      <input
                        type="text"
                        placeholder="Sign-off (e.g., — Always yours)"
                        value={letterForm.sign}
                        onChange={(e) =>
                          setLetterForm({ ...letterForm, sign: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 focus:outline-none focus:border-pink-400"
                      />
                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-sm font-medium flex items-center gap-2 transition-colors"
                        >
                          <Check className="w-4 h-4" /> Save Letter
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLetter(false);
                            setIsEditingLetter(false);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-pink-200 text-sm transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : activeLetter ? (
                    <>
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div>
                            <span className="text-xs uppercase tracking-widest text-pink-300/75">
                              {activeLetter.date}
                            </span>
                            <h3 className="text-2xl font-serif text-pink-100 mt-1">
                              {activeLetter.title}
                            </h3>
                          </div>
                          {isAdmin && <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={startEditLetter}
                              aria-label="Edit letter"
                              className="p-2 rounded-xl text-pink-200/70 hover:text-pink-100 hover:bg-pink-500/20 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {letters.length > 1 && (
                              <button
                                onClick={() => handleDeleteLetter(activeLetter.id)}
                                aria-label="Delete letter"
                                className="p-2 rounded-xl text-pink-200/50 hover:text-red-300 hover:bg-red-500/15 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>}
                        </div>
                        {activeLetter.body && (
                          <p className="text-sm sm:text-base leading-relaxed text-pink-50/90 whitespace-pre-line">
                            {activeLetter.body}
                          </p>
                        )}
                        {activeLetter.link && (
                          <div className="mt-5">
                            <MediaPreview url={activeLetter.link} title={activeLetter.title} />
                          </div>
                        )}
                      </div>
                      <p className="font-serif italic text-pink-300 text-right mt-8 flex items-center justify-end gap-2">
                        <Heart className="w-4 h-4 fill-pink-400/50 text-pink-300" />
                        <span>{activeLetter.sign}</span>
                      </p>
                    </>
                  ) : (
                    <p className="text-pink-200/60 text-sm">Select or write a letter.</p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ================================================================
              SECTION 3: MOMENTS
             ================================================================ */}
          {activeTab === 'moments' && (
            <section className="rounded-3xl bg-white/[0.055] backdrop-blur-xl border border-pink-300/25 p-5 sm:p-8 shadow-2xl animate-fade-up">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-serif text-pink-100">
                  Moments
                </h2>
                <p className="text-xs sm:text-sm text-pink-200/65 mt-1">
                  Add your favorite memories to the timeline below.
                </p>
              </div>

              {/* Add Moment Form */}
              {isAdmin && <form
                onSubmit={handleAddMoment}
                className="rounded-2xl bg-slate-950/45 border border-pink-400/20 p-4 sm:p-5 mb-7 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Moment title..."
                  value={momentForm.title}
                  onChange={(e) => setMomentForm({ ...momentForm, title: e.target.value })}
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400"
                />
                <input
                  type="date"
                  required
                  value={momentForm.date}
                  onChange={(e) => setMomentForm({ ...momentForm, date: e.target.value })}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 focus:outline-none focus:border-pink-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-pink-500/85 hover:bg-pink-500 text-white text-sm font-medium transition-colors shadow-lg shadow-pink-500/20"
                >
                  Save Moment
                </button>
                <input
                  type="url"
                  placeholder="Optional photo/video link (Drive, image URL, MP4, etc.)"
                  value={momentForm.link}
                  onChange={(e) => setMomentForm({ ...momentForm, link: e.target.value })}
                  className="sm:col-span-4 px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Write a short note about this memory..."
                  value={momentForm.note}
                  onChange={(e) => setMomentForm({ ...momentForm, note: e.target.value })}
                  className="sm:col-span-4 px-4 py-2.5 rounded-xl bg-white/5 border border-pink-300/25 text-sm text-pink-50 placeholder-pink-200/40 focus:outline-none focus:border-pink-400 resize-none"
                />
              </form>}

              {/* Timeline */}
              {sortedMoments.length === 0 ? (
                <p className="text-center text-sm text-pink-200/60 py-8">
                  No moments saved yet. Add your first memory above!
                </p>
              ) : (
                <div className="relative border-l border-pink-400/35 pl-6 ml-2 space-y-5">
                  {sortedMoments.map((m) => (
                    <div key={m.id} className="relative">
                      <span className="absolute -left-[31px] top-2 w-3.5 h-3.5 rounded-full bg-pink-400 border-2 border-slate-900 shadow-[0_0_12px_rgba(244,114,182,0.9)]" />
                      <div className="rounded-2xl bg-slate-950/45 border border-pink-400/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-xs text-pink-300/80 font-medium">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(m.date)}
                          </span>
                          <h3 className="text-lg sm:text-xl font-serif text-pink-50 mt-0.5">
                            {m.title}
                          </h3>
                          <p className="text-sm text-pink-200/80 mt-1.5 leading-relaxed">
                            {m.note}
                          </p>
                          {m.link && (
                            <div className="mt-3 max-w-xl">
                              <MediaPreview url={m.link} title={m.title} />
                            </div>
                          )}
                        </div>
                        {isAdmin && <button
                          onClick={() => handleDeleteMoment(m.id)}
                          aria-label="Delete moment"
                          className="self-start p-1.5 rounded-lg text-pink-300/50 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}