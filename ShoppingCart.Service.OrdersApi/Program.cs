
using AutoMapper;
using FluentValidation;
using ShoppingCart.Common.Api;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using ShoppingCart.Service.OrdersApi.Data;
using ShoppingCart.Service.OrdersApi.Extensions;
using ShoppingCart.Service.OrdersApi.Models.Dto;
using ShoppingCart.Service.OrdersApi.Repositories;
using ShoppingCart.Service.OrdersApi.Repositories.IRepositories;
using ShoppingCart.Service.OrdersApi.Service;
using ShoppingCart.Service.OrdersApi.Service.IService;
using ShoppingCart.Service.OrdersApi.Utility;
using ShoppingCart.Service.OrdersApi.Validators;

namespace ShoppingCart.Service.OrdersApi
{
    public class Program
    {
        public static void Main(string[] args)
        {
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
            Services.AddHttpContextAccessor();
            Services.AddScoped<BackendApiAuthenticationHttpClientHandler>();
            Services.AddDbContext<AppDbContext>(
                options => options.UseSqlServer(connString)
            );
            Services.AddScoped<IOrderRepository, OrderRepository>();
            Services.AddScoped<IOrderApplicationService, OrderApplicationService>();
            Services.AddScoped<IValidator<CartDto>, OrderCartDtoValidator>();
            Services.AddScoped<IProductService, ProductService>();
            Services.AddScoped<ICartService, CartService>();
            Services.AddScoped<ICouponService, CouponService>();
            // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen(option =>
            {
                option.CustomSchemaIds(type => type.FullName);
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

            Services.AddHttpClient("Product", u => u.BaseAddress =
       new Uri(Configuration["ServiceUrls:ProductApi"]!))
       .AddHttpMessageHandler<BackendApiAuthenticationHttpClientHandler>();

            Services.AddHttpClient("Cart", u => u.BaseAddress =
                new Uri(Configuration["ServiceUrls:CartApi"]!))
                .AddHttpMessageHandler<BackendApiAuthenticationHttpClientHandler>();

            Services.AddHttpClient("Coupon", u => u.BaseAddress =
                new Uri(Configuration["ServiceUrls:CouponApi"] ?? "http://localhost:7001"))
                .AddHttpMessageHandler<BackendApiAuthenticationHttpClientHandler>();

            builder.AddAppAuthentication();
            builder.Services.AddAuthorization();

            var app = builder.Build();
            app.UseGlobalExceptionHandling("ShoppingCart.Service.OrdersApi");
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
        }
    }
}
