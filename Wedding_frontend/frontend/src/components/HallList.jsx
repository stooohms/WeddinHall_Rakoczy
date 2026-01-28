import { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const UNIQUE_HALL_CONTENT = {
  "Sala Diamentowa": {
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800",
    description: "Elegancka sala z kryształowymi żyrandolami i szmaragdowymi akcentami, idealna na wystawne bale do 250 osób."
  },
  "Sala Szmaragdowa": {
    image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800",
    description: "Nowoczesne, jasne wnętrze z panoramicznymi oknami. Minimalizm połączony z luksusem dla wymagających par."
  },
  "Taras Widokowy": {
    image: "https://wa-uploads.profitroom.com/palacwidokowy/1120x600/16963337499903_img5902.jpg",
    description: "Nie ma nic lepszego niż przyjęcie z pięknymi widokami. Taras Widokowy to idealne miejsce dla par, którą chcą świętować w blasku słońca."
  },
};

function HallsList() {
  const [halls, setHalls] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHall, setSelectedHall] = useState(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingPeople, setBookingPeople] = useState("");
  const [dateError, setDateError] = useState("");
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Nowe stany dla modala błędu
  const [isErrorOpen, setIsErrorOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    api.get("/Halls")
       .then(res => setHalls(res.data))
       .catch(err => console.error(err));
  }, []);

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setBookingDate(selectedDate);
    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosen = new Date(selectedDate);
      if (chosen < today) {
        setDateError("Nie można rezerwować dat z przeszłości.");
      } else {
        setDateError("");
      }
    } else {
      setDateError("");
    }
  };

  const openBookingModal = (hall) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setIsAuthModalOpen(true);
      return;
    }

    setSelectedHall(hall);
    setBookingDate("");
    setBookingPeople("");
    setDateError("");
    setIsModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsModalOpen(false);
    setSelectedHall(null);
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (dateError) return;
    if (!bookingDate || !bookingPeople) return;

    const payload = {
      date: new Date(bookingDate).toISOString(),
      numberOfPeople: parseInt(bookingPeople),
      hallNames: [selectedHall.name.trim()] 
    };

    try {
      await api.post("/Reservations", payload);
      setIsModalOpen(false);
      setIsSuccessOpen(true);
    } catch (err) {
      // modal dla błędu
      const serverError = err.response?.data || "Wystąpił nieoczekiwany błąd.";
      setErrorMessage(serverError);
      setIsErrorOpen(true);
    }
  };

  return (
    <div style={{ padding: "2rem 0" }}>
      <h2 style={{ textAlign: "center", color: "var(--text-main)", fontSize: "2.5rem", marginBottom: "2rem", fontFamily: "var(--font-heading)" }}>
        Nasze Sale
      </h2>
      
      <div className="halls-grid">
        {halls.map((hall) => {
          const extraInfo = UNIQUE_HALL_CONTENT[hall.name] || {};
          return (
            <div key={hall.id} className="hall-card">
              <img 
                src={hall.imageUrl || extraInfo.image || "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=500"} 
                alt={hall.name} 
                style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "8px", marginBottom: "1rem" }}
              />
              <h3>{hall.name}</h3>
              <p style={{ fontSize: "0.95rem", color: "#555", marginBottom: "1rem", lineHeight: "1.5" }}>
                {hall.description || extraInfo.description || "Zapraszamy do naszej pięknej sali weselnej."}
              </p>
              <p style={{ color: "#7f8c8d", marginBottom: "1.5rem" }}>
                  Pojemność: <strong>{hall.capacity} osób</strong>
              </p>
              <button onClick={() => openBookingModal(hall)} style={{ width: "100%", marginTop: "auto" }}>
                Zarezerwuj teraz
              </button>
            </div>
          );
        })}
      </div>

      {/* MODAL DLA NIEZALOGOWANYCH */}
      {isAuthModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <span className="success-icon" style={{ color: "var(--primary)", borderColor: "var(--primary)" }}>i</span>
            <h3>Wymagane logowanie</h3>
            <p style={{ color: "#666", marginBottom: "20px" }}>
              Aby móc dokonać rezerwacji sali, musisz posiadać konto i być zalogowanym.
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setIsAuthModalOpen(false)}>Anuluj</button>
              <button onClick={() => navigate("/login")}>Zaloguj się</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FORMULARZA */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={(e) => { if(e.target.className === 'modal-overlay') closeBookingModal() }}>
          <div className="modal-content">
            <h3>Rezerwacja: {selectedHall?.name}</h3>
            <p style={{marginBottom: '20px', color: '#666'}}>Wybierz termin i liczbę gości.</p>
            <form onSubmit={submitBooking}>
              <div className="form-group" style={{ position: 'relative', marginBottom: '25px' }}>
                <label style={{display:'block', textAlign:'left', marginBottom:'5px', fontSize:'0.9rem'}}>Data imprezy:</label>
                <input 
                  type="date" 
                  className={`form-input ${dateError ? 'input-error' : ''}`} 
                  value={bookingDate}
                  onChange={handleDateChange}
                  required 
                />
                {dateError && (
                  <div className="inline-error-popup">
                    <span className="error-icon-small">!</span>
                    {dateError}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label style={{display:'block', textAlign:'left', marginBottom:'5px', fontSize:'0.9rem'}}>Liczba osób:</label>
                <input 
                  type="number" className="form-input" min="1" max={selectedHall?.capacity}
                  value={bookingPeople} onChange={(e) => setBookingPeople(e.target.value)} required 
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeBookingModal}>Anuluj</button>
                <button type="submit" disabled={!!dateError}>Zatwierdź</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SUKCESU */}
      {isSuccessOpen && (
        <div className="modal-overlay" onClick={() => setIsSuccessOpen(false)}>
          <div className="modal-content">
            <span className="success-icon">✓</span>
            <h3 style={{color: 'var(--success)'}}>Sukces!</h3>
            <p style={{color: '#555', marginBottom: '20px'}}>Twoja rezerwacja została złożona pomyślnie. Poczekaj na potwierdzenie rezerwacji przez administratora.</p>
            <button className="btn-success" onClick={() => setIsSuccessOpen(false)}>Rozumiem</button>
          </div>
        </div>
      )}

      {/* MODAL BŁĘDU */}
      {isErrorOpen && (
        <div className="modal-overlay" onClick={() => setIsErrorOpen(false)}>
          <div className="modal-content">
            <span className="success-icon" style={{ color: "#e74c3c", borderColor: "#e74c3c" }}>✕</span>
            <h3 style={{ color: "#e74c3c" }}>Błąd rezerwacji</h3>
            <p style={{ color: "#555", marginBottom: "20px" }}>Sala w danym dniu jest niedostępna. Spróbuj wybrać inny termin.</p>
            <button 
              style={{ backgroundColor: "#e74c3c", width: "100%", color: "white" }} 
              onClick={() => setIsErrorOpen(false)}
            >
              Zamknij
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default HallsList;