using ShoppingCart.Service.OrdersApi.Models;

namespace ShoppingCart.Service.OrdersApi.Repositories.IRepositories
{
    public interface IOrderRepository
    {
        Task<IEnumerable<OrderHeaderModel>> GetAllAsync(CancellationToken cancellationToken = default);
        Task<IEnumerable<OrderHeaderModel>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);
        Task<OrderHeaderModel?> GetByIdAsync(int orderId, CancellationToken cancellationToken = default);
        Task<OrderHeaderModel> AddAsync(OrderHeaderModel orderHeader, CancellationToken cancellationToken = default);
        Task<bool> UpdateStatusAsync(int orderId, string newStatus, CancellationToken cancellationToken = default);
    }
}
