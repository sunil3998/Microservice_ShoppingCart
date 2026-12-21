using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoppingCart.Service.CardsApi.Models.Dto;
using ShoppingCart.Service.CartApi.Models.Dto;
using ShoppingCart.Service.CartApi.Service.IService;

namespace ShoppingCart.Service.CartApi.Controllers
{
    [Route("api/CartApi")]
    [ApiController]
    [Authorize]
    public class CartsController : ControllerBase
    {
        private readonly ICartApplicationService _cartApplicationService;

        public CartsController(ICartApplicationService cartApplicationService)
        {
            _cartApplicationService = cartApplicationService;
        }

        [HttpGet("GetCartByUserId/{UserId}")]
        public Task<ResponseDto> GetCartByUserId(string UserId, CancellationToken cancellationToken)
            => _cartApplicationService.GetCartByUserIdAsync(UserId, cancellationToken);

        [HttpPost("ApplyCoupon")]
        public Task<ResponseDto> ApplyCoupon([FromBody] CartDto cartDto, CancellationToken cancellationToken)
            => _cartApplicationService.ApplyCouponAsync(cartDto, cancellationToken);

        [HttpPost("RemoveCoupon")]
        public Task<ResponseDto> RemoveCoupon([FromBody] CartDto cartDto, CancellationToken cancellationToken)
            => _cartApplicationService.RemoveCouponAsync(cartDto, cancellationToken);

        [HttpPost("CartUpsert")]
        public Task<ResponseDto> CartUpsert([FromBody] CartDto cartDto, CancellationToken cancellationToken)
            => _cartApplicationService.UpsertCartAsync(cartDto, cancellationToken);

        [HttpPost("RemoveCart")]
        public Task<ResponseDto> RemoveCart([FromBody] int cartDetailsId, CancellationToken cancellationToken)
            => _cartApplicationService.RemoveCartItemAsync(cartDetailsId, cancellationToken);

        [HttpGet("RemoveCartWhenCheckout/{cartHeaderId:int}")]
        public Task<ResponseDto> RemoveCartWhenCheckout(int cartHeaderId, CancellationToken cancellationToken)
            => _cartApplicationService.ClearCartByHeaderIdAsync(cartHeaderId, cancellationToken);

        [HttpPost("RemoveCartWhenCheckout")]
        public Task<ResponseDto> RemoveCartWhenCheckoutPost([FromBody] int cartHeaderId, CancellationToken cancellationToken)
            => _cartApplicationService.ClearCartByHeaderIdAsync(cartHeaderId, cancellationToken);
    }
}
