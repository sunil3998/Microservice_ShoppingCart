using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ShoppingCart.Coupon.Models
{
    [Table("Coupons")]
    public class CouponModel
    {
        [Key]
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        [Column(TypeName = "decimal(18,2)")]
        public decimal Discount { get; set; }
        [Column(TypeName = "decimal(18,2)")]
        public decimal MinimumAmount { get; set; }
        public byte[] CouponPicture { get; set; } = Array.Empty<byte>();
        public bool IsActive { get; set; }
    }
}
