using ShoppingCart.Service.CartApi.Models.Dto;

namespace ShoppingCart.Service.CartApi.Service.IService
{
    public interface ICouponService
    {
        Task<CouponsDto> GetCoupon(string couponCode, CancellationToken cancellationToken = default);
    }
}
