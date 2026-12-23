using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using ShoppingCart.Common.Api;
using ShoppingCart.Service.AuthApi.Data;
using ShoppingCart.Service.AuthApi.Models;
using ShoppingCart.Service.AuthApi.Models.Dto;
using ShoppingCart.Service.AuthApi.Services;
using ShoppingCart.Service.AuthApi.Services.IServices;
using ShoppingCart.Service.AuthApi.Validators;

var builder = WebApplication.CreateBuilder(args);
var Configuration = builder.Configuration;
var Services = builder.Services;

var connString = Configuration.GetConnectionString("connString");
if (string.IsNullOrWhiteSpace(connString))
{
    throw new InvalidOperationException("ConnectionStrings:connString is missing. Configure it via User Secrets or environment variables.");
}

var jwtSecret = Configuration["ApiSettings:JwtOptions:Secret"];
if (string.IsNullOrWhiteSpace(jwtSecret))
{
    throw new InvalidOperationException("ApiSettings:JwtOptions:Secret is missing. Configure it via User Secrets or environment variables.");
}

var allowedOrigins = Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173", "https://localhost:5173" };

Services.AddCors(options =>
{
    options.AddPolicy("FrontendCors", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

Services.AddDbContext<AppDbContext>(
    options => options.UseSqlServer(connString)
);
Services.AddIdentity<ApplicationUser, IdentityRole>().AddEntityFrameworkStores<AppDbContext>().AddDefaultTokenProviders();
Services.Configure<JwtOptions>(Configuration.GetSection("ApiSettings:JwtOptions"));
builder.Services.AddControllers();
Services.AddGlobalExceptionHandling();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
Services.AddScoped<IJwtTokenGenerate, JwtTokenGenerate>();
Services.AddScoped<IAuthService, AuthService>();
Services.AddScoped<IValidator<RegistrationRequestDto>, RegistrationRequestDtoValidator>();
Services.AddScoped<IValidator<LoginRequestDto>, LoginRequestDtoValidator>();

var app = builder.Build();
app.UseGlobalExceptionHandling("ShoppingCart.Service.AuthApi");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("FrontendCors");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
ApplyMigration();
app.Run();


void ApplyMigration()
{
    using (var scope = app.Services.CreateScope())
    {
        var _db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (_db.Database.GetPendingMigrations().Count() > 0)
        {
            _db.Database.Migrate();
        }
    }
}