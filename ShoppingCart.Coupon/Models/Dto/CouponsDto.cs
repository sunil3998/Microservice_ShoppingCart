namespace ShoppingCart.Coupon.Models.Dto
{
    public class CouponsDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public decimal Discount { get; set; }
        public decimal MinimumAmount { get; set; }
        public byte[] CouponPicture { get; set; } = Array.Empty<byte>();
        public bool IsActive { get; set; }
    }
}
