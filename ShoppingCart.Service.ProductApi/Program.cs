using AutoMapper;
using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using ShoppingCart.Common.Api;
using ShoppingCart.Service.ProductApi;
using ShoppingCart.Service.ProductApi.Data;
using ShoppingCart.Service.ProductApi.Extensions;
using ShoppingCart.Service.ProductApi.Models.Dto;
using ShoppingCart.Service.ProductApi.Repositories;
using ShoppingCart.Service.ProductApi.Repositories.IRepositories;
using ShoppingCart.Service.ProductApi.Services;
using ShoppingCart.Service.ProductApi.Services.IServices;
using ShoppingCart.Service.ProductApi.Validators;

var builder = WebApplication.CreateBuilder(args);
var Configuration = builder.Configuration;
var Services = builder.Services;
// Add services to the container.

var connString = Configuration.GetConnectionString("connString");
if (string.IsNullOrWhiteSpace(connString))
{
    throw new InvalidOperationException("ConnectionStrings:connString is missing. Configure it via User Secrets or environment variables.");
}

builder.Services.AddControllers();
Services.AddGlobalExceptionHandling();
Services.AddDbContext<AppDbContext>(
    options => options.UseSqlServer(connString)
);
Services.AddScoped<IProductRepository, ProductRepository>();
Services.AddScoped<IProductService, ProductService>();
Services.AddScoped<IValidator<ProductsDto>, ProductDtoValidator>();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(option =>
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

builder.AddAppAuthentication();
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseGlobalExceptionHandling("ShoppingCart.Service.ProductApi");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.UseStaticFiles();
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