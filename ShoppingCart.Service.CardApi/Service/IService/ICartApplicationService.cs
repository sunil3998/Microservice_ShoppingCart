using ShoppingCart.Service.CardsApi.Models.Dto;
using ShoppingCart.Service.CartApi.Models.Dto;

namespace ShoppingCart.Service.CartApi.Service.IService
{
    public interface ICartApplicationService
    {
        Task<ResponseDto> GetCartByUserIdAsync(string userId, CancellationToken cancellationToken = default);
        Task<ResponseDto> ApplyCouponAsync(CartDto cartDto, CancellationToken cancellationToken = default);
        Task<ResponseDto> RemoveCouponAsync(CartDto cartDto, CancellationToken cancellationToken = default);
        Task<ResponseDto> UpsertCartAsync(CartDto cartDto, CancellationToken cancellationToken = default);
        Task<ResponseDto> RemoveCartItemAsync(int cartDetailsId, CancellationToken cancellationToken = default);
        Task<ResponseDto> ClearCartByHeaderIdAsync(int cartHeaderId, CancellationToken cancellationToken = default);
    }
}
