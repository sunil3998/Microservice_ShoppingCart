using ShoppingCart.Service.ProductApi.Models;

namespace ShoppingCart.Service.ProductApi.Repositories.IRepositories
{
    public interface IProductRepository
    {
        Task<IEnumerable<ProductModel>> GetAllAsync(CancellationToken cancellationToken = default);
        Task<ProductModel?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<ProductModel> AddAsync(ProductModel product, CancellationToken cancellationToken = default);
        Task<ProductModel> UpdateAsync(ProductModel product, CancellationToken cancellationToken = default);
        Task DeleteAsync(ProductModel product, CancellationToken cancellationToken = default);
    }
}
