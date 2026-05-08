import './WinWinFleet.css';
import { useState, useEffect, useRef } from 'react';
import { db } from '../../../firebase';
import { 
  collection, addDoc, onSnapshot, query, orderBy, 
  doc, updateDoc, serverTimestamp 
} from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
import { 
  MapPin, Package, Coins, Navigation, 
  CheckCircle, Truck, Clock, User, X, Loader2, 
  ShieldCheck, Phone, MessageSquare, RefreshCcw, AlertTriangle, ArrowRight,
  Filter, ChevronDown, Search, Zap, Star, Route,
  ToggleLeft, ToggleRight, Crosshair, Target, ArrowUpRight,
  CircleDot, ArrowDown, Sparkles, BadgeCheck, Radio, Map
} from 'lucide-react';
import LoginModal from '../../components/shared/LoginModal/LoginModal';

/* ─── Egypt Governorates ─── */
const GOVERNORATES = [
  'All Governorates',
  'Cairo','Giza','Alexandria','Qalyubia','Sharqia',
  'Dakahlia','Gharbia','Monufia','Kafr El-Sheikh','Beheira',
  'Ismailia','Port Said','Suez','Damietta','North Sinai',
  'South Sinai','Matrouh','Fayoum','Beni Suef','Minya',
  'Asyut','Sohag','Qena','Luxor','Aswan','Red Sea','New Valley'
];

/* ─── Status config ─── */
const STATUS = {
  pending:     { label: 'Open',        color: '#f59e0b', bg: 'rgba(245,158,11,.12)',  icon: '🟡' },
  negotiating: { label: 'Negotiating', color: '#6366f1', bg: 'rgba(99,102,241,.12)', icon: '💬' },
  accepted:    { label: 'In Transit',  color: '#26bad4', bg: 'rgba(38,186,212,.12)', icon: '🚗' },
  completed:   { label: 'Delivered',   color: '#10b981', bg: 'rgba(16,185,129,.12)', icon: '✅' },
};

