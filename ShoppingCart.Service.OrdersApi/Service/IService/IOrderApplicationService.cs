using ShoppingCart.Service.OrdersApi.Models.Dto;

namespace ShoppingCart.Service.OrdersApi.Service.IService
{
    public interface IOrderApplicationService
    {
        Task<ResponseDto> GetAllOrdersAsync(string? authenticatedUserId, bool isAdmin, CancellationToken cancellationToken = default);
        Task<ResponseDto> GetOrderByIdAsync(int orderId, string? authenticatedUserId, bool isAdmin, CancellationToken cancellationToken = default);
        Task<ResponseDto> CreateOrderAsync(CartDto cartDto, string? authenticatedUserId, CancellationToken cancellationToken = default);
        Task<ResponseDto> UpdateOrderStatusAsync(int orderId, string newStatus, CancellationToken cancellationToken = default);
    }
}
