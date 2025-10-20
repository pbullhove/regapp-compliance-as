using System.Security.Claims;
using API.Application.UserService;
using API.Domain;
using API.Infrastructure.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Infrastructure.Endpoints.UserController;

[ApiController]
[Route("api/users")]
public class UserController(UserService userService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var users = await userService.GetUsers();
        return Ok(users);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserInfo(Guid id)
    {
        var user = await userService.GetUserInfo(id);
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
        var user = await userService.GetUserInfo(userId);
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

        var result = await userService.UpdateUser(updatedUser);
        if (result == null)
            return NotFound(new { message = "User not found." });

        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(Guid id)
    {
        var success = await userService.DeleteUser(id);
        if (!success)
            return NotFound(new { message = "User not found." });

        return NoContent();
    }
}
