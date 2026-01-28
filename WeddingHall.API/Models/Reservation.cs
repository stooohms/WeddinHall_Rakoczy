using System;
using System.Collections.Generic;

namespace WeddingHall.API.Models;

public partial class Reservation
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public int StatusId { get; set; }

    public DateTime Date { get; set; }

    public int NumberOfPeople { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual ReservationStatus Status { get; set; } = null!;

    public virtual User User { get; set; } = null!;

    public virtual ICollection<Hall> Halls { get; set; } = new List<Hall>();
}
