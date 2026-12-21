using ShoppingCart.Service.OrdersApi.Models.Dto;

namespace ShoppingCart.Service.OrdersApi.Service.IService
{
    public interface ICouponService
    {
        Task<CouponsDto?> GetCouponAsync(string couponCode, CancellationToken cancellationToken = default);
    }
}
