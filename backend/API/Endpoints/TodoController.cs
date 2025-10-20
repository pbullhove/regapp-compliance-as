using API.Application.Entities;
using API.Application.TodoService;
using API.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Endpoints;

[ApiController]
[Route("api/todo")]
public class TodoController(ILogger<TodoController> logger, TodoContext context) : ControllerBase
{
    [HttpGet(Name = "GetTodos")]
    public async Task<ActionResult<IEnumerable<TodoItem>>> GetTodos()
    {
        logger.LogInformation("Get todos");
        var todos = await context.TodoItems.ToListAsync();
        return Ok(todos);
    }

    [HttpPost(Name = "PostTodo")]
    public async Task<ActionResult> CreateTodo([FromBody] TodoItemCreateRequest request)
    {
        var todo = new TodoItem(request.Title);
        context.TodoItems.Add(todo);
        await context.SaveChangesAsync();
        return Created();
    }

    [HttpPut(Name = "PutTodo")]
    public async Task<ActionResult> UpdateTodo([FromBody] TodoItem updatedTodo)
    {
        var existingItem = context.TodoItems.Find(updatedTodo.Id);
        if (existingItem == null)
            return NotFound();

        context.Entry(existingItem).CurrentValues.SetValues(updatedTodo);
        await context.SaveChangesAsync();
        return Ok(updatedTodo);
    }

    [HttpDelete("{id:guid}", Name = "DeleteTodo")]
    public async Task<ActionResult> DeleteTodo(Guid id)
    {
        var todo = await context.TodoItems.FindAsync(id);
        if (todo == null)
            return NotFound();
        context.TodoItems.Remove(todo);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
