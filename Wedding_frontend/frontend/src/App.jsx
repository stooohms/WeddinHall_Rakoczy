import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import Login from "./components/Login";
import HallsList from "./components/HallList";
import Reservations from "./components/Reservation";
import Register from "./components/Register";

function App() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const firstName = localStorage.getItem("firstName");

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const closeTimeoutRef = useRef(null);

  // Dane do slidera
  const slides = [
    {
      url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200",
      title: "Sala Diamentowa",
      desc: "Luksus, na który zasługujesz."
    },
    {
      url: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200",
      title: "Sala Szmaragodwa",
      desc: "Nowoczesnośc, minimalizm i klasa."
    },
    {
      url: "https://wa-uploads.profitroom.com/palacwidokowy/1120x600/16963337499903_img5902.jpg",
      title: "Taras Widokowy",
      desc: "Niezapomniane widoki."
    }
  ];

  // Auto-zmiana slajdów
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setIsProfileOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => setIsProfileOpen(false), 200);
  };

  const logout = () => {
    localStorage.clear();
    setIsProfileOpen(false);
    navigate("/login");
    window.location.reload();
  };

  return (
    <div className="app-container">
      <nav className="main-nav">
        <div className="nav-container">
          <div className="brand-logo">
            <Link to="/" onClick={() => setIsMenuOpen(false)}>WeddingHall<span>.pl</span></Link>
          </div>

          <button className="hamburger" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? "✕" : "☰"}
          </button>

          <div className={`nav-links ${isMenuOpen ? "nav-open" : ""}`}>
            <Link to="/" onClick={() => setIsMenuOpen(false)}>Strona główna</Link>
            <Link to="/halls" onClick={() => setIsMenuOpen(false)}>Nasze Sale</Link>

            {token && (
              <Link to="/reservations" className="nav-primary" onClick={() => setIsMenuOpen(false)}>
                {role === "Admin" ? "Panel Admina" : "Moje Rezerwacje"}
              </Link>
            )}

            <div
              className="nav-profile"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button className={`profile-btn ${isProfileOpen ? 'active' : ''}`}>
                {token ? `Cześć, ${firstName}` : "Profil"}
                <span className="arrow-icon"> ▼</span>
              </button>

              {isProfileOpen && (
                <div className="profile-dropdown">
                  {!token ? (
                    <>
                      <Link to="/login" onClick={() => {setIsProfileOpen(false); setIsMenuOpen(false);}}>Logowanie</Link>
                      <Link to="/register" onClick={() => {setIsProfileOpen(false); setIsMenuOpen(false);}}>Rejestracja</Link>
                    </>
                  ) : (
                    <button className="logout-btn" onClick={logout}>Wyloguj</button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={
            <>
              <div className="hero-section">
                <div className="hero-content">
                  <h1>Twoja wymarzona impreza zaczyna się w Wedding Hall</h1>
                  <p>Najpiękniejsze sale weselne w zasięgu ręki.</p>
                  <Link to="/halls"><button className="cta-btn">Nasza oferta</button></Link>
                </div>
              </div>

              <div className="app-wrapper">
                <section className="testimonials">
                  <h2>Co mówią o nas klienci?</h2>
                  <div className="testimonials-grid">
                    <div className="testimonial-card">
                      <p>"Wspaniała obsługa i przepiękna sala Diamentowa. Wszystko było dopięte na ostatni guzik! Jeśli ktoś zastanawia się nad wynajmem sali serdecznie polecamy Wedding Hall."</p>
                      <h4>- Ania i Tomasz</h4>
                    </div>
                    <div className="testimonial-card">
                      <p>"Proces rezerwacji był błyskawiczny. Wszystko przebiegło bez problemów. Taras widokowy zrobił na mnie i gościach ogromne wrażenie. Projekt ewidentnie zasługuje na dobrą ocenę ;p."</p>
                      <h4>- Ewelina z prośbą do Pani</h4>
                    </div>
                  </div>
                </section>


              
                {/* SLIDER*/}
                <section className="home-slider-section">
                   <div className="slider-wrapper">
                      {slides.map((s, idx) => (
                        <div key={idx} className={`home-slide ${idx === currentSlide ? 'active' : ''}`} style={{backgroundImage: `url(${s.url})`}}>
                          <div className="home-slide-info">
                             <h3>{s.title}</h3>
                             <p>{s.desc}</p>
                          </div>
                        </div>
                      ))}
                      <div className="home-slider-dots">
                        {slides.map((_, idx) => (
                          <div key={idx} className={`home-dot ${idx === currentSlide ? 'active' : ''}`} onClick={() => setCurrentSlide(idx)}></div>
                        ))}
                      </div>
                   </div>
                </section>

                {/*KONTAKT*/}
                <section className="home-contact-cta">
                   <div className="cta-box">
                      <h2>Masz pytania?</h2>
                      <p>Jesteśmy tutaj, aby pomóc Ci zorganizować przyjęcie życia!</p>
                      <div className="cta-contacts">
                        <div className="cta-item">
                           <span className="cta-icon"></span>
                           <a href="tel:+48123456789">+48 123 456 789</a>
                        </div>
                        <div className="cta-item">
                           <span className="cta-icon"></span>
                           <a href="mailto:kontakt@weddinghall.pl">kontakt@weddinghall.pl</a>
                        </div>
                      </div>
                   </div>
                </section>
              </div>
            </>
          } />
          <Route path="/login" element={<div className="app-wrapper"><Login /></div>} />
          <Route path="/register" element={<div className="app-wrapper"><Register /></div>} />
          <Route path="/halls" element={<div className="app-wrapper"><HallsList /></div>} />
          <Route path="/reservations" element={<div className="app-wrapper"><Reservations /></div>} />
        </Routes>
      </main>

      <footer className="main-footer">
        <p>&copy; Ewelina Rakoczy, informatyka rok III, MiTi2/L6</p>
      </footer>
    </div>
  );
}

export default App;