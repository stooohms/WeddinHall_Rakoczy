using System;
using System.Collections.Generic;

namespace WeddingHall.API.Models;

public partial class ReservationStatus
{
    public int Id { get; set; }

    public string Name { get; set; } = null!;

    public virtual ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
}
