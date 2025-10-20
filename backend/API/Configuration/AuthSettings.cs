using System.ComponentModel.DataAnnotations;

#pragma warning disable IDE0130 // Namespace does not match folder structure
namespace API.Infrastructure.Configuration;

#pragma warning restore IDE0130 // Namespace does not match folder structure

public class AuthSettings
{
    public const string SectionName = "AuthSettings";

    [Required]
    [Range(1, 32)]
    public required int MinimumPasswordLength { get; set; }

    [Required]
    [Range(1, 10)]
    public required int MaxFailedLoginAttempts { get; set; }

    [Required]
    [Range(0, 120)]
    public required int FailedLoginLockoutDurationMinutes { get; set; }
}
