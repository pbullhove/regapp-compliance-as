using System.ComponentModel.DataAnnotations;

namespace API.Infrastructure.Configuration;

public class AzureAdSettings
{
    public const string SectionName = "AzureAd";

    [Required]
    public required string TenantId { get; set; }

    [Required]
    public required string ClientId { get; set; }

    [Required]
    public required string ClientSecret { get; set; }

    [Required]
    public required string Instance { get; set; }

    [Required]
    public required string Audience { get; set; }

    public string? Domain { get; set; }

    public string CallbackPath { get; set; } = "/signin-oidc";
}
