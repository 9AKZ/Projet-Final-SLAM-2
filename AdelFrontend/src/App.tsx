import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { 
  Search, MapPin, Ticket, Loader2, Plus, User, LogOut, CheckCircle, Bell, WifiOff, Wifi 
} from 'lucide-react';

// --- CONFIGURATION ---
const API_URL = 'http://localhost:4000/api';
// Fallback data si le backend est éteint pour éviter l'écran noir
const DEMO_EVENTS = [
  { id: '1', title: 'Concert Privé (Mode Démo)', description: 'Le backend ne répond pas, voici un exemple.', location: 'Paris', price: '50', currency: '€', tags: ['music'] },
  { id: '2', title: 'Tech Summit (Mode Démo)', description: 'Vérifiez votre serveur sur le port 4000.', location: 'Lyon', price: '0', currency: '€', tags: ['tech'] }
];

// --- STYLES CYBER-LUXE ---
const styles = {
  container: { backgroundColor: '#020617', minHeight: '100vh', color: '#f8fafc', fontFamily: 'system-ui, sans-serif', paddingBottom: '50px' },
  nav: { padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(12px)', position: 'sticky' as const, top: 0, zIndex: 50, borderBottom: '1px solid #1e293b' },
  logo: { fontSize: '1.5rem', fontWeight: 800, background: 'linear-gradient(to right, #fff, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px', maxWidth: '1200px', margin: '40px auto', padding: '0 20px' },
  card: { backgroundColor: '#0f172a', borderRadius: '20px', overflow: 'hidden', border: '1px solid #1e293b', transition: 'transform 0.2s', position: 'relative' as const },
  btn: { padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', transition: '0.2s' },
  input: { width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid #334155', background: '#1e293b', color: 'white', marginBottom: '15px' },
  overlay: { position: 'fixed' as const, inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(5px)' }
};

function App() {
  // --- ETATS ---
  const [events, setEvents] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<'home' | 'auth' | 'create'>('home');
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState<'online' | 'offline'>('offline');
  const [notification, setNotification] = useState<string | null>(null);
  
  // Ref pour le socket pour éviter les re-renders
  const socketRef = useRef<Socket | null>(null);

  // --- 1. INITIALISATION ROBUSTE ---
  useEffect(() => {
    let isMounted = true;

    // A. Connexion Socket
    try {
      socketRef.current = io('http://localhost:4000', { 
        transports: ['websocket', 'polling'], // Fallback auto
        reconnectionAttempts: 3 
      });

      socketRef.current.on('connect', () => {
        if (isMounted) setBackendStatus('online');
        console.log("Socket connecté !");
      });

      socketRef.current.on('event:created', (newEvent: any) => {
        setEvents(prev => [newEvent, ...prev]);
        showNotif(`Nouvel évent : ${newEvent.title}`);
      });
    } catch (e) {
      console.warn("Socket impossible à initialiser (Backend probablement éteint)");
    }

    // B. Chargement des données (Avec Timeout de sécurité)
    const fetchData = async () => {
      try {
        // On se donne 2 secondes max pour charger, sinon mode démo
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject("Timeout"), 2000));
        const apiPromise = axios.get(`${API_URL}/events`);

        const res: any = await Promise.race([apiPromise, timeoutPromise]);
        
        if (isMounted) {
          setEvents(res.data.data || res.data.events || res.data);
          setBackendStatus('online');
          setLoading(false);
        }
      } catch (err) {
        console.error("Backend inaccessible, passage en mode secours.");
        if (isMounted) {
          setEvents(DEMO_EVENTS); // On affiche quand même quelque chose !
          setBackendStatus('offline');
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => { isMounted = false; socketRef.current?.disconnect(); };
  }, []);

  // --- UTILS ---
  const showNotif = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const getImg = (id: string) => `https://picsum.photos/seed/${id}/600/400`;

  // --- ACTIONS ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData);
    
    try {
      if (backendStatus === 'offline') throw new Error("Mode Hors Ligne");
      const res = await axios.post(`${API_URL}/auth/login`, data); // Adapte la route selon ton back
      setUser(res.data.user || { username: data.username || 'User', id: '1', registeredEvents: [] });
      setView('home');
      showNotif("Connexion réussie !");
    } catch (err) {
      // Fallback pour que tu puisses tester le front même sans back
      setUser({ username: (data.email as string).split('@')[0], id: '99', registeredEvents: [] });
      setView('home');
      showNotif("Mode Démo : Connecté localement");
    }
  };

  const handleRegister = (eventId: string) => {
    if (!user) return setView('auth');
    
    // Optimistic UI update (ça s'affiche tout de suite)
    const newEvents = [...(user.registeredEvents || []), eventId];
    setUser({ ...user, registeredEvents: newEvents });
    showNotif("Inscription validée !");

    // Tentative d'envoi au back
    if (backendStatus === 'online') {
      axios.post(`${API_URL}/events/register`, { userId: user.id, eventId })
        .catch(err => console.error("Erreur sync back", err));
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newEvent = {
      id: Date.now().toString(),
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      price: formData.get('price'),
      currency: '€'
    };

    setEvents([newEvent, ...events]);
    setView('home');
    showNotif("Événement créé !");
    
    if (backendStatus === 'online') {
      axios.post(`${API_URL}/events`, newEvent).catch(e => console.error(e));
    }
  };

  // --- RENDU ---
  
  // Ecran de chargement initial (Max 2 sec)
  if (loading) return (
    <div style={{...styles.container, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
      <Loader2 className="animate-spin" size={60} color="#818cf8" />
      <p style={{marginTop: 20, color: '#94a3b8'}}>Initialisation du système...</p>
    </div>
  );

  return (
    <div style={styles.container}>
      {/* NOTIFICATION FLOTTANTE */}
      {notification && (
        <div style={{position: 'fixed', bottom: 30, right: 30, background: '#818cf8', color: 'white', padding: '15px 25px', borderRadius: '12px', zIndex: 200, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>
          <Bell size={20}/> {notification}
        </div>
      )}

      {/* NAVBAR */}
      <nav style={styles.nav}>
        <div style={styles.logo} onClick={() => setView('home')}>ADEL<span style={{color: 'white'}}>EVENT</span></div>
        
        {/* Indicateur d'état du serveur */}
        <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem', color: backendStatus === 'online' ? '#4ade80' : '#f87171', background: 'rgba(0,0,0,0.3)', padding: '5px 10px', borderRadius: 20}}>
          {backendStatus === 'online' ? <Wifi size={14}/> : <WifiOff size={14}/>}
          {backendStatus === 'online' ? 'BACKEND CONNECTÉ' : 'MODE HORS LIGNE'}
        </div>

        <div style={{display: 'flex', gap: 15}}>
          {user ? (
            <>
              <button style={{...styles.btn, background: '#334155', color: 'white'}} onClick={() => setView('create')}><Plus size={16}/> Créer</button>
              <button style={{...styles.btn, background: 'transparent', color: '#cbd5e1', border: '1px solid #334155'}}><User size={16}/> {user.username}</button>
              <button style={{...styles.btn, background: 'transparent', color: '#f87171'}} onClick={() => setUser(null)}><LogOut size={16}/></button>
            </>
          ) : (
            <button style={{...styles.btn, background: '#818cf8', color: 'white'}} onClick={() => setView('auth')}>Connexion</button>
          )}
        </div>
      </nav>

      {/* VUE: AUTH */}
      {view === 'auth' && (
        <div style={styles.overlay}>
          <div style={{...styles.card, padding: 40, width: '100%', maxWidth: 400}}>
            <h2 style={{textAlign: 'center', marginBottom: 20}}>Bienvenue</h2>
            <form onSubmit={handleLogin}>
              <input name="email" placeholder="Email" style={styles.input} required />
              <input name="password" type="password" placeholder="Mot de passe" style={styles.input} required />
              <button type="submit" style={{...styles.btn, background: '#818cf8', color: 'white', width: '100%', justifyContent: 'center', marginTop: 10}}>Se connecter</button>
            </form>
            <button onClick={() => setView('home')} style={{marginTop: 20, background: 'none', border: 'none', color: '#94a3b8', width: '100%', cursor: 'pointer'}}>Annuler</button>
          </div>
        </div>
      )}

      {/* VUE: CREATE */}
      {view === 'create' && (
        <div style={styles.overlay}>
          <div style={{...styles.card, padding: 40, width: '100%', maxWidth: 500}}>
            <h2 style={{marginBottom: 20}}>Nouvel Événement</h2>
            <form onSubmit={handleCreate}>
              <input name="title" placeholder="Titre" style={styles.input} required />
              <input name="location" placeholder="Lieu" style={styles.input} required />
              <div style={{display: 'flex', gap: 10}}>
                <input name="price" type="number" placeholder="Prix" style={styles.input} required />
                <input name="date" type="date" style={styles.input} />
              </div>
              <textarea name="description" placeholder="Description..." style={{...styles.input, height: 100, fontFamily: 'inherit'}} required />
              <button type="submit" style={{...styles.btn, background: '#818cf8', color: 'white', width: '100%', justifyContent: 'center'}}>Publier</button>
            </form>
            <button onClick={() => setView('home')} style={{marginTop: 20, background: 'none', border: 'none', color: '#94a3b8', width: '100%', cursor: 'pointer'}}>Annuler</button>
          </div>
        </div>
      )}

      {/* VUE: HOME (GRID) */}
      <main style={styles.grid}>
        {events.map((event, i) => {
          const isRegistered = user?.registeredEvents?.includes(event.id);
          return (
            <div key={event.id || i} style={styles.card}>
              <div style={{height: 200, position: 'relative'}}>
                <img src={getImg(event.id || String(i))} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="cover" />
                <span style={{position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.7)', padding: '5px 10px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 'bold'}}>
                  {event.price === "0" ? 'GRATUIT' : `${event.price} €`}
                </span>
              </div>
              
              <div style={{padding: 20}}>
                <h3 style={{fontSize: '1.2rem', marginBottom: 5}}>{event.title}</h3>
                <div style={{display: 'flex', gap: 10, color: '#94a3b8', fontSize: '0.9rem', marginBottom: 15}}>
                  <span style={{display: 'flex', alignItems: 'center', gap: 5}}><MapPin size={14}/> {event.location}</span>
                </div>
                <p style={{color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: 20, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>
                  {event.description}
                </p>

                <button 
                  onClick={() => !isRegistered && handleRegister(event.id)}
                  style={{
                    ...styles.btn, 
                    width: '100%', justifyContent: 'center',
                    background: isRegistered ? 'rgba(34, 197, 94, 0.2)' : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                    color: isRegistered ? '#4ade80' : 'white',
                    border: isRegistered ? '1px solid #22c55e' : 'none',
                    cursor: isRegistered ? 'default' : 'pointer'
                  }}
                >
                  {isRegistered ? <><CheckCircle size={18}/> Inscrit</> : <><Ticket size={18}/> Réserver</>}
                </button>
              </div>
            </div>
          )
        })}
      </main>
    </div>
  );
}

export default App;p