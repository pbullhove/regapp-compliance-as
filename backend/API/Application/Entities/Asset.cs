using System.ComponentModel.DataAnnotations;

namespace API.Application.Entities;

public class Asset
{
    [Required]
    public required Guid Id { get; set; }

    [Required]
    public required Guid AssetKey { get; set; }

    [Required]
    [StringLength(255)]
    public required string Name { get; set; }

    [StringLength(1000)]
    public string? Description { get; set; }

    [Required]
    public DateTime DateCreated { get; set; } = DateTime.UtcNow;

    public DateTime? DateModified { get; set; }
}
