using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace API.Application.Entities;

public class User
{
    public required Guid Id { get; set; }

    [Required]
    public required string Email { get; set; }
    public string? FullName { get; set; }

    [Required]
    [JsonIgnore]
    public required byte[] PasswordHash { get; set; }

    [Required]
    [JsonIgnore]
    public required byte[] Salt { get; set; }

    [StringLength(255)]
    public string? ProfilePictureUrl { get; set; }
    public DateTime LockoutTime { get; set; }

    [Required]
    public int FailedLoginAttempts { get; set; } = 0;

    [Required]
    public DateTime LastSuccessfullLogin { get; set; } = DateTime.UtcNow;

    [Required]
    public AccountStatus AccountStatus { get; set; } = AccountStatus.Active;

    [Required]
    public bool EmailVerified { get; set; } = false;

    [Required]
    public DateTime DateCreated { get; set; } = DateTime.UtcNow;
}

public enum AccountStatus
{
    Active,
    Inactive,
    Banned
}
