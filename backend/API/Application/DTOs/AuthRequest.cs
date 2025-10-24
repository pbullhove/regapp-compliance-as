using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace API.Application.DTOs;

public class AuthRequest
{
    [Required]
    [EmailAddress]
    [DefaultValue("user@example.com")]
    public required string Email { get; set; }

    [Required]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters long.")]
    [RegularExpression(@"^.{8,}$", ErrorMessage = "Password must be at least 8 characters long.")]
    [DefaultValue("password")]
    public required string Password { get; set; }
}
