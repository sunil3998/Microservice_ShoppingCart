using Newtonsoft.Json;
using ShoppingCart.Service.CardsApi.Models.Dto;
using ShoppingCart.Service.CartApi.Models.Dto;
using ShoppingCart.Service.CartApi.Service.IService;

namespace ShoppingCart.Service.CartApi.Service
{
    public class CouponService : ICouponService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private const string CouponUrl = "api/coupon/GetByCouponCode?couponCode=";

        public CouponService(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        public async Task<CouponsDto> GetCoupon(string couponCode, CancellationToken cancellationToken = default)
        {
            var client = _httpClientFactory.CreateClient("Coupon");
            var response = await client.GetAsync($"{CouponUrl}{Uri.EscapeDataString(couponCode)}", cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                return new CouponsDto();
            }

            var apiResponse = await response.Content.ReadAsStringAsync(cancellationToken);
            var resp = JsonConvert.DeserializeObject<ResponseDto>(apiResponse);
            if (resp?.IsSuccess == true && resp.Result != null)
            {
                return JsonConvert.DeserializeObject<CouponsDto>(Convert.ToString(resp.Result) ?? string.Empty)
                    ?? new CouponsDto();
            }
            return new CouponsDto();
        }
    }
}
