namespace API.Application.Services;

public interface ITokenService
{
    string GenerateToken(Guid userId, string username);
}
