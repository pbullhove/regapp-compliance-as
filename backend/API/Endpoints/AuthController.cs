using System.Reflection.Metadata;
using API.Application;
using API.Application.DTOs;
using API.Application.Services;
using API.Infrastructure.Configuration;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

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
    [HttpGet("check", Name = "Check Auth")]
    public bool CheckAuth()
    {
        return true;
    }

    [Authorize]
    [HttpGet("me", Name = "Get Current User")]
    public async Task<ActionResult> GetCurrentUser()
    {
        var userEmail = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Email)?.Value;
        if (userEmail == null)
        {
            logger.LogWarning("No email claim found in token");
            return Unauthorized();
        }

        var user = await service.GetUserByEmail(userEmail);
        if (user == null)
            return NotFound();

        return Ok(new { email = user.Email, fullName = user.FullName });
    }

    [HttpPost("register", Name = "Register")]
    public async Task<ActionResult> Register(AuthRequest request)
    {
        try
        {
            var result = await service.Register(request);

            if (!result.IsSuccess)
            {
                logger.LogWarning("Registration failed: {Errors}", string.Join(", ", result.Errors.Select(e => e.Message)));
                return BadRequest(new { errors = result.Errors.Select(e => new { e.Code, e.Message }) });
            }

            SetJwtCookie(result.Value!.Token);
            return Created();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An unexpected error occurred during registration");
            return StatusCode(500, new { errors = new[] { new { Code = "ServerError", Message = "En uventet feil oppstod. Prøv igjen senere." } } });
        }
    }

    [HttpPost("login", Name = "Login")]
    public async Task<ActionResult> Login(AuthRequest request)
    {
        try
        {
            var result = await service.Login(request);

            if (!result.IsSuccess)
            {
                logger.LogWarning("Login failed for user {Email}: {Errors}", request.Email, string.Join(", ", result.Errors.Select(e => e.Message)));
                return Unauthorized(new { errors = result.Errors.Select(e => new { e.Code, e.Message }) });
            }

            SetJwtCookie(result.Value!);
            return Ok();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An unexpected error occurred during login");
            return StatusCode(500, new { errors = new[] { new { Code = "ServerError", Message = "En uventet feil oppstod. Prøv igjen senere." } } });
        }
    }

    [HttpPost("logout", Name = "Logout")]
    public ActionResult Logout()
    {
        SetJwtCookie("");
        return Ok();
    }
}
