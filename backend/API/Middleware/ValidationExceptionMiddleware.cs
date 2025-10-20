// /Infrastructure/Middleware/RequestLoggingMiddleware.cs

using System.ComponentModel.DataAnnotations;

namespace API.Infrastructure.Middleware;

public class ValidationExceptionMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (ValidationException ex)
        {
            context.Response.StatusCode = 400;
            var error = ex.ToString();
            await context.Response.WriteAsJsonAsync(error);
        }
    }
}
