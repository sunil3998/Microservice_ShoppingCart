using System.ComponentModel.DataAnnotations;

namespace ShoppingCart.Service.AuthApi.Models.Dto
{
    public class VerifyOtpRequestDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Otp { get; set; } = string.Empty;
    }
}
