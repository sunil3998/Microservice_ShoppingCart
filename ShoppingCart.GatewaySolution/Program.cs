using Ocelot.DependencyInjection;
using Ocelot.Middleware;
using ShoppingCart.Common.Api;
using ShoppingCart.GatewaySolution.Extensions;
using System.Threading.Tasks;

namespace ShoppingCart.GatewaySolution
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);
            builder.Configuration.AddJsonFile("ocelot.json", optional: false, reloadOnChange: true);

            var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                ?? new[] { "http://localhost:5173", "https://localhost:5173" };

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("FrontendCors", policy =>
                    policy.WithOrigins(allowedOrigins)
                          .AllowAnyHeader()
                          .AllowAnyMethod()
                          .AllowCredentials());
            });

            builder.Services.AddOcelot(builder.Configuration);

            builder.AddAppAuthentication();
            var app = builder.Build();

            app.UseGlobalExceptionHandling("ShoppingCart.GatewaySolution");
            app.UseCors("FrontendCors");
            app.MapGet("/", () => "Hello World!");
            await app.UseOcelot();
            await app.RunAsync();
        }
    }
}
