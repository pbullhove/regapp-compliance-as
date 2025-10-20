using System.ComponentModel.DataAnnotations;

namespace API.Application.Entities;

public class TodoItem(string title)
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    public bool IsCompleted { get; set; } = false;

    [Required]
    public string Title { get; set; } = title;

    public TodoItem()
        : this(string.Empty) { }
}
