using System.ComponentModel.DataAnnotations;

namespace ShoppingCart.Service.AuthApi.Models.Dto
{
    public class RefreshTokenRequestDto
    {
        [Required]
        public string RefreshToken { get; set; } = string.Empty;
    }
}
