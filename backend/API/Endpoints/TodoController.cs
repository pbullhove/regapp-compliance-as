using API.Application.TodoService;
using API.Domain;
using Microsoft.AspNetCore.Mvc;

namespace API.Infrastructure.Endpoints;

[ApiController]
[Route("api/todo")]
public class TodoController(ILogger<TodoController> logger, TodoService todoService)
    : ControllerBase
{
    [HttpGet(Name = "GetTodos")]
    public async Task<ActionResult<IEnumerable<TodoItem>>> GetTodos()
    {
        logger.LogInformation("Get todos");
        var todos = await todoService.GetTodos();
        return Ok(todos);
    }

    [HttpPost(Name = "PostTodo")]
    public async Task<ActionResult> CreateTodo([FromBody] TodoItemCreateRequest request)
    {
        var id = await todoService.CreateTodo(request);
        return CreatedAtAction(nameof(GetTodos), id);
    }

    [HttpPut(Name = "PutTodo")]
    public async Task<ActionResult> UpdateTodo([FromBody] TodoItem updatedTodo)
    {
        var result = await todoService.UpdateTodo(updatedTodo);
        if (result == null)
            return NotFound();
        return Ok(updatedTodo);
    }

    [HttpDelete("{id:guid}", Name = "DeleteTodo")]
    public async Task<ActionResult> DeleteTodo(Guid id)
    {
        var deleted = await todoService.DeleteTodo(id);
        if (!deleted)
            return NotFound();
        return NoContent();
    }
}
