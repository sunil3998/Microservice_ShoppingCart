using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoppingCart.Service.OrdersApi.Models.Dto;
using ShoppingCart.Service.OrdersApi.Service.IService;
using ShoppingCart.Service.OrdersApi.Utility;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace ShoppingCart.Service.OrdersApi.Controllers
{
    [Route("api/OrderApi")]
    [ApiController]
    public class OrderAPIController : ControllerBase
    {
        private readonly IOrderApplicationService _orderApplicationService;

        public OrderAPIController(IOrderApplicationService orderApplicationService)
        {
            _orderApplicationService = orderApplicationService;
        }

        [Authorize]
        [HttpGet("GetAllOrder")]
        public Task<ResponseDto> GetAll(string? userId = "", CancellationToken cancellationToken = default)
            => _orderApplicationService.GetAllOrdersAsync(
                GetAuthenticatedUserId(),
                User.IsInRole(StaticData.RoleAdmin),
                cancellationToken);

        [Authorize]
        [HttpGet("GetOrder/{id:int}")]
        public Task<ResponseDto> GetOrderById(int id, CancellationToken cancellationToken)
            => _orderApplicationService.GetOrderByIdAsync(
                id,
                GetAuthenticatedUserId(),
                User.IsInRole(StaticData.RoleAdmin),
                cancellationToken);

        [Authorize]
        [HttpPost("CreateOrders")]
        public Task<ResponseDto> CreateOrder([FromBody] CartDto cartDto, CancellationToken cancellationToken)
            => _orderApplicationService.CreateOrderAsync(
                cartDto,
                GetAuthenticatedUserId(),
                cancellationToken);

        [Authorize(Roles = StaticData.RoleAdmin)]
        [HttpPut("UpdateOrderStatus/{orderId:int}")]
        public Task<ResponseDto> UpdateOrderStatus(int orderId, [FromBody] string newStatus, CancellationToken cancellationToken)
            => _orderApplicationService.UpdateOrderStatusAsync(orderId, newStatus, cancellationToken);

        private string? GetAuthenticatedUserId()
            => User.FindFirstValue(ClaimTypes.NameIdentifier) ??
               User.FindFirstValue(JwtRegisteredClaimNames.Sub);
    }
}
