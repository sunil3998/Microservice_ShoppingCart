using Newtonsoft.Json;
using ShoppingCart.Service.OrdersApi.Models.Dto;
using ShoppingCart.Service.OrdersApi.Service.IService;

namespace ShoppingCart.Service.OrdersApi.Service
{
    public class CouponService : ICouponService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<CouponService> _logger;

        public CouponService(IHttpClientFactory httpClientFactory, ILogger<CouponService> logger)
        {
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        public async Task<CouponsDto?> GetCouponAsync(string couponCode, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(couponCode))
            {
                return null;
            }

            try
            {
                var client = _httpClientFactory.CreateClient("Coupon");
                var response = await client.GetAsync(
                    $"api/coupon/GetByCouponCode?couponCode={Uri.EscapeDataString(couponCode)}",
                    cancellationToken);
                if (!response.IsSuccessStatusCode)
                {
                    return null;
                }

                var apiResponse = await response.Content.ReadAsStringAsync(cancellationToken);
                var resp = JsonConvert.DeserializeObject<ResponseDto>(apiResponse);
                if (resp?.IsSuccess == true && resp.Result != null)
                {
                    return JsonConvert.DeserializeObject<CouponsDto>(Convert.ToString(resp.Result) ?? string.Empty);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to validate coupon {CouponCode} from CouponApi.", couponCode);
            }

            return null;
        }
    }
}
