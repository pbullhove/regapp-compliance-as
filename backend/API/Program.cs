using System.Text;
using API.Application.Services;
using API.Configuration;
using API.Database;
using API.Infrastructure.Configuration;
using API.Infrastructure.Middleware;
using Azure.Identity;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Configure Azure Key Vault
var keyVaultUrl = builder.Configuration["KeyVault:Url"];
if (!string.IsNullOrEmpty(keyVaultUrl))
{
    try
    {
        var keyVaultUri = new Uri(keyVaultUrl);
        builder.Configuration.AddAzureKeyVault(keyVaultUri, new DefaultAzureCredential());
        builder.Logging.AddConsole();
        Console.WriteLine($"Successfully connected to Azure Key Vault: {keyVaultUrl}");
    }
    catch (Azure.Identity.CredentialUnavailableException ex)
    {
        Console.WriteLine(
            $"Warning: Could not connect to Azure Key Vault. Running without Key Vault configuration."
        );
        Console.WriteLine($"Reason: {ex.Message}");
        Console.WriteLine("This is expected when running locally without Azure credentials.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Warning: Error connecting to Azure Key Vault: {ex.Message}");
        Console.WriteLine("Continuing without Key Vault configuration.");
    }
}

builder.Logging.ClearProviders();
builder.Logging.AddConsole(); // TODO: should this be enabled ??
builder.Logging.SetMinimumLevel(LogLevel.Debug);

builder.Services.AddControllers();

builder
    .Services.AddOptions<JwtSettings>()
    .Bind(builder.Configuration.GetSection(JwtSettings.SectionName))
    .ValidateDataAnnotations();

builder
    .Services.AddOptions<AuthSettings>()
    .Bind(builder.Configuration.GetSection(AuthSettings.SectionName))
    .ValidateDataAnnotations();

// Configure EF Core to use PostgreSQL
builder.Services.AddDbContext<DataContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("postgres"))
);

// Register Application Services with Dependency Injection
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IHashingService, HashingService>();

// Configure CORS to enable frontend application to call this API
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "AllowFrontendApp",
        cors =>
        {
            cors.WithOrigins(
                    "http://localhost:3000",
                    "http://localhost:5173",
                    "http://localhost:5027",
                    "https://regapp-app.azurewebsites.net"
                )
                .AllowAnyMethod()
                .AllowAnyHeader()
                .AllowCredentials(); // Allow cookies for JWT token
        }
    );
});

var jwtSettings = builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>();

// TODO add some validation here to check your jwtSettings class

builder
    .Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false; // Set to true in production
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.ASCII.GetBytes(jwtSettings.SecretKey)
            )
        };

        // Enable the ability to read the token from a cookie
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (context.Request.Cookies.ContainsKey(jwtSettings.TokenName))
                    context.Token = context.Request.Cookies[jwtSettings.TokenName];
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddEndpointsApiExplorer();

// Configure Swagger
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "TodoApi", Version = "v1" });
});

var app = builder.Build();

// Seed the database
try
{
    using var scope = app.Services.CreateScope();
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<DataContext>();
    DatabaseSeeder.SeedData(context);
    Console.WriteLine("Database seeded successfully.");
}
catch (Npgsql.NpgsqlException ex)
{
    Console.WriteLine($"Warning: Could not connect to PostgreSQL database.");
    Console.WriteLine($"Reason: {ex.Message}");
    Console.WriteLine("The application will start but database operations will fail.");
    Console.WriteLine(
        "Common causes: Database is down, network issues, IP not whitelisted, or incorrect connection string."
    );
}
catch (TimeoutException ex)
{
    Console.WriteLine($"Warning: Database connection timed out.");
    Console.WriteLine($"Reason: {ex.Message}");
    Console.WriteLine("The application will start but database operations will fail.");
}
catch (Exception ex)
{
    Console.WriteLine($"Warning: Database initialization failed: {ex.GetType().Name}");
    Console.WriteLine($"Message: {ex.Message}");
    Console.WriteLine("The application will start but database operations will fail.");
}

app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<ValidationExceptionMiddleware>();

app.UseSwagger();
app.UseSwaggerUI();

// Use the CORS policy
app.UseCors("AllowFrontendApp");

app.UseHttpsRedirection();

// Configure the HTTP request pipeline.
app.UseAuthentication();
app.UseAuthorization();

// Redirect root to Swagger UI
app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

app.MapControllers();

app.Run();

// Denne har vi slik at integrasjonstestene kan spinne en versjon av Program.
public partial class Program { }
