using System.ComponentModel.DataAnnotations;

namespace API.Configuration;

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
