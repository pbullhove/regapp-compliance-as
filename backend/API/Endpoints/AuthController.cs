using API.Application;
using API.Infrastructure.Configuration;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Xunit.Sdk;

namespace API.Endpoints;

[ApiController]
[Route("api/auth")]
public class AuthController(
    ILogger<AuthController> logger,
    AuthService service,
    IOptions<JwtSettings> jwtSettings
) : ControllerBase
{
    private readonly JwtSettings _jwtSettings = jwtSettings.Value;
    private readonly ILogger<AuthController> _logger = logger;
    private readonly AuthService _service = service;

    // Private helper method to set the JWT token as an HttpOnly cookie
    private void SetJwtCookie(string token)
    {
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true, // Set to true in production to use HTTPS
            SameSite = SameSiteMode.Strict, // Adjust as needed
            Expires = DateTime.UtcNow.AddHours(1)
        };

        Response.Cookies.Append(_jwtSettings.TokenName, token, cookieOptions);
    }

    [Authorize]
    [HttpGet("check", Name = "Check Authentication")]
    public bool CheckAuthorization()
    {
        return true;
    }

    [HttpPost("register", Name = "Register")]
    public async Task<ActionResult> Register(AuthRequest request)
    {
        try
        {
            var result = await _service.RegisterUser(request);
            // Return 201 Created with a custom message if registration is successful
            var uri = Url.Action("GetUser", new { id = result.UserId });

            SetJwtCookie(result.Token);
            return Created();
        }
        catch (ArgumentException ex)
        {
            // Log the exception if needed
            _logger.LogWarning(ex, "Invalid registration attempt: {Message}", ex.Message);

            // Return 400 Bad Request with the error message
            return BadRequest(ex.Message);
        }
        catch (DbUpdateException ex)
        {
            if (ex.InnerException == null || !ex.InnerException.Message.Contains("Duplicate"))
                return StatusCode(500, "An error occurred while registering the user.");
            _logger.LogWarning(ex, "Duplicate registration attempt: {Message}", ex.Message);
            return BadRequest("Username already exists.");
        }
        catch (Exception ex)
        {
            // For other exceptions, log the error and return 500 Internal Server Error
            _logger.LogError(ex, "An unexpected error occurred during registration");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("login", Name = "Login")]
    public async Task<ActionResult> Login(AuthRequest request)
    {
        try
        {
            var token =
                await _service.Login(request)
                ?? throw new ArgumentException("invalid login request");
            SetJwtCookie(token);
            return Ok();
        }
        catch (ArgumentException ex)
        {
            // Log the exception if needed
            _logger.LogWarning(ex, "Invalid login attempt for user: {Username}", request.Email);

            // Return 401 Unautorized with the error message
            return Unauthorized(ex.Message);
        }
        catch (Exception ex)
        {
            // For other exceptions, log the error and return 500 Internal Server Error
            _logger.LogError(ex, "An unexpected error occurred during login");
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("logout", Name = "Logout")]
    public async Task<ActionResult> Logout()
    {
        SetJwtCookie("");
        return Ok();
    }
}
