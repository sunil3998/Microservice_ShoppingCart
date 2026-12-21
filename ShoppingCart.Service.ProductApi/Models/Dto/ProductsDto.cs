using System.ComponentModel.DataAnnotations;

namespace ShoppingCart.Service.ProductApi.Models.Dto
{
    public class ProductsDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public decimal Price { get; set; }
        public string Description { get; set; }
        public string CategoryName { get; set; }
        public string? ImageUrl { get; set; }
        public string? ImageLocalPath { get; set; }
        public IFormFile? Image { get; set; }
        public bool IsActive { get; set; }
    }
}
