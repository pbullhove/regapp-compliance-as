namespace API.Application.Services;

public interface IHashingService
{
    void CreatePasswordHash(string password, out byte[] passwordHash, out byte[] salt);
    bool VerifyPasswordHash(string password, byte[] passwordHash, byte[] passwordSalt);
}
