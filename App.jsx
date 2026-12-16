import React, { useState, useEffect } from 'react';
import './App.css';

const LIVE_STREAMS = [
  {
    id: 1,
    title: 'Travis Scott x Jordan 1 Low',
    host: '@SneakerVault_IN',
    viewers: 1248,
    bid: 4500,
    category: 'Sneakers',
    img: 'https://unsplash.com'
  },
  {
    id: 2,
    title: 'Vintage Seiko Chronograph',
    host: '@TimepieceClub',
    viewers: 842,
    bid: 3200,
    category: 'Watches',
    img: 'https://unsplash.com'
  },
  {
    id: 3,
    title: 'Sony WH-1000XM5 Drop',
    host: '@AudioGearLive',
    viewers: 615,
    bid: 2800,
    category: 'Tech',
    img: 'https://unsplash.com'
  },
  {
    id: 4,
    title: 'Streetwear Hoodie Box',
    host: '@HypeDropJaipur',
    viewers: 930,
    bid: 1900,
    category: 'Fashion',
    img: 'https://unsplash.com'
  }
];

export default function App() {
  const [tab, setTab] = useState('Home');
  const [category, setCategory] = useState('For You');
  const [activeStream, setActiveStream] = useState(null);
  const [currentBid, setCurrentBid] = useState(4500);
  const [leader, setLeader] = useState('@Aarav_M');
  const [timeLeft, setTimeLeft] = useState(25);
  const [chat, setChat] = useState([
    { user: '@Aarav_M', text: 'Placed opening bid ₹4,500!' },
    { user: '@Priya_K', text: 'Condition looks 10/10 🔥' }
  ]);

  useEffect(() => {
    if (!activeStream) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeStream]);

  const openRoom = (stream) => {
    setActiveStream(stream);
    setCurrentBid(stream.bid);
    setLeader('@Aarav_M');
    setTimeLeft(25);
  };

  const handleBid = () => {
    const nextBid = currentBid + 250;
    setCurrentBid(nextBid);
    setLeader('@Chandrika (You)');
    if (timeLeft < 10) setTimeLeft((t) => t + 10);
    setChat((prev) => [...prev, { user: '@Chandrika', text: `Bid ₹${nextBid.toLocaleString()}!` }]);
  };

  return (
    <div className="mobile-shell">
      {!activeStream ? (
        <>
          <div className="top-bar">
            <div className="brand-title">Bid<span>Tok</span>.live</div>
            <div className="search-pill">🔍 Search live shows...</div>
          </div>

          <div className="chips">
            {['For You', 'Sneakers', 'Watches', 'Tech', 'Fashion'].map((c) => (
              <button
                key={c}
                className={`chip ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="feed-grid">
            {LIVE_STREAMS.filter((s) => category === 'For You' || s.category === category).map((stream) => (
              <div key={stream.id} className="stream-card" onClick={() => openRoom(stream)}>
                <div
                  className="stream-thumb"
                  style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.8), transparent), url(${stream.img})` }}
                >
                  <span className="live-badge">LIVE • {stream.viewers}</span>
                  <span className="price-tag">₹{stream.bid.toLocaleString()}</span>
                </div>
                <div className="stream-info">
                  <div className="stream-title">{stream.title}</div>
                  <div className="stream-host">{stream.host}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="live-room">
          <div className="room-header">
            <button className="back-btn" onClick={() => setActiveStream(null)}>← Feed</button>
            <div className="viewer-pill">🔴 {activeStream.viewers} watching</div>
          </div>

          <div className="stage-showcase">
            <img src={activeStream.img} alt={activeStream.title} />
            <h2>{activeStream.title}</h2>
            <p style={{ color: '#9ca3af', fontSize: '13px', marginTop: '4px' }}>Hosted by {activeStream.host}</p>
          </div>

          <div>
            <div className="chat-feed">
              {chat.map((m, i) => (
                <div key={i} className="chat-msg">
                  <strong>{m.user}:</strong> {m.text}
                </div>
              ))}
            </div>

            <div className="auction-dock">
              <div className="bid-meta">
                <div>
                  <div style={{ fontSize: '11px', color: '#9ca3af' }}>HIGHEST BID • {leader}</div>
                  <div className="current-bid">₹{currentBid.toLocaleString()}</div>
                </div>
                <div className="timer-pill">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</div>
              </div>

              <button className="big-yellow-bid" onClick={handleBid}>
                ⚡ BID ₹{(currentBid + 250).toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="bottom-nav">
        {['Home', 'Browse', 'Sell', 'Activity', 'Profile'].map((item) => (
          <button
            key={item}
            className={`nav-item ${tab === item ? 'active' : ''}`}
            onClick={() => {
              setTab(item);
              setActiveStream(null);
            }}
          >
            <span>{item === 'Home' ? '🏠' : item === 'Browse' ? '🔥' : item === 'Sell' ? '➕' : item === 'Activity' ? '🔔' : '👤'}</span>
            <span>{item}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
