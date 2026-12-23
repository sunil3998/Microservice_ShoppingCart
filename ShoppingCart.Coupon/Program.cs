using AutoMapper;
using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using ShoppingCart.Common.Api;
using ShoppingCart.Coupon;
using ShoppingCart.Coupon.Data;
using ShoppingCart.Coupon.Extensions;
using ShoppingCart.Coupon.Models.Dto;
using ShoppingCart.Coupon.Repositories;
using ShoppingCart.Coupon.Repositories.IRepositories;
using ShoppingCart.Coupon.Services;
using ShoppingCart.Coupon.Services.IServices;
using ShoppingCart.Coupon.Validators;

var builder = WebApplication.CreateBuilder(args);
var Configuration = builder.Configuration;
var Services = builder.Services;
// Add services to the container.

var connString = Configuration.GetConnectionString("connString");
if (string.IsNullOrWhiteSpace(connString))
{
    throw new InvalidOperationException("ConnectionStrings:connString is missing. Configure it via User Secrets or environment variables.");
}

Services.AddControllers();
Services.AddGlobalExceptionHandling();
Services.AddDbContext<AppDbContext>(
    options => options.UseSqlServer(connString)
);
Services.AddScoped<ICouponRepository, CouponRepository>();
Services.AddScoped<ICouponService, CouponService>();
Services.AddScoped<IValidator<CouponsDto>, CouponDtoValidator>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(option=>
{
    option.AddSecurityDefinition(name: JwtBearerDefaults.AuthenticationScheme, securityScheme: new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Description = "Enter the Bearer authorization string as follow: 'Bearer Generated-JWT-Token",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer"
    });
    option.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { new OpenApiSecurityScheme
        {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = JwtBearerDefaults.AuthenticationScheme
                }
            },
            new string[] {}
        }
    });
});

IMapper mapper = MappingConfig.RegisterMap().CreateMapper();
Services.AddSingleton(mapper);
Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
Services.AddEndpointsApiExplorer();
Services.AddSwaggerGen();

builder.AddAppAuthentication();
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseGlobalExceptionHandling("ShoppingCart.Coupon");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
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