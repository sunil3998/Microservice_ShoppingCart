using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoppingCart.Coupon.Models.Dto;
using ShoppingCart.Coupon.Services.IServices;

namespace ShoppingCart.Coupon.Controllers
{
    [Route("api/coupon")]
    [ApiController]
    [Authorize]
    public class CouponAPIController : ControllerBase
    {
        private readonly ICouponService _couponService;

        public CouponAPIController(ICouponService couponService)
        {
            _couponService = couponService;
        }

        [HttpGet]
        public Task<ResponseDto> Get(CancellationToken cancellationToken)
            => _couponService.GetAllAsync(cancellationToken);

        [HttpGet]
        [Route("{id:int}")]
        public Task<ResponseDto> Get(int id, CancellationToken cancellationToken)
            => _couponService.GetByIdAsync(id, cancellationToken);

        [HttpGet]
        [Route("GetByCouponCode")]
        public Task<ResponseDto> GetByCouponCode(string couponCode, CancellationToken cancellationToken)
            => _couponService.GetByCodeAsync(couponCode, cancellationToken);

        [HttpPost]
        [Route("Create")]
        [Authorize(Roles = "ADMIN")]
        public Task<ResponseDto> Post([FromBody] CouponsDto couponsDto, CancellationToken cancellationToken)
            => _couponService.CreateAsync(couponsDto, cancellationToken);

        [HttpPut]
        [Route("Update")]
        [Authorize(Roles = "ADMIN")]
        public Task<ResponseDto> Put([FromBody] CouponsDto couponsDto, CancellationToken cancellationToken)
            => _couponService.UpdateAsync(couponsDto, cancellationToken);

        [HttpDelete("{id:int}")]
        [HttpDelete("Delete")]
        [Authorize(Roles = "ADMIN")]
        public Task<ResponseDto> Delete(int id, CancellationToken cancellationToken)
            => _couponService.DeleteAsync(id, cancellationToken);
    }
}
