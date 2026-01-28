import { useState } from "react";
import api from "../services/api";
import { jwtDecode } from "jwt-decode";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/Auth/login", { email, password });
      const token = response.data.token;
      
      // zapisnaie tokenu
      localStorage.setItem("token", token);

      // dekodowanie tokenu
      const decoded = jwtDecode(token);
      const role = decoded["role"] || 
                   decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || 
                   "User";
      
      localStorage.setItem("role", role);

      // zaleznie od tego jaka jest rola takie jest przywitanie w panelu
      const displayName = (role === "Admin") ? "Adminie" : "Kliencie";
      localStorage.setItem("firstName", displayName);

      window.location.href = "/"; 
      
    } catch (error) {
      console.error("Błąd logowania:", error.response?.data);
      alert("Błąd logowania: " + (error.response?.data || "Błędne dane"));
    }
  };

  return (
    <div className="auth-container">
      <h2>Logowanie</h2>
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <input
            className="form-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <input
            className="form-input"
            type="password"
            placeholder="Hasło"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" style={{ width: "100%" }}>
          Zaloguj się
        </button>
      </form>
    </div>
  );
}

export default Login;