export default function WinWinFleet() {
  const { currentUser } = useAuth();
  const [requests, setRequests]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [mode, setMode]               = useState('requester'); // 'requester' | 'captain'
  const [activeTab, setActiveTab]     = useState('explore');

  /* Filters */
  const [filterGov, setFilterGov]     = useState('All Governorates');
  const [searchQ, setSearchQ]         = useState('');
  const [showFilter, setShowFilter]   = useState(false);

  /* Captain route */
  const [captainFrom, setCaptainFrom] = useState('');
  const [captainTo, setCaptainTo]     = useState('');

  /* Modals */
  const [showLoginModal, setShowLoginModal]   = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting]       = useState(false);
  const [actionModal, setActionModal]         = useState({ show:false, reqId:null, type:'', price:'' });
  const [captainPhone, setCaptainPhone]       = useState('');
  const [proposedPrice, setProposedPrice]     = useState('');

  /* Form */
  const [form, setForm] = useState({
    itemName:'', pickup:'', pickupGov:'Cairo',
    dropoff:'', dropoffGov:'Cairo', price:'', requesterPhone:''
  });

  /* Firestore live */
  useEffect(() => {
    const q = query(collection(db,'delivery_requests'), orderBy('createdAt','desc'));
    return onSnapshot(q, snap => {
      setRequests(snap.docs.map(d => ({ id:d.id, ...d.data() })));
      setLoading(false);
    });
  }, []);

  /* ── Filtered data ── */
  const getFiltered = () => {
    let data = requests;

    /* Tab filter */
    if (activeTab === 'explore')        data = data.filter(r => r.status === 'pending');
    else if (activeTab === 'my-req')    data = data.filter(r => r.requesterUid === currentUser?.uid);
    else if (activeTab === 'my-del')    data = data.filter(r => r.captainUid   === currentUser?.uid);

    /* Governorate filter */
    if (filterGov !== 'All Governorates')
      data = data.filter(r => r.pickupGov === filterGov || r.dropoffGov === filterGov);

    /* Route matching — captain mode */
    if (mode === 'captain' && activeTab === 'explore') {
      if (captainFrom) data = data.filter(r =>
        r.pickupGov?.toLowerCase().includes(captainFrom.toLowerCase()) ||
        r.pickup?.toLowerCase().includes(captainFrom.toLowerCase())
      );
      if (captainTo) data = data.filter(r =>
        r.dropoffGov?.toLowerCase().includes(captainTo.toLowerCase()) ||
        r.dropoff?.toLowerCase().includes(captainTo.toLowerCase())
      );
    }

    /* Search */
    if (searchQ) data = data.filter(r =>
      r.itemName?.toLowerCase().includes(searchQ.toLowerCase()) ||
      r.pickup?.toLowerCase().includes(searchQ.toLowerCase()) ||
      r.dropoff?.toLowerCase().includes(searchQ.toLowerCase())
    );

    return data;
  };

  const filtered = getFiltered();

  /* ── Actions ── */
  const handleCreate = async e => {
    e.preventDefault();
    if (!currentUser) return setShowLoginModal(true);
    setIsSubmitting(true);
    try {
      await addDoc(collection(db,'delivery_requests'), {
        requesterUid: currentUser.uid,
        requesterName: currentUser.displayName || currentUser.email.split('@')[0],
        requesterPhone: form.requesterPhone,
        itemName: form.itemName,
        pickup: form.pickup, pickupGov: form.pickupGov,
        dropoff: form.dropoff, dropoffGov: form.dropoffGov,
        price: Number(form.price),
        status: 'pending',
        captainUid:null, captainName:null, captainPhone:null, proposedPrice:null,
        createdAt: serverTimestamp()
      });
      setShowCreateModal(false);
      setForm({ itemName:'',pickup:'',pickupGov:'Cairo',dropoff:'',dropoffGov:'Cairo',price:'',requesterPhone:'' });
    } catch(err){ console.error(err); }
    finally { setIsSubmitting(false); }
  };

  const submitCaptainAction = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const upd = {
        captainUid: currentUser.uid,
        captainName: currentUser.displayName || currentUser.email.split('@')[0],
        captainPhone,
      };
      if (actionModal.type === 'accept') {
        upd.status = 'accepted'; upd.proposedPrice = null;
      } else {
        upd.status = 'negotiating'; upd.proposedPrice = Number(proposedPrice);
      }
      await updateDoc(doc(db,'delivery_requests',actionModal.reqId), upd);
      setActionModal({show:false,reqId:null,type:'',price:''});
      setCaptainPhone(''); setProposedPrice('');
    } catch(err){ console.error(err); }
    finally { setIsSubmitting(false); }
  };

  const acceptOffer  = id => updateDoc(doc(db,'delivery_requests',id),{ status:'accepted' });
  const declineOffer = id => updateDoc(doc(db,'delivery_requests',id),{
    status:'pending', captainUid:null, captainName:null, captainPhone:null, proposedPrice:null
  });
  const complete = id => updateDoc(doc(db,'delivery_requests',id),{ status:'completed' });

  const requireAuth = fn => currentUser ? fn() : setShowLoginModal(true);

  /* ── Stats ── */
  const openCount      = requests.filter(r=>r.status==='pending').length;
  const inTransitCount = requests.filter(r=>r.status==='accepted').length;
  const doneCount      = requests.filter(r=>r.status==='completed').length;

  return (
    <div className="fw">
      {showLoginModal && <LoginModal onClose={()=>setShowLoginModal(false)}/>}

      {/* ══════════════════════════════════════
          HERO — Uber-style dark command center
          ══════════════════════════════════════ */}
      <header className="fw-hero">
        {/* Animated bg lines */}
        <div className="fw-hero-lines">
          {[...Array(6)].map((_,i)=><div key={i} className="fw-line" style={{animationDelay:`${i*0.4}s`}}/>)}
        </div>

        <div className="fw-hero-inner">
          {/* Left: copy */}
          <div className="fw-hero-copy">
            <div className="fw-hero-chip">
              <Radio size={13}/> Live Network
            </div>
            <h1 className="fw-hero-h1">
              WinWin<br/>
              <span className="fw-hero-accent">Fleet</span>
            </h1>
            <p className="fw-hero-sub">
              Going somewhere? Earn by delivering.<br/>
              Need a package moved? Find a captain.
            </p>

            {/* Mode toggle */}
            <div className="fw-mode-toggle">
              <button
                className={`fw-mode-btn ${mode==='requester'?'active':''}`}
                onClick={()=>{ setMode('requester'); setActiveTab('explore'); }}
              >
                <Package size={16}/> I need delivery
              </button>
              <button
                className={`fw-mode-btn ${mode==='captain'?'active':''}`}
                onClick={()=>requireAuth(()=>{ setMode('captain'); setActiveTab('explore'); })}
              >
                <Truck size={16}/> I'm a captain
              </button>
            </div>

            <button
              className="fw-cta"
              onClick={()=>requireAuth(()=>setShowCreateModal(true))}
            >
              <Package size={18}/> Request delivery
              <span className="fw-cta-icon"><ArrowUpRight size={16}/></span>
            </button>
          </div>

          {/* Right: live stats */}
          <div className="fw-hero-stats">
            <div className="fw-stat-card">
              <div className="fw-stat-dot" style={{background:'#f59e0b'}}></div>
              <div className="fw-stat-num">{openCount}</div>
              <div className="fw-stat-lbl">Open Tasks</div>
            </div>
            <div className="fw-stat-card">
              <div className="fw-stat-dot" style={{background:'#26bad4'}}></div>
              <div className="fw-stat-num">{inTransitCount}</div>
              <div className="fw-stat-lbl">In Transit</div>
            </div>
            <div className="fw-stat-card">
              <div className="fw-stat-dot" style={{background:'#10b981'}}></div>
              <div className="fw-stat-num">{doneCount}</div>
              <div className="fw-stat-lbl">Delivered</div>
            </div>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════
          CAPTAIN ROUTE MATCHER (captain mode)
          ══════════════════════════════════════ */}
      {mode === 'captain' && (
        <div className="fw-route-matcher">
          <div className="fw-rm-inner">
            <div className="fw-rm-label">
              <Crosshair size={16}/> Your Route — Find tasks along your way
            </div>
            <div className="fw-rm-inputs">
              <div className="fw-rm-field">
                <div className="fw-rm-dot from"></div>
                <select value={captainFrom} onChange={e=>setCaptainFrom(e.target.value)}>
                  <option value="">From (any)</option>
                  {GOVERNORATES.slice(1).map(g=><option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="fw-rm-arrow"><ArrowRight size={16}/></div>
              <div className="fw-rm-field">
                <div className="fw-rm-dot to"></div>
                <select value={captainTo} onChange={e=>setCaptainTo(e.target.value)}>
                  <option value="">To (any)</option>
                  {GOVERNORATES.slice(1).map(g=><option key={g}>{g}</option>)}
                </select>
              </div>
              <button className="fw-rm-clear" onClick={()=>{setCaptainFrom('');setCaptainTo('');}}>
                <X size={14}/> Clear
              </button>
            </div>
            {(captainFrom||captainTo) && (
              <div className="fw-rm-result">
                <Sparkles size={13}/> Showing <strong>{filtered.length}</strong> tasks matching your route
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          CONTROLS BAR
          ══════════════════════════════════════ */}
      <div className="fw-controls">
        <div className="fw-controls-inner">

          {/* Tabs */}
          <div className="fw-tabs">
            {[
              { key:'explore',  icon:<Navigation size={15}/>,  label:'Explore' },
              { key:'my-req',   icon:<Package size={15}/>,     label:'My Requests' },
              { key:'my-del',   icon:<Truck size={15}/>,       label:'My Deliveries' },
            ].map(t=>(
              <button
                key={t.key}
                className={`fw-tab ${activeTab===t.key?'active':''}`}
                onClick={()=>requireAuth(()=>setActiveTab(t.key))}
              >
                {t.icon} {t.label}
                {t.key==='explore' && openCount>0 && (
                  <span className="fw-tab-badge">{openCount}</span>
                )}
              </button>
            ))}
          </div>

          {/* Search + Filter */}
          <div className="fw-search-area">
            <div className="fw-search-box">
              <Search size={15}/>
              <input
                placeholder="Search items, locations…"
                value={searchQ}
                onChange={e=>setSearchQ(e.target.value)}
              />
              {searchQ && <button onClick={()=>setSearchQ('')}><X size={13}/></button>}
            </div>

            <div className="fw-filter-wrap">
              <button className={`fw-filter-btn ${filterGov!=='All Governorates'?'active':''}`} onClick={()=>setShowFilter(!showFilter)}>
                <Filter size={14}/>
                {filterGov==='All Governorates' ? 'Filter' : filterGov}
                <ChevronDown size={13}/>
              </button>
              {showFilter && (
                <div className="fw-filter-drop">
                  <div className="fw-filter-head">Filter by Governorate</div>
                  {GOVERNORATES.map(g=>(
                    <button
                      key={g}
                      className={`fw-filter-opt ${filterGov===g?'active':''}`}
                      onClick={()=>{ setFilterGov(g); setShowFilter(false); }}
                    >
                      {filterGov===g && <CheckCircle size={13}/>} {g}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          CARDS GRID
          ══════════════════════════════════════ */}
      <div className="fw-body">
        <div className="fw-body-inner">

          {loading ? (
            <div className="fw-loader-wrap">
              {[...Array(6)].map((_,i)=>(
                <div key={i} className="fw-skel" style={{animationDelay:`${i*0.1}s`}}></div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="fw-empty">
              <div className="fw-empty-icon"><Truck size={40}/></div>
              <h3>No tasks found</h3>
              <p>
                {activeTab==='explore'
                  ? mode==='captain' && (captainFrom||captainTo)
                    ? "No packages match your route right now. Adjust your route or check back later."
                    : "No open delivery requests right now."
                  : "Nothing here yet."
                }
              </p>
              {activeTab==='explore' && (
                <button className="fw-empty-btn" onClick={()=>requireAuth(()=>setShowCreateModal(true))}>
                  <Package size={16}/> Create request
                </button>
              )}
            </div>
          ) : (
            <div className="fw-grid">
              {filtered.map(req => (
                <FleetCard
                  key={req.id} req={req}
                  currentUser={currentUser}
                  activeTab={activeTab} mode={mode}
                  onAccept={()=>requireAuth(()=>setActionModal({show:true,reqId:req.id,type:'accept',price:req.price}))}
                  onNegotiate={()=>requireAuth(()=>setActionModal({show:true,reqId:req.id,type:'negotiate',price:req.price}))}
                  onAcceptOffer={()=>acceptOffer(req.id)}
                  onDeclineOffer={()=>declineOffer(req.id)}
                  onComplete={()=>complete(req.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════
          MODAL — Create Request
          ══════════════════════════════════════ */}
      {showCreateModal && (
        <Modal onClose={()=>setShowCreateModal(false)} title="New Delivery Request">
          <form onSubmit={handleCreate} className="fm-body">
            <Field label="What needs to be delivered?" icon={<Package size={15}/>}>
              <input required placeholder="e.g. Laptop in a sealed box" value={form.itemName}
                onChange={e=>setForm({...form,itemName:e.target.value})}/>
            </Field>

            <div className="fm-route-section">
              <div className="fm-route-line">
                <div className="fm-route-dot from"></div>
                <div className="fm-route-track"></div>
                <div className="fm-route-dot to"></div>
              </div>
              <div className="fm-route-fields">
                <Field label="Pickup area">
                  <div className="fm-input-row">
                    <input required placeholder="Street / area name" value={form.pickup}
                      onChange={e=>setForm({...form,pickup:e.target.value})}/>
                    <select value={form.pickupGov} onChange={e=>setForm({...form,pickupGov:e.target.value})}>
                      {GOVERNORATES.slice(1).map(g=><option key={g}>{g}</option>)}
                    </select>
                  </div>
                </Field>
                <Field label="Dropoff area">
                  <div className="fm-input-row">
                    <input required placeholder="Street / area name" value={form.dropoff}
                      onChange={e=>setForm({...form,dropoff:e.target.value})}/>
                    <select value={form.dropoffGov} onChange={e=>setForm({...form,dropoffGov:e.target.value})}>
                      {GOVERNORATES.slice(1).map(g=><option key={g}>{g}</option>)}
                    </select>
                  </div>
                </Field>
              </div>
            </div>

            <div className="fm-row">
              <Field label="Reward (EGP)" icon={<Coins size={15}/>}>
                <input required type="number" min="10" placeholder="e.g. 60" value={form.price}
                  onChange={e=>setForm({...form,price:e.target.value})}/>
              </Field>
              <Field label="Your WhatsApp" icon={<Phone size={15}/>}>
                <input required type="tel" placeholder="01xxxxxxxxx" value={form.requesterPhone}
                  onChange={e=>setForm({...form,requesterPhone:e.target.value})}/>
              </Field>
            </div>

            <button type="submit" className="fm-submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={18} className="spin"/> : <><Zap size={18}/> Post Request</>}
            </button>
          </form>
        </Modal>
      )}

      {/* ══════════════════════════════════════
          MODAL — Captain Action
          ══════════════════════════════════════ */}
      {actionModal.show && (
        <Modal
          onClose={()=>setActionModal({show:false,reqId:null,type:'',price:''})}
          title={actionModal.type==='accept' ? '✅ Confirm Delivery' : '💬 Suggest a Price'}
          small
        >
          <form onSubmit={submitCaptainAction} className="fm-body">
            <div className="fm-captain-note">
              {actionModal.type==='accept'
                ? `You'll accept the delivery for ${actionModal.price} EGP. Your phone will be shared with the requester.`
                : `Original price: ${actionModal.price} EGP. Suggest a new price below.`
              }
            </div>
            <Field label="Your WhatsApp number" icon={<Phone size={15}/>}>
              <input required type="tel" placeholder="01xxxxxxxxx" value={captainPhone}
                onChange={e=>setCaptainPhone(e.target.value)}/>
            </Field>
            {actionModal.type==='negotiate' && (
              <Field label="Your price (EGP)" icon={<Coins size={15}/>}>
                <input required type="number" min="10" placeholder={`Was ${actionModal.price}`} value={proposedPrice}
                  onChange={e=>setProposedPrice(e.target.value)}/>
              </Field>
            )}
            <button type="submit" className="fm-submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={18} className="spin"/> : 'Confirm'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   FLEET CARD COMPONENT
   ══════════════════════════════════════════════════════════════ */
function FleetCard({ req, currentUser, activeTab, mode, onAccept, onNegotiate, onAcceptOffer, onDeclineOffer, onComplete }) {
  const st = STATUS[req.status] || STATUS.pending;
  const isOwner   = req.requesterUid === currentUser?.uid;
  const isCaptain = req.captainUid   === currentUser?.uid;
  const timeAgo   = req.createdAt?.seconds
    ? getTimeAgo(req.createdAt.seconds * 1000)
    : 'Just now';

  return (
    <div className={`fc ${req.status}`}>
      {/* Card top strip */}
      <div className="fc-strip" style={{background:st.color}}></div>

      {/* Header */}
      <div className="fc-top">
        <div className="fc-user-row">
          <div className="fc-av">
            {req.requesterName?.[0]?.toUpperCase() || <User size={14}/>}
          </div>
          <div>
            <div className="fc-user-name">{req.requesterName}</div>
            <div className="fc-time"><Clock size={11}/> {timeAgo}</div>
          </div>
        </div>
        <div className="fc-status-pill" style={{background:st.bg, color:st.color}}>
          {st.icon} {st.label}
        </div>
      </div>

      {/* Item */}
      <div className="fc-item">
        <Package size={15}/>
        <span>{req.itemName}</span>
      </div>

      {/* Route */}
      <div className="fc-route-block">
        <div className="fc-route-inner">
          <div className="fc-route-visual">
            <div className="fc-rdot from"></div>
            <div className="fc-rline"></div>
            <div className="fc-rdot to"></div>
          </div>
          <div className="fc-route-text">
            <div className="fc-loc">
              <span className="fc-loc-name">{req.pickup}</span>
              {req.pickupGov && <span className="fc-gov">{req.pickupGov}</span>}
            </div>
            <div className="fc-loc">
              <span className="fc-loc-name">{req.dropoff}</span>
              {req.dropoffGov && <span className="fc-gov">{req.dropoffGov}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="fc-price-block">
        <div className="fc-price-main">
          <Coins size={17} color="#f59e0b"/>
          <span className={`fc-price-num ${req.status==='negotiating'?'struck':''}`}>
            {req.price} <small>EGP</small>
          </span>
        </div>
        {req.status==='negotiating' && req.proposedPrice && (
          <div className="fc-price-new">
            <ArrowRight size={14}/> {req.proposedPrice} <small>EGP</small>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="fc-actions">

        {/* ─ Explore tab: captain buttons ─ */}
        {activeTab==='explore' && !isOwner && req.status==='pending' && (
          <div className="fc-btn-row">
            <button className="fc-btn primary" onClick={onAccept}>
              <CheckCircle size={15}/> Accept Deal
            </button>
            <button className="fc-btn secondary" onClick={onNegotiate}>
              <RefreshCcw size={15}/> Negotiate
            </button>
          </div>
        )}

        {/* ─ My Deliveries ─ */}
        {activeTab==='my-del' && isCaptain && (
          <>
            {req.status==='negotiating' && (
              <div className="fc-info-pill amber">
                <Clock size={14}/> Waiting for requester's response to your {req.proposedPrice} EGP offer
              </div>
            )}
            {req.status==='accepted' && (
              <>
                <div className="fc-contact-pair">
                  <a href={`https://wa.me/${req.requesterPhone}`} target="_blank" rel="noreferrer" className="fc-contact wa">
                    <MessageSquare size={14}/> WhatsApp
                  </a>
                  <a href={`tel:${req.requesterPhone}`} className="fc-contact call">
                    <Phone size={14}/> Call
                  </a>
                </div>
                <button className="fc-btn success full" onClick={onComplete}>
                  <CheckCircle size={15}/> Mark as Delivered
                </button>
              </>
            )}
            {req.status==='completed' && (
              <div className="fc-info-pill green"><CheckCircle size={14}/> Delivery completed</div>
            )}
          </>
        )}

        {/* ─ My Requests ─ */}
        {activeTab==='my-req' && isOwner && (
          <>
            {req.status==='negotiating' && (
              <div className="fc-negotiate-block">
                <div className="fc-info-pill blue">
                  <AlertTriangle size={14}/>
                  <strong>{req.captainName}</strong> offered {req.proposedPrice} EGP
                </div>
                <div className="fc-btn-row">
                  <button className="fc-btn primary" onClick={onAcceptOffer}>Accept</button>
                  <button className="fc-btn ghost" onClick={onDeclineOffer}>Decline</button>
                </div>
              </div>
            )}
            {req.status==='accepted' && (
              <>
                <div className="fc-captain-reveal">
                  <BadgeCheck size={15} color="#26bad4"/>
                  <span>Captain: <strong>{req.captainName}</strong></span>
                </div>
                <div className="fc-contact-pair">
                  <a href={`https://wa.me/${req.captainPhone}`} target="_blank" rel="noreferrer" className="fc-contact wa">
                    <MessageSquare size={14}/> Chat Captain
                  </a>
                  <a href={`tel:${req.captainPhone}`} className="fc-contact call">
                    <Phone size={14}/> Call
                  </a>
                </div>
              </>
            )}
            {req.status==='completed' && (
              <div className="fc-info-pill green"><CheckCircle size={14}/> Delivered successfully</div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

/* ── Sub-components ── */
function Modal({ children, onClose, title, small }) {
  return (
    <div className="fw-overlay" onClick={onClose}>
      <div className={`fw-modal ${small?'small':''}`} onClick={e=>e.stopPropagation()}>
        <div className="fw-modal-head">
          <h2>{title}</h2>
          <button className="fw-modal-x" onClick={onClose}><X size={18}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, icon, children }) {
  return (
    <div className="fm-field">
      <label>{icon && <span className="fm-lbl-icon">{icon}</span>}{label}</label>
      {children}
    </div>
  );
}

function getTimeAgo(ms) {
  const diff = Date.now() - ms;
  const m = Math.floor(diff/60000);
  if (m < 1)  return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m/60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h/24)}d ago`;
}