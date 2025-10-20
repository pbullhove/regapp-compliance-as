// /Infrastructure/Middleware/RequestLoggingMiddleware.cs

namespace API.Infrastructure.Middleware;

public class RequestLoggingMiddleware(
    RequestDelegate next,
    ILogger<RequestLoggingMiddleware> logger
)
{
    private readonly RequestDelegate _next = next;
    private readonly ILogger<RequestLoggingMiddleware> _logger = logger;

    public async Task InvokeAsync(HttpContext context)
    {
        // Log the incoming request
        _logger.LogInformation(
            $"MW: Incoming request: {context.Request.Method} {context.Request.Path}"
        );

        // Call the next middleware in the pipeline
        await _next(context);

        // Log the outgoing response
        _logger.LogInformation($"MW: Outgoing response: {context.Response.StatusCode}");
    }
}
