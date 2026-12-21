using ShoppingCart.Coupon.Models;

namespace ShoppingCart.Coupon.Repositories.IRepositories
{
    public interface ICouponRepository
    {
        Task<IEnumerable<CouponModel>> GetAllAsync(CancellationToken cancellationToken = default);
        Task<CouponModel?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
        Task<CouponModel?> GetByCodeAsync(string couponCode, CancellationToken cancellationToken = default);
        Task<CouponModel> AddAsync(CouponModel coupon, CancellationToken cancellationToken = default);
        Task<CouponModel> UpdateAsync(CouponModel coupon, CancellationToken cancellationToken = default);
        Task DeleteAsync(CouponModel coupon, CancellationToken cancellationToken = default);
    }
}
