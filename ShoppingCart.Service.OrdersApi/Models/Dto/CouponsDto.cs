namespace ShoppingCart.Service.OrdersApi.Models.Dto
{
    public class CouponsDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public decimal Discount { get; set; }
        public decimal MinimumAmount { get; set; }
        public bool IsActive { get; set; }
    }
}
