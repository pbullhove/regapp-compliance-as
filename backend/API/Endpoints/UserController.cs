using System.Security.Claims;
using API.Application.DTOs;
using API.Application.Entities;
using API.Database;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Endpoints;

[ApiController]
[Route("api/users")]
public class UserController(DataContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var users = await db.Users.ToListAsync();
        return Ok(users);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserInfo(Guid id)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null)
            return NotFound(new { message = "User not found." });

        return Ok(user);
    }

    [Authorize]
    [HttpGet("me", Name = "Me")]
    public async Task<IActionResult> GetUserInfo()
    {
        var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        // Check if the idString is not null or empty and try to parse it to a Guid

        if (string.IsNullOrEmpty(id) || !Guid.TryParse(id, out var userId))
            return Unauthorized(new { message = "Invalid token or user not authenticated." });

        var user = await db.Users.FindAsync(id);
        if (user == null)
            return NotFound(new { message = "User not found." });

        var response = new UserDto(user);
        return Ok(response);
    }

    [HttpPut]
    public async Task<IActionResult> UpdateUser([FromBody] User updatedUser)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { message = "Invalid user data." });

        var existingUser = await db.Users.FindAsync(updatedUser.Id);

        if (existingUser == null)
            return NotFound(new { message = "User not found." });

        db.Entry(existingUser).CurrentValues.SetValues(updatedUser);
        await db.SaveChangesAsync();

        return Ok(updatedUser);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(Guid id)
    {
        var user = await db.Users.FindAsync(id);
        if (user == null)
            return NotFound(new { message = "User not found." });
        db.Users.Remove(user);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
