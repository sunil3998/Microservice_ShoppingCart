using ShoppingCart.Coupon.Models.Dto;

namespace ShoppingCart.Coupon.Services.IServices
{
    public interface ICouponService
    {
        Task<ResponseDto> GetAllAsync(CancellationToken cancellationToken = default);
        Task<ResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<ResponseDto> GetByCodeAsync(string couponCode, CancellationToken cancellationToken = default);
        Task<ResponseDto> CreateAsync(CouponsDto couponsDto, CancellationToken cancellationToken = default);
        Task<ResponseDto> UpdateAsync(CouponsDto couponsDto, CancellationToken cancellationToken = default);
        Task<ResponseDto> DeleteAsync(int id, CancellationToken cancellationToken = default);
    }
}
