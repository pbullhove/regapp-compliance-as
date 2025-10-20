using API.Application.Entities;

namespace API.Application.DTOs;

public class UserDto(User user)
{
    public Guid Id { get; set; } = user.Id;
    public string Email { get; set; } = user.Email;
    public string? FullName { get; set; } = user.FullName;
}
