using System.ComponentModel.DataAnnotations;

namespace API.Application.TodoService;

public class TodoItemCreateRequest
{
    [Required]
    [MinLength(1, ErrorMessage = "Title must be at least 1 characters. ")]
    [MaxLength(50, ErrorMessage = "Title must be no more than 50 characters.")]
    public string Title { get; init; } = string.Empty;
}
