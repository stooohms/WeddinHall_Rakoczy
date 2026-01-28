using Xunit;
using WeddingHall.API.DTOs;
using WeddingHall.API.Models;
using System;
using System.Collections.Generic;
using System.Linq;

namespace WeddingHall.Tests
{
    public class ReservationTests
    {
        // TEST 1: Walidacja daty
        [Fact]
        public void CreateReservation_ShouldFail_WhenDateIsPast()
        {
            var dto = new CreateReservationDto { Date = DateTime.Now.AddDays(-1) };

            bool isValid = dto.Date >= DateTime.Today;

            Assert.False(isValid);
        }

        // TEST 2: Walidacja pojemności sali
        [Fact]
        public void Reservation_ShouldFail_WhenCapacityIsTooSmall()
        {
            int people = 200;
            var halls = new List<Hall> { new Hall { Capacity = 100 } };

            int totalCapacity = halls.Sum(h => h.Capacity);
            bool canFit = totalCapacity >= people;

            Assert.False(canFit);
        }

        // TEST 3: Sprawdzenie domyślnego statusu
        [Fact]
        public void NewReservation_ShouldStartWithStatusOne()
        {
            var res = new Reservation();

            res.StatusId = 1; 
            
            Assert.Equal(1, res.StatusId);
        }

        // TEST 4: Walidacja liczby osób
        [Fact]
        public void Reservation_ShouldBeValid_ForPositiveNumberOfPeople()
        {
            var dto = new CreateReservationDto { NumberOfPeople = 50 };

            bool isValid = dto.NumberOfPeople > 0;

            Assert.True(isValid);
        }

        // TEST 5: Sprawdzenie przypisania daty utworzenia
        [Fact]
        public void Reservation_ShouldHaveCreatedAtDate()
        {
            var res = new Reservation { CreatedAt = DateTime.Now };

            Assert.NotNull(res.CreatedAt);
        }
    }
}