using Newtonsoft.Json;
using ShoppingCart.Service.OrdersApi.Models.Dto;
using ShoppingCart.Service.OrdersApi.Service.IService;

namespace ShoppingCart.Service.OrdersApi.Service
{
    public class ProductService : IProductService
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private const string ProductUrl = "api/products";

        public ProductService(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        public async Task<IEnumerable<ProductsDto>> GetProducts(CancellationToken cancellationToken = default)
        {
            var client = _httpClientFactory.CreateClient("Product");
            var response = await client.GetAsync(ProductUrl, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                return new List<ProductsDto>();
            }

            var apiResponse = await response.Content.ReadAsStringAsync(cancellationToken);
            var resp = JsonConvert.DeserializeObject<ResponseDto>(apiResponse);
            if (resp?.IsSuccess == true && resp.Result != null)
            {
                string json = Convert.ToString(resp.Result) ?? string.Empty;
                return JsonConvert.DeserializeObject<List<ProductsDto>>(json) ?? new List<ProductsDto>();
            }
            return new List<ProductsDto>();
        }
    }
}
