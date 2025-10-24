using System.ComponentModel.DataAnnotations;

namespace API.Application.Entities;

public class AssetOwnership
{
    [Required]
    public required Guid Id { get; set; }

    [Required]
    public required Guid UserId { get; set; }

    [Required]
    public required Guid AssetId { get; set; }

    [Required]
    public DateTime DateCreated { get; set; } = DateTime.UtcNow;

    public DateTime? DateModified { get; set; }

    // Navigation properties
    public User? User { get; set; }
    public Asset? Asset { get; set; }
}
