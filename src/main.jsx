import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';
import logo from './assets/manikanta-logo.svg';
import plantFallback from './assets/plant-fallback.svg';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001' : window.location.origin);
const availabilityOptions = ['All', 'Available', 'Limited Stock', 'Out of Stock'];

function api(path, options = {}) {
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers
    }
  }).then(async (response) => {
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || Object.values(body.errors || {})[0] || 'Request failed.');
    }
    if (response.status === 204) return null;
    return response.json();
  });
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [plants, setPlants] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [config, setConfig] = useState({ whatsappNumber: '' });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.wishlist || '[]'));
  const [adminToken, setAdminToken] = useState(() => localStorage.adminToken || '');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.wishlist = JSON.stringify(wishlist);
  }, [wishlist]);

  const loadPlants = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ search, category, availability });
      const data = await api(`/api/plants?${params}`);
      setPlants(data);
    } catch (err) {
      console.error('Failed to load plants:', err);
      setError('Unable to load our plant collection. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadPlants, 160);
    return () => clearTimeout(timer);
  }, [search, category, availability]);

  const reloadReviews = async () => {
    try {
      const data = await api('/api/reviews');
      setReviews(data);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    }
  };

  useEffect(() => {
    api('/api/config').then(setConfig).catch(err => console.error('Failed to load config:', err));
    reloadReviews();
  }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(plants.map((plant) => plant.category)))], [plants]);

  const openWhatsApp = (plant) => {
    const message = encodeURIComponent(
      `Hello, I am interested in ${plant.name} from Manikanta Nursery. Please share more details.`
    );
    window.open(`https://wa.me/${config.whatsappNumber || '918147109918'}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const toggleWishlist = (plantId) => {
    setWishlist((current) =>
      current.includes(plantId) ? current.filter((id) => id !== plantId) : [...current, plantId]
    );
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#fbfaf3] text-forest">
      {showSplash && <Splash />}
      <FloatingLeaves />
      <Nav 
        favoriteCount={wishlist.length} 
        isMenuOpen={isMenuOpen} 
        setIsMenuOpen={setIsMenuOpen} 
        setShowAdmin={setShowAdmin}
      />
      <MenuOverlay 
        isOpen={isMenuOpen} 
        setIsOpen={setIsMenuOpen} 
        setShowAdmin={setShowAdmin}
      />
      <main>
        <Hero />
        <PlantCollection
          plants={plants}
          loading={loading}
          categories={categories}
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          availability={availability}
          setAvailability={setAvailability}
          wishlist={wishlist}
          toggleWishlist={toggleWishlist}
          openWhatsApp={openWhatsApp}
        />
        <About />
        <Reviews reviews={reviews} reload={reloadReviews} />
        {showAdmin && (
          <AdminPanel 
            token={adminToken} 
            setToken={setAdminToken} 
            plants={plants} 
            categories={categories} 
            reload={loadPlants} 
            onClose={() => setShowAdmin(false)}
          />
        )}
        <Contact />
        {error && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-red-50 px-6 py-4 text-center font-bold text-red-700 shadow-xl border border-red-100 flex items-center gap-3">
            <span>⚠️</span> {error}
            <button onClick={() => loadPlants()} className="ml-4 rounded-full bg-red-700 px-4 py-1 text-white text-xs">Retry</button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Splash() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center bg-[radial-gradient(circle_at_center,#fffdf4_0%,#f1ead3_48%,#dfeccd_100%)]"
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0], scale: [1, 1, 1.04] }}
      transition={{ duration: 2.8, times: [0, 0.78, 1], ease: 'easeInOut' }}
    >
      <motion.div
        className="relative grid place-items-center"
        initial={{ opacity: 0, scale: 0.82, y: 22 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      >
        <motion.span
          className="absolute h-72 w-72 rounded-full bg-leaf-500/15 blur-2xl"
          animate={{ scale: [1, 1.16, 1], opacity: [0.45, 0.8, 0.45] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        />
        <img className="relative h-44 w-44 rounded-full drop-shadow-2xl sm:h-56 sm:w-56" src={logo} alt="Manikanta Nursery and Farm logo" />
        <motion.p
          className="mt-6 font-serif text-2xl font-bold text-forest sm:text-3xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
        >
          Manikanta Nursery and Farm
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

function FloatingLeaves() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {[12, 28, 44, 62, 78, 90].map((left, index) => (
        <span
          key={left}
          className="floating-leaf"
          style={{ left: `${left}%`, animationDelay: `${index * 1.2}s`, animationDuration: `${13 + index}s` }}
        />
      ))}
    </div>
  );
}

function Nav({ favoriteCount, isMenuOpen, setIsMenuOpen, setShowAdmin }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/70 bg-white/75 px-3 py-2 shadow-[0_18px_55px_rgba(22,74,39,0.12)] backdrop-blur-xl sm:px-5">
        <a href="#home" className="flex min-w-0 items-center gap-3" aria-label="Manikanta Nursery home">
          <img className="h-12 w-12 shrink-0 rounded-full" src={logo} alt="Manikanta Nursery and Farm logo" />
          <span className="truncate font-serif text-lg font-bold text-forest sm:text-xl">Manikanta Nursery</span>
        </a>
        
        <div className="flex items-center gap-3">
          <a href="#plants" className="rounded-full bg-forest px-4 py-2 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-leaf-700">
             {favoriteCount} ♥
          </a>
          
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-leaf-100 text-forest shadow-sm transition hover:bg-leaf-200"
            aria-label="Toggle menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {isMenuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </nav>
    </header>
  );
}

function MenuOverlay({ isOpen, setIsOpen, setShowAdmin }) {
  const links = [
    ['Home', '#home'],
    ['Plant Collection', '#plants'],
    ['About', '#about'],
    ['Contact', '#contact']
  ];

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed inset-0 z-[49] flex flex-col items-center justify-center bg-[#fbfaf3]/95 backdrop-blur-md"
    >
      <div className="flex flex-col gap-8 text-center">
        {links.map(([label, href]) => (
          <a 
            key={label} 
            href={href} 
            onClick={() => setIsOpen(false)}
            className="font-serif text-4xl font-bold text-forest hover:text-leaf-600 transition"
          >
            {label}
          </a>
        ))}
        <button 
          onClick={() => {
            setShowAdmin(true);
            setIsOpen(false);
            window.location.hash = 'admin';
          }}
          className="font-serif text-4xl font-bold text-leaf-700/60 hover:text-leaf-700 transition"
        >
          Admin Portal
        </button>
      </div>
      
      <button 
        onClick={() => setIsOpen(false)}
        className="absolute bottom-12 h-16 w-16 items-center justify-center rounded-full bg-forest text-white shadow-xl"
      >
        <svg className="mx-auto" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </motion.div>
  );
}

function Hero() {
  return (
    <section id="home" className="hero-bg relative grid min-h-screen place-items-center overflow-hidden px-4 pt-28">
      <div className="absolute inset-0 bg-gradient-to-br from-white/88 via-[#f7f1dc]/70 to-leaf-100/70" />
      <motion.div
        className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center"
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 2.35 }}
      >
        <img className="h-32 w-32 rounded-full shadow-2xl sm:h-44 sm:w-44" src={logo} alt="Manikanta Nursery and Farm logo" />
        <p className="mt-7 rounded-full border border-white/70 bg-white/55 px-5 py-2 text-sm font-black uppercase tracking-[0.22em] text-leaf-700 shadow-sm backdrop-blur">
          Chikmagalur grown greenery
        </p>
        <h1 className="mt-5 font-serif text-5xl font-bold leading-tight text-forest sm:text-7xl lg:text-8xl">
          Grow Nature with Manikanta Nursery and Farm
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-forest/75 sm:text-xl">
          Premium fruit, spice, farm, medicinal, and rare plants nurtured for healthy homes, estates, and gardens.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <motion.a whileHover={{ y: -5, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary" href="#plants">
            Explore Plants
          </motion.a>
          <motion.a 
            whileHover={{ y: -5, scale: 1.02 }} 
            whileTap={{ scale: 0.98 }} 
            className="btn-secondary" 
            href="https://wa.me/8147109918" 
            target="_blank" 
            rel="noreferrer"
          >
            Contact Admin
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}

function PlantCollection(props) {
  return (
    <section id="plants" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div className="section-heading" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <p>Plant Collection</p>
        <h2>Premium plants for gardens, farms, and balconies</h2>
      </motion.div>
      <div className="mt-8 grid gap-3 rounded-[2rem] border border-white/70 bg-white/55 p-3 shadow-soft backdrop-blur-xl md:grid-cols-[1fr_240px_210px]">
        <input className="field" placeholder="Search plants..." value={props.search} onChange={(e) => props.setSearch(e.target.value)} />
        <select className="field" value={props.category} onChange={(e) => props.setCategory(e.target.value)}>
          {props.categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="field" value={props.availability} onChange={(e) => props.setAvailability(e.target.value)}>
          {availabilityOptions.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {props.loading ? (
        <div className="grid min-h-80 place-items-center">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-leaf-100 border-t-forest" />
        </div>
      ) : (
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {props.plants.map((plant, index) => <PlantCard key={plant.id} index={index} plant={plant} {...props} />)}
        </div>
      )}
    </section>
  );
}

function PlantCard({ plant, index, wishlist, toggleWishlist, openWhatsApp }) {
  const isFavorite = wishlist.includes(plant.id);
  const imageUrl = plant.imageUrl?.startsWith('/uploads') ? `${API_URL}${plant.imageUrl}` : plant.imageUrl;

  return (
    <motion.article
      className="group overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/70 shadow-[0_18px_50px_rgba(25,78,45,0.10)] backdrop-blur-xl transition hover:-translate-y-2 hover:shadow-[0_26px_70px_rgba(25,78,45,0.18)]"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: Math.min(index * 0.025, 0.25) }}
    >
      <button className="block w-full text-left" onClick={() => openWhatsApp(plant)} aria-label={`Ask about ${plant.name} on WhatsApp`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
            src={imageUrl || plantFallback}
            alt={plant.name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = plantFallback;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest/35 via-transparent to-transparent" />
        </div>
      </button>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-leaf-600">{plant.category}</p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-forest">{plant.name}</h3>
          </div>
          <button
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl shadow-sm transition hover:scale-110 ${isFavorite ? 'bg-blossom text-red-700' : 'bg-white text-forest'}`}
            onClick={() => toggleWishlist(plant.id)}
            aria-label={isFavorite ? `Remove ${plant.name} from wishlist` : `Add ${plant.name} to wishlist`}
          >
            {isFavorite ? '♥' : '♡'}
          </button>
        </div>
        <p className="mt-3 min-h-20 text-sm leading-6 text-forest/70">{plant.description}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="rounded-full bg-beige px-3 py-1 text-xs font-black text-forest">{plant.availability}</span>
          <button className="whatsapp-btn" onClick={() => openWhatsApp(plant)} aria-label={`Contact on WhatsApp for ${plant.name}`}>
            WhatsApp
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function About() {
  const cards = [
    ['Estate-grown care', 'Plants are selected for Chikmagalur weather, home gardens, farms, and estate planting.'],
    ['Rare collections', 'Fruit, spice, aromatic, sacred, and farm plants are curated for collectors and growers.'],
    ['Guided buying', 'Customers can ask about care, sunlight, soil, and availability directly on WhatsApp.']
  ];

  return (
    <section id="about" className="leaf-panel relative z-10 py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="overflow-hidden rounded-[2rem] shadow-soft">
          <img
            className="h-full min-h-[420px] w-full object-cover"
            src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1200&q=80"
            alt="Green nursery plants"
            loading="lazy"
          />
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="self-center">
          <div className="section-heading text-left">
            <p>About Manikanta</p>
            <h2>Rooted in Chikmagalur, grown with patience</h2>
          </div>
          <p className="mt-5 text-lg leading-8 text-forest/75">
            Manikanta Nursery and Farm brings together practical farm knowledge and a love for rare greenery. The nursery focuses on healthy saplings, honest guidance, and plants that feel at home in real gardens, balconies, estates, and farm landscapes.
          </p>
          <div className="mt-7 grid gap-4">
            {cards.map(([title, text]) => (
              <div key={title} className="rounded-[1.5rem] border border-white/75 bg-white/65 p-5 shadow-sm backdrop-blur">
                <h3 className="font-serif text-2xl font-bold text-forest">{title}</h3>
                <p className="mt-2 leading-7 text-forest/70">{text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Reviews({ reviews, reload }) {
  const [form, setForm] = useState({ name: '', rating: 5, text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const submitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api('/api/reviews', { method: 'POST', body: JSON.stringify(form) });
      setMsg('Review shared! Thank you.');
      setForm({ name: '', rating: 5, text: '' });
      reload();
    } catch (err) {
      setMsg(err.message);
    }
    setSubmitting(false);
  };

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="section-heading">
        <p>Customer Notes</p>
        <h2>Trusted by plant lovers</h2>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-2">
          {reviews.map((review) => (
            <motion.article 
              key={review.id || review.name + review.text} 
              whileHover={{ y: -6 }} 
              className="rounded-[1.5rem] border border-white/70 bg-white/65 p-6 shadow-soft backdrop-blur"
            >
              <p className="text-lg text-[#c09028]">{'★'.repeat(review.rating)}</p>
              <p className="mt-4 leading-7 text-forest/70">{review.text}</p>
              <p className="mt-4 font-black text-forest">{review.name}</p>
            </motion.article>
          ))}
        </div>

        <div className="self-start rounded-[2rem] border border-white/70 bg-white/75 p-7 shadow-soft backdrop-blur-xl">
          <h3 className="font-serif text-2xl font-bold text-forest">Share your experience</h3>
          <form className="mt-6 grid gap-4" onSubmit={submitReview}>
            <input 
              className="field" 
              placeholder="Your Name" 
              value={form.name} 
              onChange={(e) => setForm({ ...form, name: e.target.value })} 
              required 
            />
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-forest/70">Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setForm({ ...form, rating: num })}
                    className={`text-2xl transition ${form.rating >= num ? 'text-[#c09028]' : 'text-leaf-200'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <textarea 
              className="field min-h-32" 
              placeholder="What do you think about our plants?" 
              value={form.text} 
              onChange={(e) => setForm({ ...form, text: e.target.value })} 
              required 
            />
            <button className="btn-primary" disabled={submitting}>
              {submitting ? 'Sharing...' : 'Post Review'}
            </button>
            {msg && <p className="text-center text-sm font-bold text-forest/70">{msg}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}

function AdminPanel({ token, setToken, plants, categories, reload, onClose }) {
  const [login, setLogin] = useState({ username: '', password: '' });
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const emptyPlant = { name: '', category: 'Fruit Plants', description: '', price: '', availability: 'Available', imageUrl: '' };
  const [form, setForm] = useState(emptyPlant);
  const loggedIn = Boolean(token);

  const loginAdmin = async (event) => {
    event.preventDefault();
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify(login) });
      localStorage.adminToken = data.token;
      setToken(data.token);
      setMessage('Admin login successful.');
    } catch (error) {
      setMessage(error.message);
    }
  };

  const submitPlant = async (event) => {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    try {
      await api(editing ? `/api/plants/${editing}` : '/api/plants', { method: editing ? 'PUT' : 'POST', token, body });
      setMessage(editing ? 'Plant updated.' : 'Plant added.');
      setEditing(null);
      setForm(emptyPlant);
      event.currentTarget.reset();
      reload();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editPlant = (plant) => {
    setEditing(plant.id);
    setForm(plant);
    window.location.hash = 'admin';
  };

  const deletePlant = async (id) => {
    if (!confirm('Delete this plant?')) return;
    await api(`/api/plants/${id}`, { method: 'DELETE', token });
    reload();
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setToken('');
    setMessage('Logged out.');
  };

  return (
    <section id="admin" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="section-heading">
        <p>Admin Login</p>
        <h2>Secure plant management</h2>
      </div>
      {!loggedIn ? (
        <form className="mx-auto mt-8 grid max-w-md gap-4 rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-soft backdrop-blur" onSubmit={loginAdmin}>
          <input className="field" placeholder="Username" value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} />
          <input className="field" placeholder="Password" type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
          <button className="btn-primary">Login</button>
          {message && <p className="font-bold text-forest/75">{message}</p>}
        </form>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
          <form className="grid gap-4 rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-soft backdrop-blur" onSubmit={submitPlant}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-serif text-2xl font-bold">{editing ? 'Edit plant' : 'Add plant'}</h3>
              <button type="button" className="rounded-full bg-forest px-4 py-2 text-sm font-black text-white" onClick={logout}>Logout</button>
            </div>
            <input name="name" className="field" placeholder="Plant name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select name="category" className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.filter((item) => item !== 'All').map((item) => <option key={item}>{item}</option>)}
            </select>
            <textarea name="description" className="field min-h-28" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input name="price" className="field" placeholder="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <select name="availability" className="field" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
              {availabilityOptions.filter((item) => item !== 'All').map((item) => <option key={item}>{item}</option>)}
            </select>
            <input name="imageUrl" type="hidden" value={form.imageUrl || ''} readOnly />
            <input name="image" className="field file:mr-4 file:rounded-full file:border-0 file:bg-forest file:px-4 file:py-2 file:font-bold file:text-white" type="file" accept="image/*" />
            <button className="btn-primary">{editing ? 'Update Plant' : 'Add Plant'}</button>
            {message && <p className="font-bold text-forest/75">{message}</p>}
          </form>
          <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/70 shadow-soft backdrop-blur">
            <div className="max-h-[650px] overflow-auto">
              {plants.map((plant) => (
                <div key={plant.id} className="grid gap-3 border-b border-leaf-100/80 p-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-serif text-xl font-bold">{plant.name}</p>
                    <p className="text-sm font-semibold text-forest/65">{plant.category} · Rs. {plant.price} · {plant.availability}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-full bg-beige px-4 py-2 font-bold text-forest" onClick={() => editPlant(plant)}>Edit</button>
                    <button className="rounded-full bg-red-100 px-4 py-2 font-bold text-red-700" onClick={() => deletePlant(plant.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', message: '' });

  const submit = async (event) => {
    event.preventDefault();
    setStatus('Sending...');
    try {
      const response = await api('/api/contact', { method: 'POST', body: JSON.stringify(form) });
      setStatus(response.message);
      setForm({ name: '', phone: '', message: '' });
    } catch (error) {
      setStatus(error.message);
    }
  };

  return (
    <section id="contact" className="relative z-10 py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1fr] lg:px-8">
        <div>
          <div className="section-heading text-left">
            <p>Contact</p>
            <h2>Visit or message Manikanta Nursery</h2>
          </div>
          <p className="mt-5 text-lg leading-8 text-forest/75">
            Reach out for plant availability, farm orders, care guidance, and Chikmagalur nursery visits.
          </p>
          <a className="mt-7 inline-flex rounded-full bg-[#25d366] px-6 py-3 font-black text-white shadow-lg transition hover:-translate-y-1" href="https://wa.me/8147109918" target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
        <div className="grid gap-5">
          <form className="grid gap-4 rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-soft backdrop-blur" onSubmit={submit}>
            <input className="field" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="field" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <textarea className="field min-h-32" placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <button className="btn-primary">Send Message</button>
            {status && <p className="font-bold text-forest/75">{status}</p>}
          </form>
          <a 
            href="https://www.google.com/maps/search/?api=1&query=Manikanta%20Nursery%2C%20Balehalli%2C%20Chikmagalur" 
            target="_blank" 
            rel="noreferrer"
            className="block h-72 w-full overflow-hidden rounded-[2rem] shadow-soft transition hover:scale-[1.01]"
          >
            <iframe
              className="h-full w-full border-0 pointer-events-none"
              title="Manikanta Nursery Chikmagalur map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.google.com/maps?q=Manikanta%20Nursery%2C%20Balehalli%2C%20Chikmagalur&output=embed"
            />
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/70 bg-forest px-4 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-3 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <img className="h-20 w-20 rounded-full bg-white" src={logo} alt="Manikanta Nursery and Farm logo" />
            <p className="mt-4 font-serif text-2xl font-bold font-title">Manikanta Nursery and Farm</p>
            <p className="mt-2 text-sm text-white/70">Premium plants for greener living in Chikmagalur.</p>
          </div>
          
          <div>
            <h4 className="font-serif text-xl font-bold mb-4">Collection & Support</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>Fruit & Spice Plants</li>
              <li>Rare Estate Collections</li>
              <li>Guided Planting Support</li>
              <li>Aromatic & Sacred Plants</li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xl font-bold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center justify-center md:justify-start gap-2">
                <span>📞</span> +91 81471 09918
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2">
                <span>✉️</span> manikantanurserybalehalli@gmail.com
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2">
                <span>📍</span> Balehalli, Chikmagalur, Karnataka
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-white/10 text-center text-xs text-white/40 tracking-widest uppercase font-black">
          Nurturing Nature · Harvesting Hope
        </div>
      </div>
    </footer>
  );
}

createRoot(document.getElementById('root')).render(<App />);
