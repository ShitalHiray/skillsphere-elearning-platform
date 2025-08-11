using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using LMS.API.Data;
using LMS.API.DTOs;
using LMS.API.Models;
using LMS.API.Services;
using BCrypt.Net;
using System.Security.Claims;

namespace LMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly LMSDbContext _context;
        private readonly JwtService _jwtService;

        public AuthController(LMSDbContext context, JwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        [HttpPost("register")]
        public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
        {
            // Check if user already exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                return BadRequest(new { message = "User with this email already exists" });
            }

            // Hash password
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

            // Create user
            var user = new User
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                PasswordHash = passwordHash,
                Role = request.Role
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Generate token
            var token = _jwtService.GenerateToken(user);

            return Ok(new AuthResponse
            {
                Token = token,
                User = new UserDto
                {
                    Id = user.Id,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    Role = user.Role,
                    IsActive = user.IsActive,
                    CreatedAt = user.CreatedAt
                },
                ExpiresAt = DateTime.UtcNow.AddHours(24)
            });
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
        {
            Console.WriteLine($"=== Login Attempt ===");
            Console.WriteLine($"Email: {request.Email}");
            Console.WriteLine($"Request received at: {DateTime.UtcNow}");
            
            try
            {
                // Find user
                var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
                Console.WriteLine($"User found: {user?.Id} - {user?.Email} - {user?.Role}");

                if (user == null)
                {
                    Console.WriteLine("User not found");
                    return BadRequest(new { message = "Invalid email or password" });
                }

                if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                {
                    Console.WriteLine("Password verification failed");
                    return BadRequest(new { message = "Invalid email or password" });
                }

                if (!user.IsActive)
                {
                    Console.WriteLine("User account is deactivated");
                    return BadRequest(new { message = "Account is deactivated" });
                }

                // Update last login
                user.LastLoginAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                Console.WriteLine("Last login updated");

                // Generate token
                var token = _jwtService.GenerateToken(user);
                Console.WriteLine($"Token generated: {token.Substring(0, Math.Min(20, token.Length))}...");

                var userDto = new UserDto
                {
                    Id = user.Id,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Email = user.Email,
                    Role = user.Role,
                    IsActive = user.IsActive,
                    CreatedAt = user.CreatedAt
                };

                Console.WriteLine($"UserDto created:");
                Console.WriteLine($"  ID: {userDto.Id}");
                Console.WriteLine($"  Name: {userDto.FirstName} {userDto.LastName}");
                Console.WriteLine($"  Email: {userDto.Email}");
                Console.WriteLine($"  Role: {userDto.Role}");
                Console.WriteLine($"  IsActive: {userDto.IsActive}");

                var authResponse = new AuthResponse
                {
                    Token = token,
                    User = userDto,
                    ExpiresAt = DateTime.UtcNow.AddHours(24)
                };

                Console.WriteLine($"AuthResponse created:");
                Console.WriteLine($"  Token: {authResponse.Token.Substring(0, Math.Min(20, authResponse.Token.Length))}...");
                Console.WriteLine($"  User: {authResponse.User?.Id} - {authResponse.User?.FirstName} {authResponse.User?.LastName}");
                Console.WriteLine($"  ExpiresAt: {authResponse.ExpiresAt}");
                Console.WriteLine("=== Login Successful ===");

                // Serialize to JSON to check what's being sent
                var jsonResponse = System.Text.Json.JsonSerializer.Serialize(authResponse, new System.Text.Json.JsonSerializerOptions
                {
                    WriteIndented = true,
                    PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase
                });
                Console.WriteLine($"JSON Response: {jsonResponse}");

                return Ok(authResponse);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in Login: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                Console.WriteLine("=== Login Failed ===");
                return StatusCode(500, new { message = "An error occurred during login", details = ex.Message });
            }
        }

        [HttpGet("check-users")]
        public async Task<ActionResult<object>> CheckUsers()
        {
            var userCount = await _context.Users.CountAsync();
            var users = await _context.Users.Select(u => new { u.Id, u.Email, u.Role, u.IsActive }).ToListAsync();
            
            return Ok(new { 
                userCount, 
                users,
                message = userCount == 0 ? "No users found in database" : $"{userCount} users found"
            });
        }

        [HttpGet("test-db")]
        public async Task<ActionResult<object>> TestDatabase()
        {
            try
            {
                var userCount = await _context.Users.CountAsync();
                return Ok(new { 
                    success = true, 
                    userCount,
                    message = "Database connection successful",
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                return Ok(new { 
                    success = false, 
                    error = ex.Message,
                    message = "Database connection failed",
                    timestamp = DateTime.UtcNow
                });
            }
        }

        [HttpGet("test-login")]
        public async Task<ActionResult<object>> TestLogin()
        {
            try
            {
                Console.WriteLine("=== Test Login Endpoint ===");
                
                var userCount = await _context.Users.CountAsync();
                Console.WriteLine($"Total users in database: {userCount}");
                
                if (userCount == 0)
                {
                    return Ok(new { 
                        message = "No users found in database",
                        userCount = 0,
                        suggestion = "Please run the database seeding or create a test user"
                    });
                }
                
                var users = await _context.Users
                    .Select(u => new { 
                        u.Id, 
                        u.Email, 
                        u.FirstName,
                        u.LastName,
                        u.Role, 
                        u.IsActive,
                        u.CreatedAt
                    })
                    .ToListAsync();
                
                Console.WriteLine("Users found:");
                foreach (var user in users)
                {
                    Console.WriteLine($"  ID: {user.Id}, Email: {user.Email}, Name: {user.FirstName} {user.LastName}, Role: {user.Role}, Active: {user.IsActive}");
                }
                
                return Ok(new { 
                    message = $"{userCount} users found in database",
                    userCount,
                    users,
                    testCredentials = users.Select(u => new {
                        email = u.Email,
                        role = u.Role,
                        isActive = u.IsActive
                    }).ToList()
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in TestLogin: {ex.Message}");
                return StatusCode(500, new { 
                    message = "Error checking database", 
                    error = ex.Message 
                });
            }
        }

        [Authorize]
        [HttpPut("profile")]
        public async Task<ActionResult<UserDto>> UpdateProfile(UpdateProfileRequest request)
        {
            Console.WriteLine("UpdateProfile called with request: " + System.Text.Json.JsonSerializer.Serialize(request));
            
            // Get user ID from JWT token
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            Console.WriteLine($"User ID from token: {userId}");
            
            if (string.IsNullOrEmpty(userId) || !int.TryParse(userId, out int id))
            {
                Console.WriteLine("Invalid user ID from token");
                return Unauthorized(new { message = "Invalid token" });
            }

            // Find user
            var user = await _context.Users.FindAsync(id);
            Console.WriteLine($"User found: {user?.Id} - {user?.FirstName} {user?.LastName}");
            
            if (user == null)
            {
                Console.WriteLine("User not found in database");
                return NotFound(new { message = "User not found" });
            }

            // Check if email is being changed and if it already exists
            if (request.Email != user.Email && await _context.Users.AnyAsync(u => u.Email == request.Email))
            {
                return BadRequest(new { message = "Email already exists" });
            }

            // Update basic information
            user.FirstName = request.FirstName;
            user.LastName = request.LastName;
            user.Email = request.Email;
            user.UpdatedAt = DateTime.UtcNow;

            // Update password if provided
            if (!string.IsNullOrEmpty(request.NewPassword))
            {
                // Verify current password
                if (string.IsNullOrEmpty(request.CurrentPassword) || !BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
                {
                    return BadRequest(new { message = "Current password is incorrect" });
                }

                // Hash new password
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
            }

            await _context.SaveChangesAsync();

            return Ok(new UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                Role = user.Role,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            });
        }

        [HttpPost("seed-test-users")]
        public async Task<ActionResult<object>> SeedTestUsers()
        {
            try
            {
                Console.WriteLine("=== Seeding Test Users ===");
                
                // Check if users already exist
                var existingUsers = await _context.Users.CountAsync();
                if (existingUsers > 0)
                {
                    return Ok(new { 
                        message = $"Database already has {existingUsers} users. Skipping seeding.",
                        existingUsers,
                        suggestion = "Use existing users or clear database first"
                    });
                }

                // Create test admin
                var adminPassword = BCrypt.Net.BCrypt.HashPassword("password123");
                var admin = new User
                {
                    FirstName = "Admin",
                    LastName = "User",
                    Email = "admin@test.com",
                    PasswordHash = adminPassword,
                    Role = UserRole.Admin,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Users.Add(admin);

                // Create test instructor
                var instructorPassword = BCrypt.Net.BCrypt.HashPassword("password123");
                var instructor = new User
                {
                    FirstName = "Test",
                    LastName = "Instructor",
                    Email = "instructor@test.com",
                    PasswordHash = instructorPassword,
                    Role = UserRole.Instructor,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Users.Add(instructor);

                // Create test student
                var studentPassword = BCrypt.Net.BCrypt.HashPassword("password123");
                var student = new User
                {
                    FirstName = "Test",
                    LastName = "Student",
                    Email = "student@test.com",
                    PasswordHash = studentPassword,
                    Role = UserRole.Student,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Users.Add(student);

                await _context.SaveChangesAsync();

                Console.WriteLine("Test users created successfully!");

                return Ok(new { 
                    message = "Test users created successfully",
                    users = new[] {
                        new { email = "admin@test.com", role = "Admin", password = "password123" },
                        new { email = "instructor@test.com", role = "Instructor", password = "password123" },
                        new { email = "student@test.com", role = "Student", password = "password123" }
                    }
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in SeedTestUsers: {ex.Message}");
                return StatusCode(500, new { 
                    message = "Error creating test users", 
                    error = ex.Message 
                });
            }
        }

        [Authorize]
        [HttpGet("verify")]
        public ActionResult<object> VerifyToken()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
                var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

                Console.WriteLine($"=== Token Verification ===");
                Console.WriteLine($"User ID: {userId}");
                Console.WriteLine($"Email: {userEmail}");
                Console.WriteLine($"Role: {userRole}");

                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { message = "Invalid token - no user ID found" });
                }

                return Ok(new
                {
                    message = "Token is valid",
                    user = new
                    {
                        id = userId,
                        email = userEmail,
                        role = userRole
                    },
                    verifiedAt = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR in VerifyToken: {ex.Message}");
                return StatusCode(500, new { message = "Error verifying token", error = ex.Message });
            }
        }

        [HttpGet("test-simple")]
        public ActionResult<object> TestSimple()
        {
            Console.WriteLine("=== Test Simple Endpoint ===");
            
            var testResponse = new
            {
                message = "API is working",
                timestamp = DateTime.UtcNow,
                testUser = new
                {
                    id = 1,
                    firstName = "Test",
                    lastName = "User",
                    email = "test@example.com",
                    role = "Instructor"
                }
            };

            Console.WriteLine($"Test response: {System.Text.Json.JsonSerializer.Serialize(testResponse)}");
            return Ok(testResponse);
        }
    }
} 