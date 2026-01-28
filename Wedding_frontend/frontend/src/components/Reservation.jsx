import { useEffect, useState } from "react";
import api from "../services/api";

function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reservationToDelete, setReservationToDelete] = useState(null);
  const role = localStorage.getItem("role");

  const fetchReservations = async () => {
    try {
      const response = await api.get("/Reservations");
      setReservations(response.data);
    } catch (err) {
      console.error("Błąd pobierania rezerwacji", err);
    }
  };

  useEffect(() => { fetchReservations(); }, []);

  const updateStatus = async (id, newStatusId) => {
    try {
      await api.patch(`/Reservations/${id}/status`, newStatusId, {
        headers: { 'Content-Type': 'application/json' }
      });
      fetchReservations();
    } catch (err) {
      alert("Błąd zmiany statusu: " + (err.response?.data || err.message));
    }
  };

  // funkcja otwierająca modal
  const confirmDelete = (id) => {
    setReservationToDelete(id);
    setShowDeleteModal(true);
  };

  // faktyczne usuwanie po kliknięciu w modalu
  const handleDelete = async () => {
    if (!reservationToDelete) return;
    try {
      await api.delete(`/Reservations/${reservationToDelete}`);
      fetchReservations();
    } catch (err) {
      alert("Nie udało się usunąć: " + (err.response?.data || "Błąd"));
    } finally {
      setShowDeleteModal(false);
      setReservationToDelete(null);
    }
  };

  const handleDownloadReport = async () => {
      try {
        const response = await api.get("/Reservations/report");
        downloadJson(response.data, "Raport");
      } catch (err) { alert("Błąd pobierania raportu"); }
  };

  const handleDownloadAudit = async () => {
      try {
        const response = await api.get("/AuditLogs");
        downloadJson(response.data, "AuditLogs");
      } catch (err) { alert("Błąd pobierania logów"); }
  };

  const downloadJson = (data, filenamePrefix) => {
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filenamePrefix}_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
  };

  const renderStatus = (statusId) => {
      if (statusId === 1) return <span className="status-badge status-new">Czeka na potwierdzenie</span>;
      if (statusId === 2) return <span className="status-badge status-confirmed">Zatwierdzona</span>;
      if (statusId === 3) return <span className="status-badge status-cancelled">Odrzucona</span>;
      return <span>{statusId}</span>;
  };

  return (
    <div style={{ padding: "2rem 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
        <h2 style={{margin: 0}}>{role === "Admin" ? "Panel Administratora" : "Moje Rezerwacje"}</h2>
        
        {role === "Admin" && (
            <div>
                <button onClick={handleDownloadReport} style={{ marginRight: "10px" }}>
                    Raport
                </button>
                <button onClick={handleDownloadAudit}>
                    Logi
                </button>
            </div>
        )}
      </div>

      <div className="table-container">
        <table className="styled-table">
          <thead>
            <tr>
              {role === "Admin" && <th>ID</th>}
              <th>Klient</th>
              <th>Kontakt</th>
              <th>Data imprezy</th>
              <th>Liczba Gości</th>
              <th>Status</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map(res => {
              const dateValue = res.date || res.reservationDate;
              return (
                <tr key={res.id}>
                  {role === "Admin" && <td>{res.id}</td>}
                  
                  <td style={{fontWeight: 'bold'}}>
                    {res.user ? `${res.user.firstName} ${res.user.lastName}` : "Brak danych"}
                  </td>
                  
                  <td style={{ fontSize: "0.9em", color: "#666" }}>
                    {res.user ? <div>{res.user.email}</div> : "-"}
                  </td>
                  
                  <td>
                    {dateValue ? new Date(dateValue).toLocaleDateString() : "-"}
                  </td>
                  
                  <td>{res.numberOfPeople}</td>
                  
                  <td>
                    {renderStatus(res.statusId)}
                  </td>
                  
                  <td>
                    {role === "Admin" && (
                      <>
                        {(res.statusId === 1 || res.statusId === 3) && (
                          <button 
                            className="action-btn btn-approve" 
                            title="Zatwierdź"
                            onClick={() => updateStatus(res.id, 2)}>✓</button>
                        )}
                        {(res.statusId === 1 || res.statusId === 2) && (
                          <button 
                            className="action-btn btn-reject" 
                            title="Anuluj"
                            onClick={() => updateStatus(res.id, 3)}>X</button>
                        )}
                      </>
                    )}
                    <button 
                        className="action-btn btn-delete" 
                        title="Usuń"
                        onClick={() => confirmDelete(res.id)}>🗑</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {reservations.length === 0 && <p style={{ textAlign: "center", padding: "20px", color: "#777" }}>Brak rezerwacji do wyświetlenia.</p>}
      </div>

      {/* MODAL POTWIERDZENIA USUNIĘCIA */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <span className="success-icon" style={{ color: "#c0392b" }}>⚠</span>
            <h3>Potwierdź usunięcie</h3>
            <p>Czy na pewno chcesz trwale usunąć tę rezerwację? Tej operacji nie można cofnąć.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowDeleteModal(false)}>
                Anuluj
              </button>
              <button className="btn-reject" style={{ padding: "0.6em 1.4em" }} onClick={handleDelete}>
                Usuń rezerwację
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reservations;