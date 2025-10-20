namespace API.Application;

public interface ITokenService
{
    string GenerateToken(Guid userId, string username);
}
