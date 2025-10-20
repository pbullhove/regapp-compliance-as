using API.Application.Entities;
using API.Infrastructure.Configuration;
using API.Infrastructure.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace API.Application;

public class AuthService(
    TodoContext context,
    ITokenService tokenService,
    IHashingService hashingService,
    IOptions<AuthSettings> options,
    ILogger<AuthService> logger
)
{
    private readonly AuthSettings _authSettings = options.Value;

    public async Task<IEnumerable<User>> GetUsers()
    {
        return await context.Users.ToListAsync();
    }

    public async Task<RegisterResponse> RegisterUser(AuthRequest request)
    {
        ValidateRegistrationRequest(request);

        hashingService.CreatePasswordHash(request.Password, out var passwordHash, out var salt);
        var userId = new Guid();
        var user = new User
        {
            Id = userId,
            PasswordHash = passwordHash,
            Salt = salt,
            Email = request.Email
        };
        context.Users.Add(user);
        await context.SaveChangesAsync();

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

        var user = await context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null || IsUserLockedOut(user))
            return null;

        if (IsPasswordValid(request.Password, user))
        {
            user.FailedLoginAttempts = 0;
            user.LastSuccessfullLogin = DateTime.UtcNow;
            await context.SaveChangesAsync();
            return tokenService.GenerateToken(user.Id, user.Email);
        }

        user.FailedLoginAttempts += 1;
        if (user.FailedLoginAttempts > _authSettings.MaxFailedLoginAttempts)
        {
            user.LockoutTime = DateTime.UtcNow.AddMinutes(
                _authSettings.FailedLoginLockoutDurationMinutes
            );
            user.FailedLoginAttempts = 0;
            await context.SaveChangesAsync();
            return null;
        }

        await context.SaveChangesAsync();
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

public class RegisterResponse
{
    public Guid UserId { get; set; }
    public required string Token { get; set; }
}
