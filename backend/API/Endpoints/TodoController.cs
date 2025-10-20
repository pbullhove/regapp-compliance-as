using API.Application.DTOs;
using API.Application.Entities;
using API.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Endpoints;

[ApiController]
[Route("api/todo")]
public class TodoController(ILogger<TodoController> logger, DataContext db) : ControllerBase
{
    [HttpGet(Name = "GetTodos")]
    public async Task<ActionResult<IEnumerable<TodoItem>>> GetTodos()
    {
        logger.LogInformation("Get todos");
        var todos = await db.TodoItems.ToListAsync();
        return Ok(todos);
    }

    [HttpPost(Name = "PostTodo")]
    public async Task<ActionResult> CreateTodo([FromBody] TodoItemCreateRequest request)
    {
        var todo = new TodoItem(request.Title);
        db.TodoItems.Add(todo);
        await db.SaveChangesAsync();
        return Created();
    }

    [HttpPut(Name = "PutTodo")]
    public async Task<ActionResult> UpdateTodo([FromBody] TodoItem updatedTodo)
    {
        var existingItem = await db.TodoItems.FindAsync(updatedTodo.Id);
        if (existingItem == null)
            return NotFound();

        db.Entry(existingItem).CurrentValues.SetValues(updatedTodo);
        await db.SaveChangesAsync();
        return Ok(updatedTodo);
    }

    [HttpDelete("{id:guid}", Name = "DeleteTodo")]
    public async Task<ActionResult> DeleteTodo(Guid id)
    {
        var todo = await db.TodoItems.FindAsync(id);
        if (todo == null)
            return NotFound();
        db.TodoItems.Remove(todo);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
