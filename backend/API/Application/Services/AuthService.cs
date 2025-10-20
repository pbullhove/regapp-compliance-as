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

    public async Task<RegisterResponse?> Register(AuthRequest request)
    {
        if (!ValidateRegistrationRequest(request))
            return null;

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

        return new RegisterResponse
        {
            UserId = userId,
            Token = tokenService.GenerateToken(userId, user.Email)
        };
    }

    public async Task<string?> Login(AuthRequest request)
    {
        if (!IsValidLoginRequest(request))
            return null;

        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null || IsUserLockedOut(user))
            return null;

        if (IsPasswordValid(request.Password, user))
        {
            user.FailedLoginAttempts = 0;
            user.LastSuccessfullLogin = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return tokenService.GenerateToken(user.Id, user.Email);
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
        return null;
    }

    private static bool IsValidLoginRequest(AuthRequest request)
    {
        return !(string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Password));
    }

    private bool ValidateRegistrationRequest(AuthRequest request)
    {
        IsValidLoginRequest(request);
        return request.Password.Length < _authSettings.MinimumPasswordLength;
    }

    private static bool IsUserLockedOut(User user)
    {
        return DateTime.UtcNow < user.LockoutTime;
    }

    private bool IsPasswordValid(string password, User user)
    {
        return hashingService.VerifyPasswordHash(password, user.PasswordHash, user.Salt);
    }
}
