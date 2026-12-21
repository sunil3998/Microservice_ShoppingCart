using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShoppingCart.Service.ProductApi.Models.Dto;
using ShoppingCart.Service.ProductApi.Services.IServices;

namespace ShoppingCart.Service.ProductApi.Controllers
{
    [Route("api/Products")]
    [ApiController]
    [Authorize(Roles = "ADMIN")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpGet]
        [AllowAnonymous]
        public Task<ResponseDto> Get(CancellationToken cancellationToken)
            => _productService.GetAllAsync(cancellationToken);

        [HttpGet]
        [Route("{id:int}")]
        [AllowAnonymous]
        public Task<ResponseDto> Get(int id, CancellationToken cancellationToken)
            => _productService.GetByIdAsync(id, cancellationToken);

        [HttpPost]
        [Route("Create")]
        [Authorize(Roles = "ADMIN")]
        public Task<ResponseDto> Post([FromForm] ProductsDto productsDto, CancellationToken cancellationToken)
            => _productService.CreateAsync(productsDto, GetBaseUrl(), cancellationToken);

        [HttpPut]
        [Route("Update")]
        [Authorize(Roles = "ADMIN")]
        public Task<ResponseDto> Put([FromForm] ProductsDto productsDto, CancellationToken cancellationToken)
            => _productService.UpdateAsync(productsDto, GetBaseUrl(), cancellationToken);

        [HttpDelete("{id:int}")]
        [HttpDelete("Delete")]
        [Authorize(Roles = "ADMIN")]
        public Task<ResponseDto> Delete(int id, CancellationToken cancellationToken)
            => _productService.DeleteAsync(id, cancellationToken);

        private string GetBaseUrl()
            => $"{HttpContext.Request.Scheme}://{HttpContext.Request.Host.Value}{HttpContext.Request.PathBase.Value}";
    }
}
