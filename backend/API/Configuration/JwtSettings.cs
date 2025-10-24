using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Options;

namespace API.Infrastructure.Configuration;

public class JwtSettings
{
    public const string SectionName = "JwtSettings";

    [Required]
    public required string SecretKey { get; set; }

    [Required]
    public required string Issuer { get; set; }

    [Required]
    public required string Audience { get; set; }

    [Required]
    [Range(1, 9)]
    public required int TokenExpirationHours { get; set; }

    [Required]
    public string TokenName { get; set; }
}