using ShoppingCart.Service.ProductApi.Models.Dto;

namespace ShoppingCart.Service.ProductApi.Services.IServices
{
    public interface IProductService
    {
        Task<ResponseDto> GetAllAsync(CancellationToken cancellationToken = default);
        Task<ResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<ResponseDto> CreateAsync(ProductsDto productsDto, string baseUrl, CancellationToken cancellationToken = default);
        Task<ResponseDto> UpdateAsync(ProductsDto productsDto, string baseUrl, CancellationToken cancellationToken = default);
        Task<ResponseDto> DeleteAsync(int id, CancellationToken cancellationToken = default);
    }
}
