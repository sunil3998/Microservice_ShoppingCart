using FluentValidation;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System.Diagnostics;
using System.Text.Json;

namespace ShoppingCart.Common.Api;

public sealed class GlobalExceptionHandlingMiddleware
{
    public const string CorrelationIdHeader = "X-Correlation-ID";
    private static readonly JsonSerializerOptions WebJsonOptions = new(JsonSerializerDefaults.Web);
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;
    private readonly string _serviceName;

    public GlobalExceptionHandlingMiddleware(RequestDelegate next,ILogger<GlobalExceptionHandlingMiddleware> logger,string serviceName)
    {
        _next = next;
        _logger = logger;
        _serviceName = serviceName;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = GetCorrelationId(context);
        context.TraceIdentifier = correlationId;
        context.Response.Headers[CorrelationIdHeader] = correlationId;

        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            var (statusCode, title, errors) = GetProblem(exception);
            if (statusCode == StatusCodes.Status500InternalServerError)
            {
                _logger.LogError(
                    exception,
                    "Unhandled exception in {ServiceName} for {RequestMethod} {RequestPath}. CorrelationId: {CorrelationId}; ExceptionType: {ExceptionType}",
                    _serviceName,
                    context.Request.Method,
                    context.Request.Path.Value,
                    correlationId,
                    exception.GetType().Name);
            }

            if (context.Response.HasStarted)
            {
                throw;
            }

            await WriteProblemDetailsAsync(context, statusCode, title, correlationId, errors);
        }
    }

    internal static async Task WriteProblemDetailsAsync(
        HttpContext context,
        int statusCode,
        string title,
        string correlationId,
        IDictionary<string, string[]>? errors = null)
    {
        var problem = errors is null
            ? new ProblemDetails()
            : new ValidationProblemDetails(errors);

        problem.Status = statusCode;
        problem.Title = title;
        problem.Type = "about:blank";
        problem.Instance = context.Request.Path;
        problem.Extensions["correlationId"] = correlationId;

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/problem+json";
        await JsonSerializer.SerializeAsync(context.Response.Body, problem, WebJsonOptions, CancellationToken.None);
    }

    private static string GetCorrelationId(HttpContext context)
    {
        var suppliedId = context.Request.Headers[CorrelationIdHeader].ToString();
        if (suppliedId.Length is > 0 and <= 128 && suppliedId.All(IsSafeCorrelationCharacter))
        {
            return suppliedId;
        }

        return Activity.Current?.TraceId.ToString() ?? Guid.NewGuid().ToString("N");
    }

    private static bool IsSafeCorrelationCharacter(char character) =>
        char.IsAsciiLetterOrDigit(character) || character is '-' or '_' or '.';

    private static (int StatusCode, string Title, IDictionary<string, string[]>? Errors) GetProblem(Exception exception)
    {
        if (exception is ValidationException validationException)
        {
            var errors = validationException.Errors
                .GroupBy(error => error.PropertyName)
                .ToDictionary(group => group.Key, group => group.Select(error => error.ErrorMessage).ToArray());
            return (StatusCodes.Status400BadRequest, "One or more validation errors occurred.", errors);
        }

        if (exception is KeyNotFoundException or FileNotFoundException)
        {
            return (StatusCodes.Status404NotFound, "The requested resource was not found.", null);
        }

        return (StatusCodes.Status500InternalServerError, "An unexpected error occurred.", null);
    }
}

public static class GlobalExceptionHandlingApplicationBuilderExtensions
{
    public static IServiceCollection AddGlobalExceptionHandling(this IServiceCollection services)
    {
        services.Configure<ApiBehaviorOptions>(options =>
        {
            options.InvalidModelStateResponseFactory = context =>
            {
                var correlationId = context.HttpContext.Request.Headers[GlobalExceptionHandlingMiddleware.CorrelationIdHeader]
                    .FirstOrDefault() ?? context.HttpContext.TraceIdentifier;
                var problem = new ValidationProblemDetails(context.ModelState)
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "One or more validation errors occurred.",
                    Type = "about:blank",
                    Instance = context.HttpContext.Request.Path
                };
                problem.Extensions["correlationId"] = correlationId;

                return new ObjectResult(problem)
                {
                    StatusCode = StatusCodes.Status400BadRequest,
                    ContentTypes = { "application/problem+json" }
                };
            };
        });

        return services;
    }

    public static IApplicationBuilder UseGlobalExceptionHandling(
        this IApplicationBuilder app,
        string serviceName)
    {
        app.UseMiddleware<GlobalExceptionHandlingMiddleware>(serviceName);
        app.UseStatusCodePages(async statusCodeContext =>
        {
            var context = statusCodeContext.HttpContext;
            var statusCode = context.Response.StatusCode;
            var title = statusCode switch
            {
                StatusCodes.Status400BadRequest => "The request is invalid.",
                StatusCodes.Status401Unauthorized => "Authentication is required.",
                StatusCodes.Status403Forbidden => "The request is forbidden.",
                StatusCodes.Status404NotFound => "The requested resource was not found.",
                _ => "The request could not be completed."
            };

            var correlationId = context.TraceIdentifier;
            await GlobalExceptionHandlingMiddleware.WriteProblemDetailsAsync(
                context,
                statusCode,
                title,
                correlationId);
        });

        return app;
    }
}
