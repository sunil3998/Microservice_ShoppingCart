using ShoppingCart.Service.CartApi.Models;

namespace ShoppingCart.Service.CartApi.Repositories.IRepositories
{
    public interface ICartRepository
    {
        Task<CartHeaderModel?> GetHeaderByUserIdAsync(string userId, bool asNoTracking = true, CancellationToken cancellationToken = default);
        Task<CartHeaderModel?> GetHeaderByIdAsync(int cartHeaderId, CancellationToken cancellationToken = default);
        Task<List<CartDetailsModel>> GetDetailsByHeaderIdAsync(int cartHeaderId, CancellationToken cancellationToken = default);
        Task<CartDetailsModel?> GetDetailsByIdAsync(int cartDetailsId, CancellationToken cancellationToken = default);
        Task<CartDetailsModel?> GetDetailsByHeaderAndProductAsync(int cartHeaderId, int productId, CancellationToken cancellationToken = default);
        Task<int> CountDetailsByHeaderIdAsync(int cartHeaderId, CancellationToken cancellationToken = default);
        Task<CartHeaderModel> AddHeaderAsync(CartHeaderModel header, CancellationToken cancellationToken = default);
        Task UpdateHeaderAsync(CartHeaderModel header, CancellationToken cancellationToken = default);
        Task RemoveHeaderAsync(CartHeaderModel header, CancellationToken cancellationToken = default);
        Task AddDetailsAsync(CartDetailsModel details, CancellationToken cancellationToken = default);
        Task UpdateDetailsAsync(CartDetailsModel details, CancellationToken cancellationToken = default);
        Task RemoveDetailsAsync(CartDetailsModel details, CancellationToken cancellationToken = default);
        Task RemoveDetailsRangeAsync(IEnumerable<CartDetailsModel> details, CancellationToken cancellationToken = default);
    }
}
