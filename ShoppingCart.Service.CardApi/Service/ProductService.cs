using Newtonsoft.Json;
using ShoppingCart.Service.CardsApi.Models.Dto;
using ShoppingCart.Service.CartApi.Models.Dto;
using ShoppingCart.Service.CartApi.Service.IService;

namespace ShoppingCart.Service.CartApi.Service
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
                return JsonConvert.DeserializeObject<List<ProductsDto>>(Convert.ToString(resp.Result) ?? string.Empty)
                    ?? new List<ProductsDto>();
            }
            return new List<ProductsDto>();
        }
    }
}
