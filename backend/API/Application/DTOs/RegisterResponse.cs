namespace API.Application.DTOs;

public class RegisterResponse
{
    public Guid UserId { get; set; }
    public required string Token { get; set; }
}
