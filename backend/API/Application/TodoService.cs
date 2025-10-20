using System.ComponentModel.DataAnnotations;
using API.Domain;
using API.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

#pragma warning disable IDE0130 // Namespace does not match folder structure
namespace API.Application.TodoService;

#pragma warning restore IDE0130 // Namespace does not match folder structure

public class TodoService(TodoContext context)
{
    public async Task<IEnumerable<TodoItem>> GetTodos()
    {
        return await context.TodoItems.ToListAsync();
    }

    public async Task<bool> DeleteTodo(Guid id)
    {
        var todo = await context.TodoItems.FindAsync(id);
        if (todo == null)
            return false;

        context.TodoItems.Remove(todo);
        await context.SaveChangesAsync();

        return true;
    }

    public async Task<Guid> CreateTodo(TodoItemCreateRequest request)
    {
        var todo = new TodoItem(request.Title);
        context.TodoItems.Add(todo);
        await context.SaveChangesAsync();
        return todo.Id;
    }

    public async Task<TodoItem?> UpdateTodo(TodoItem request)
    {
        var validationResults = new List<ValidationResult>();
        var validationContext = new ValidationContext(request, null, null);
        var isValid = Validator.TryValidateObject(
            request,
            validationContext,
            validationResults,
            true
        );

        var existingItem = context.TodoItems.Find(request.Id);
        if (existingItem == null)
            return null;
        context.Entry(existingItem).CurrentValues.SetValues(request);
        await context.SaveChangesAsync();
        return existingItem;
    }
}
