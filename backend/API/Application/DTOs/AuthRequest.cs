using System.ComponentModel.DataAnnotations;

namespace API.Application.DTOs;

public class AuthRequest
{
    [Required]
    [EmailAddress]
    public required string Email { get; set; }

    [Required]
    public required string Password { get; set; }
}
