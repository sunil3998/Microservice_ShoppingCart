namespace ShoppingCart.Web.Models
{
    public class CouponsDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Type { get; set; }
        public decimal Discount { get; set; }
        public decimal MinimumAmount { get; set; }
        public byte[] CouponPicture { get; set; }
        public bool IsActive { get; set; }
    }
}
