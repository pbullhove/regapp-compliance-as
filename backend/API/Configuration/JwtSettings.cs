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

// [OptionsValidator]
// public partial class JwtSettingsValidator : IValidateOptions<JwtSettings> { }
// can do the validation like this, check Nick Chapsas video
// this is much faster to boot up, and optimized, but will run when you call the endpoint, not on start.
