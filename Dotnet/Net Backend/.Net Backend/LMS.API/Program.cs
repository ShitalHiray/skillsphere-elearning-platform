using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using LMS.API.Data;
using LMS.API.Services;
using LMS.API.Models;
using BCrypt.Net;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers(options =>
{
    // Configure to handle both JSON and form data
    options.SuppressAsyncSuffixInActionNames = false;
});

// Configure JSON serialization
builder.Services.Configure<Microsoft.AspNetCore.Mvc.JsonOptions>(options => 
{ 
    options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase; 
    options.JsonSerializerOptions.WriteIndented = true; 
});

// Configure form options for file uploads
builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 500 * 1024 * 1024; // 500MB limit
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartHeadersLengthLimit = int.MaxValue;
});

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "Skill Sphere E-Learning API",
        Version = "v1",
        Description = "API for Skill Sphere E-Learning Platform"
    });
});

// Add Entity Framework
builder.Services.AddDbContext<LMSDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(builder.Configuration["JwtSettings:SecretKey"]!)),
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["JwtSettings:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["JwtSettings:Audience"],
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// Add Authorization
builder.Services.AddAuthorization();

// Add CORS with improved configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSkillSphereFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()
              .WithExposedHeaders("Content-Disposition");
    });
});

// Add custom services
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<FileService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Skill Sphere API v1");
        c.RoutePrefix = "api-docs";
    });
}

// Use CORS - must be before UseAuthentication and UseAuthorization
app.UseCors("AllowSkillSphereFrontend");

// Ensure web root exists for static files
if (string.IsNullOrEmpty(app.Environment.WebRootPath))
{
    app.Environment.WebRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
}
Directory.CreateDirectory(app.Environment.WebRootPath);

// Use static files for uploaded content
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Create database and apply migrations
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<LMSDbContext>();
    context.Database.Migrate();
    
    // Seed sample data if database is empty
    await SeedSampleData(context);
}

app.Run();

// Sample data seeding method
async Task SeedSampleData(LMSDbContext context)
{
    // Only seed if no users exist
    if (await context.Users.AnyAsync())
        return;

    Console.WriteLine("Seeding sample data...");

    // Create sample admin
    var adminPassword = BCrypt.Net.BCrypt.HashPassword("password123");
    var sampleAdmin = new User
    {
        FirstName = "Admin",
        LastName = "User",
        Email = "admin@test.com",
        PasswordHash = adminPassword,
        Role = UserRole.Admin,
        IsActive = true,
        CreatedAt = DateTime.UtcNow
    };
    context.Users.Add(sampleAdmin);
    Console.WriteLine("Added admin user: admin@test.com");

    // Create sample instructor
    var instructorPassword = BCrypt.Net.BCrypt.HashPassword("password123");
    var sampleInstructor = new User
    {
        FirstName = "Test",
        LastName = "Instructor",
        Email = "instructor@test.com",
        PasswordHash = instructorPassword,
        Role = UserRole.Instructor,
        IsActive = true,
        CreatedAt = DateTime.UtcNow
    };
    context.Users.Add(sampleInstructor);
    Console.WriteLine("Added instructor user: instructor@test.com");

    // Create sample student
    var studentPassword = BCrypt.Net.BCrypt.HashPassword("password123");
    var sampleStudent = new User
    {
        FirstName = "Test",
        LastName = "Student",
        Email = "student@test.com",
        PasswordHash = studentPassword,
        Role = UserRole.Student,
        IsActive = true,
        CreatedAt = DateTime.UtcNow
    };
    context.Users.Add(sampleStudent);
    Console.WriteLine("Added student user: student@test.com");
    
    await context.SaveChangesAsync();
    Console.WriteLine("Sample data seeded successfully!");

    // Create sample course
    var sampleCourse = new Course
    {
        Title = "Introduction to Web Development",
        Description = "Learn the fundamentals of web development including HTML, CSS, and JavaScript. This comprehensive course covers everything you need to know to start building modern websites.",
        Price = 49.99m,
        IsPublished = true,
        InstructorId = sampleInstructor.Id,
        CreatedAt = DateTime.UtcNow,
        UpdatedAt = DateTime.UtcNow
    };
    context.Courses.Add(sampleCourse);
    await context.SaveChangesAsync();

    // Create sample content
    var sampleContent = new CourseContent
    {
        Title = "HTML Basics",
        Description = "Learn the fundamentals of HTML markup language",
        FileName = "html-basics.pdf",
        FilePath = "/uploads/html-basics.pdf",
        FileSize = 1024000,
        ContentType = ContentType.PDF,
        OrderIndex = 1,
        CourseId = sampleCourse.Id,
        CreatedAt = DateTime.UtcNow
    };
    context.CourseContents.Add(sampleContent);
    await context.SaveChangesAsync();

    // Create sample quiz
    var sampleQuiz = new Quiz
    {
        Title = "HTML Fundamentals Quiz",
        Description = "Test your knowledge of HTML basics",
        TimeLimitMinutes = 30,
        StartTime = DateTime.UtcNow,
        EndTime = DateTime.UtcNow.AddDays(30),
        IsActive = true,
        CourseId = sampleCourse.Id,
        CreatedAt = DateTime.UtcNow
    };
    context.Quizzes.Add(sampleQuiz);
    await context.SaveChangesAsync();

    // Create sample questions
    var questions = new List<Question>
    {
        new Question
        {
            Text = "What does HTML stand for?",
            QuizId = sampleQuiz.Id,
            CreatedAt = DateTime.UtcNow
        },
        new Question
        {
            Text = "Which tag is used to create a hyperlink?",
            QuizId = sampleQuiz.Id,
            CreatedAt = DateTime.UtcNow
        }
    };
    context.Questions.AddRange(questions);
    await context.SaveChangesAsync();

    // Create sample answers
    var answers = new List<QuestionOption>
    {
        new QuestionOption { Text = "HyperText Markup Language", IsCorrect = true, QuestionId = questions[0].Id },
        new QuestionOption { Text = "High Tech Modern Language", IsCorrect = false, QuestionId = questions[0].Id },
        new QuestionOption { Text = "Home Tool Markup Language", IsCorrect = false, QuestionId = questions[0].Id },
        new QuestionOption { Text = "Hyperlink and Text Markup Language", IsCorrect = false, QuestionId = questions[0].Id },
        
        new QuestionOption { Text = "<a>", IsCorrect = true, QuestionId = questions[1].Id },
        new QuestionOption { Text = "<link>", IsCorrect = false, QuestionId = questions[1].Id },
        new QuestionOption { Text = "<href>", IsCorrect = false, QuestionId = questions[1].Id },
        new QuestionOption { Text = "<url>", IsCorrect = false, QuestionId = questions[1].Id }
    };
    context.QuestionOptions.AddRange(answers);
    await context.SaveChangesAsync();

    Console.WriteLine("✅ Sample data seeded successfully!");
    Console.WriteLine("📧 Sample Admin Email: admin@skillsphere.com");
    Console.WriteLine("🔑 Sample Admin Password: admin123");
    Console.WriteLine("📧 Sample Instructor Email: instructor@skillsphere.com");
    Console.WriteLine("🔑 Sample Instructor Password: instructor123");
    Console.WriteLine("📧 Sample Student Email: student@skillsphere.com");
    Console.WriteLine("🔑 Sample Student Password: student123");
} 