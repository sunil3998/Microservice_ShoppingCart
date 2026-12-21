using Newtonsoft.Json;
using ShoppingCart.Service.OrdersApi.Models.Dto;
using ShoppingCart.Service.OrdersApi.Service.IService;

namespace ShoppingCart.Service.OrdersApi.Service
{
    public class CartService : ICartService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private const string CartUrl = "api/CartApi";

        public CartService(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        public async Task<ResponseDto> RemoveCartWhenCheckout(int cartHeaderId, CancellationToken cancellationToken = default)
        {
            var client = _httpClientFactory.CreateClient("Cart");
            var response = await client.GetAsync($"{CartUrl}/RemoveCartWhenCheckout/{cartHeaderId}", cancellationToken);
            if (response.IsSuccessStatusCode)
            {
                var apiResponse = await response.Content.ReadAsStringAsync(cancellationToken);

                return JsonConvert.DeserializeObject<ResponseDto>(apiResponse)
                    ?? new ResponseDto();
            }
            return new ResponseDto
            {
                IsSuccess = false,
                Message = "Error while removing cart",
                Result = new List<string> { "Internal Server Error" }
            };
        }
    }
}
