using System.ComponentModel.DataAnnotations;

namespace API.Application.Entities;

public class TodoItem(string title)
{
    [Key]
    public Guid Id { get; set; } = new();

    public bool IsCompleted { get; set; }

    [Required]
    public string Title { get; set; } = title;

    public TodoItem()
        : this(string.Empty) { }
}
