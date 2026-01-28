using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WeddingHall.API.DTOs;
using WeddingHall.API.Models;

namespace WeddingHall.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ReservationsController : ControllerBase
    {
        private readonly WeddingHallContext _context;

        public ReservationsController(WeddingHallContext context)
        {
            _context = context;
        }

        // Pomocnicza metoda, żeby nie powtarzać kodu wyciągania ID
        private int? GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            // Jeśli NameIdentifier nie jest liczbą, szukaj w UserId
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out _))
            {
                userIdClaim = User.FindFirst("UserId")?.Value;
            }

            if (int.TryParse(userIdClaim, out int id)) return id;
            return null;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Reservation>>> GetReservations()
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var isAdmin = User.IsInRole("Admin");

            if (isAdmin)
            {
                return await _context.Reservations
                    .Include(r => r.Halls)
                    .Include(r => r.User) 
                    .Include(r => r.Status)
                    .ToListAsync();
            }

            return await _context.Reservations
                .Where(r => r.UserId == userId)
                .Include(r => r.Halls)
                .Include(r => r.User)
                .Include(r => r.Status)
                .ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Reservation>> PostReservation(CreateReservationDto dto)
        {
            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized("Nie udało się zidentyfikować użytkownika.");

            if (dto.Date.Date < DateTime.Today)
                return BadRequest("Nie można rezerwować dat z przeszłości.");

            var hallUnavailable = await _context.Reservations
                .Where(r => r.Date.Date == dto.Date.Date && r.StatusId != 3)
                .AnyAsync(r => r.Halls.Any(h => dto.HallNames.Contains(h.Name)));

            if (hallUnavailable)
                return BadRequest("Jedna z sal jest już zajęta.");

            var halls = await _context.Halls.Where(h => dto.HallNames.Contains(h.Name)).ToListAsync();

            if (halls.Count == 0)
                return BadRequest("Nie znaleziono wybranych sal.");

            if (halls.Sum(h => h.Capacity) < dto.NumberOfPeople)
                return BadRequest("Zbyt mała pojemność sal.");

            var reservation = new Reservation
            {
                Date = dto.Date,
                NumberOfPeople = dto.NumberOfPeople,
                UserId = userId.Value,
                StatusId = 1,
                Halls = halls
            };

            _context.Reservations.Add(reservation);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Rezerwacja przeszła pomyślnie. Poczekaj na zatwierdzenie przez obsługę." });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReservation(int id)
        {
            // Rezerwacha + sala
            var reservation = await _context.Reservations
                .Include(r => r.Halls)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (reservation == null) return NotFound();

            var userId = GetCurrentUserId();
            if (userId == null) return Unauthorized();

            var isAdmin = User.IsInRole("Admin");

            if (reservation.UserId != userId && !isAdmin)
            {
                return Forbid();
            }

            reservation.Halls.Clear();

            await _context.SaveChangesAsync();

            _context.Reservations.Remove(reservation);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] int statusId)
        {
            var res = await _context.Reservations.FindAsync(id);
            if (res == null) return NotFound();

            res.StatusId = statusId;
            await _context.SaveChangesAsync();
            return Ok("Status zmieniony.");
        }

        [HttpGet("report")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetReservationReport()
        {

            var reportData = await _context.Reservations
                .Include(r => r.User)
                .Include(r => r.Halls)
                .Include(r => r.Status)
                .Select(r => new {
                    Id = r.Id,
                    Klient = r.User.FirstName + " " + r.User.LastName,
                    Email = r.User.Email,
                    DataWesela = r.Date,
                    LiczbaGosci = r.NumberOfPeople,
                    Sale = r.Halls.Select(h => h.Name).ToList(),
                    Status = r.Status.Name,
                    ZlożonoRezerwacje = r.CreatedAt
                })
                .OrderByDescending(r => r.DataWesela)
                .ToListAsync();

            return Ok(new
            {
                Tytul = "Raport Rezerwacji Sali Weselnej",
                DataGenerowania = DateTime.Now,
                IloscPozycji = reportData.Count,
                Wyniki = reportData
            });
        }
    }
    }
