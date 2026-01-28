using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using WeddingHall.API.Models;
using BCrypt.Net;

namespace WeddingHall.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly WeddingHallContext _context;
        private readonly IConfiguration _config;

        public AuthController(WeddingHallContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginModel login)
        {
            //Szukanir użytkownika po emailu
            var user = _context.Users.FirstOrDefault(u => u.Email == login.Email);

            //Sprawdzenie czy użytkownik istnieje i czy hasło pasuje
            if (user == null || !BCrypt.Net.BCrypt.Verify(login.Password, user.PasswordHash))
            {
                return Unauthorized("Błędny email lub hasło");
            }

            // Generowanie klucza do tokenu
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:SecretKey"]));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var roleName = user.RoleId == 1 ? "Admin" : "User";

            // Dane do tokenu
            var claims = new[] {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), 
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.FirstName ?? "Użytkownik"),
                new Claim(ClaimTypes.Role, roleName),
                new Claim("UserId", user.Id.ToString())
            };

            // Tworzenie tokenu
            var token = new JwtSecurityToken(
                _config["Jwt:Issuer"],
                _config["Jwt:Audience"],
                claims,
                expires: DateTime.Now.AddMinutes(120),
                signingCredentials: credentials);

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token)
            });
        }

        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterModel model)
        {
            
            if (_context.Users.Any(u => u.Email == model.Email))
            {
                return BadRequest("Użytkownik o takim adresie email już istnieje.");
            }

            var newUser = new User
            {
                Email = model.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(model.Password),
                FirstName = model.FirstName,
                LastName = model.LastName,
                RoleId = 2
            };

            _context.Users.Add(newUser);
            _context.SaveChanges();

            return Ok(new { message = "Rejestracja zakończona sukcesem!" });
        }
    }
}