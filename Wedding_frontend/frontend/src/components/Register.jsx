import { useState } from "react";
import api from "../services/api";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phoneNumber: ""
  });
  
  const [isSuccess, setIsSuccess] = useState(false); 
  const [errorMessage, setErrorMessage] = useState(""); //to gdy mail jest np zajety
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage(""); // czyszczenie poprzednich błędów przed nową próbą
    try {
      await api.post("/Auth/register", formData);
      setIsSuccess(true); 
    } catch (error) {
      // treśc błędu do modala
      const msg = error.response?.data || "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.";
      setErrorMessage(msg);
    }
  };

  // suckes rejestracji
  if (isSuccess) {
    return (
      <div className="auth-container">
        <div style={{ textAlign: 'center' }}>
            <span className="success-icon">✓</span>
            <h2 style={{color: 'var(--success)', marginBottom: '10px'}}>Konto założone!</h2>
            <p style={{color: '#666', marginBottom: '20px'}}>
                Twoja rejestracja przebiegła pomyślnie. Możesz się teraz zalogować.
            </p>
            <Link to="/login">
                <button className="btn-success">Przejdź do logowania</button>
            </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <h2>Rejestracja</h2>
      <form onSubmit={handleRegister}>
        <div className="form-group">
            <input className="form-input" name="firstName" placeholder="Imię" onChange={handleChange} required />
        </div>
        <div className="form-group">
            <input className="form-input" name="lastName" placeholder="Nazwisko" onChange={handleChange} required />
        </div>
        <div className="form-group">
            <input className="form-input" name="email" type="email" placeholder="Email" onChange={handleChange} required />
        </div>
        <div className="form-group">
            <input className="form-input" name="password" type="password" placeholder="Hasło" onChange={handleChange} required />
        </div>
        <div className="form-group">
            <input className="form-input" name="phoneNumber" placeholder="Numer telefonu" onChange={handleChange} />
        </div>
        
        <button type="submit" style={{ width: "100%", marginTop: "10px" }}>
          Zarejestruj się
        </button>
      </form>

      {/* MODAL BŁĘDU (np. zajęty email) */}
      {errorMessage && (
        <div className="modal-overlay">
          <div className="modal-content">
            <span className="success-icon" style={{ color: "#c0392b", borderColor: "#c0392b" }}>⚠</span>
            <h3 style={{ marginTop: "10px" }}>Błąd rejestracji</h3>
            <p style={{ color: "#666", margin: "15px 0" }}>{errorMessage}</p>
            <div className="modal-actions">
              <button 
                className="btn-secondary" 
                onClick={() => setErrorMessage("")}
                style={{ width: "100%" }}
              >
                Rozumiem
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Register;