using API.Application.DTOs;
using API.Application.Entities;
using API.Configuration;
using API.Database;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace API.Application.Services;

public class AuthService(
    DataContext db,
    ITokenService tokenService,
    IHashingService hashingService,
    IOptions<AuthSettings> options,
    ILogger<AuthService> logger
)
{
    private readonly AuthSettings _authSettings = options.Value;

    public async Task<Result<RegisterResponse>> Register(AuthRequest request)
    {
        var existingUser = await db.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (existingUser != null)
            return Result<RegisterResponse>.Failure(new Error("DuplicateEmail", "En bruker med denne e-postadressen eksisterer allerede."));

        hashingService.CreatePasswordHash(request.Password, out var passwordHash, out var salt);
        var userId = Guid.NewGuid();
        var user = new User
        {
            Id = userId,
            PasswordHash = passwordHash,
            Salt = salt,
            Email = request.Email
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        var response = new RegisterResponse
        {
            UserId = userId,
            Token = tokenService.GenerateToken(userId, user.Email)
        };

        return Result<RegisterResponse>.Success(response);
    }

    public async Task<Result<string>> Login(AuthRequest request)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null)
            return Result<string>.Failure(new Error("InvalidCredentials", "Invalid email or password"));

        if (IsUserLockedOut(user))
            return Result<string>.Failure(new Error("AccountLocked", "Account is temporarily locked due to too many failed login attempts"));

        if (IsPasswordValid(request.Password, user))
        {
            user.FailedLoginAttempts = 0;
            user.LastSuccessfullLogin = DateTime.UtcNow;
            await db.SaveChangesAsync();
            var token = tokenService.GenerateToken(user.Id, user.Email);
            return Result<string>.Success(token);
        }

        user.FailedLoginAttempts += 1;
        if (user.FailedLoginAttempts > _authSettings.MaxFailedLoginAttempts)
        {
            user.LockoutTime = DateTime.UtcNow.AddMinutes(
                _authSettings.FailedLoginLockoutDurationMinutes
            );
            user.FailedLoginAttempts = 0;
        }
        await db.SaveChangesAsync();
        return Result<string>.Failure(new Error("InvalidCredentials", "Invalid email or password"));
    }

    private static bool IsUserLockedOut(User user)
    {
        return DateTime.UtcNow < user.LockoutTime;
    }

    private bool IsPasswordValid(string password, User user)
    {
        return hashingService.VerifyPasswordHash(password, user.PasswordHash, user.Salt);
    }

    public async Task<User?> GetUserByEmail(string email)
    {
        return await db.Users.FirstOrDefaultAsync(u => u.Email == email);
    }
}
