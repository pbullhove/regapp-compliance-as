using System.ComponentModel.DataAnnotations;

namespace API.Infrastructure.DTOs;

public class AnnonseCreateRequest
{
    [Required]
    public required Guid UserId { get; set; }

    [Required]
    public required string Title { get; set; }
}
