using System.Collections.Generic;
namespace WeddingHall.API.DTOs
{
    public class CreateReservationDto
    {
        public DateTime Date { get; set; }
        public int NumberOfPeople { get; set; }
        public int UserId { get; set; }

        public List<string> HallNames { get; set; } = new();
    }
}

