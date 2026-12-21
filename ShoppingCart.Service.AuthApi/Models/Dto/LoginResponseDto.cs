namespace ShoppingCart.Service.AuthApi.Models.Dto
{
    public class LoginResponseDto
    {
        public string User { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
        public string RefreshToken { get; set; } = string.Empty;
    }
}
