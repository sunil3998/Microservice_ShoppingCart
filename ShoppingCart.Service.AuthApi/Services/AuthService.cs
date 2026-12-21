using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using ShoppingCart.Service.AuthApi.Data;
using ShoppingCart.Service.AuthApi.Models;
using ShoppingCart.Service.AuthApi.Models.Dto;
using ShoppingCart.Service.AuthApi.Services.IServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace ShoppingCart.Service.AuthApi.Services
{
    public class AuthService : IAuthService
    {
        private const string TokenProviderName = "ShopKart";
        private const string RefreshTokenName = "RefreshToken";
        private const string ResetOtpTokenName = "PasswordResetOtp";

        private readonly AppDbContext _appDb;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly IJwtTokenGenerate _jwtTokenGenerate;
        private readonly ILogger<AuthService> _logger;
        private readonly IHostEnvironment _environment;

        public AuthService(
            AppDbContext appDb,
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager,
            IJwtTokenGenerate jwtTokenGenerate,
            ILogger<AuthService> logger,
            IHostEnvironment environment)
        {
            _appDb = appDb;
            _userManager = userManager;
            _roleManager = roleManager;
            _jwtTokenGenerate = jwtTokenGenerate;
            _logger = logger;
            _environment = environment;
        }

        public async Task<bool> AssignRole(string email, string roleName)
        {
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(roleName))
            {
                return false;
            }

            var user = await _appDb.ApplicationUsers.FirstOrDefaultAsync(x => x.Email == email);
            if (user == null)
            {
                return false;
            }

            if (!await _roleManager.RoleExistsAsync(roleName))
            {
                var roleCreateResult = await _roleManager.CreateAsync(new IdentityRole(roleName));
                if (!roleCreateResult.Succeeded)
                {
                    return false;
                }
            }

            if (!await _userManager.IsInRoleAsync(user, roleName))
            {
                var addRoleResult = await _userManager.AddToRoleAsync(user, roleName);
                return addRoleResult.Succeeded;
            }

            return true;
        }

        public async Task<LoginResponseDto> Login(LoginRequestDto loginRequestDto)
        {
            if (loginRequestDto == null ||
                string.IsNullOrWhiteSpace(loginRequestDto.UserName) ||
                string.IsNullOrWhiteSpace(loginRequestDto.Password))
            {
                return new LoginResponseDto();
            }

            var normalizedUserName = loginRequestDto.UserName.Trim().ToLower();
            var user = await _appDb.ApplicationUsers.FirstOrDefaultAsync(
                x => x.UserName != null && x.UserName.ToLower() == normalizedUserName);

            if (user == null)
            {
                return new LoginResponseDto();
            }

            bool isValid = await _userManager.CheckPasswordAsync(user, loginRequestDto.Password);
            if (!isValid)
            {
                return new LoginResponseDto();
            }

            return await IssueTokenPairAsync(user);
        }

        public async Task<LoginResponseDto> RefreshTokenAsync(string refreshToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return new LoginResponseDto();
            }

            var incomingHash = HashSecret(refreshToken.Trim());
            var tokenEntries = await _appDb.UserTokens
                .Where(t => t.LoginProvider == TokenProviderName && t.Name == RefreshTokenName)
                .ToListAsync();

            foreach (var entry in tokenEntries)
            {
                var payload = DeserializePayload<RefreshTokenPayload>(entry.Value);
                if (payload == null || payload.ExpiresAtUtc <= DateTime.UtcNow)
                {
                    continue;
                }

                if (!FixedTimeEqualsHex(payload.TokenHash, incomingHash))
                {
                    continue;
                }

                var user = await _userManager.FindByIdAsync(entry.UserId);
                if (user == null)
                {
                    return new LoginResponseDto();
                }

                return await IssueTokenPairAsync(user);
            }

            return new LoginResponseDto();
        }

        public async Task<UserDto> Register(RegistrationRequestDto registrationRequestDto)
        {
            if (registrationRequestDto == null ||
                string.IsNullOrWhiteSpace(registrationRequestDto.EmailId) ||
                string.IsNullOrWhiteSpace(registrationRequestDto.Password))
            {
                return new UserDto();
            }

            ApplicationUser applicationUser = new ApplicationUser()
            {
                UserName = registrationRequestDto.EmailId,
                Email = registrationRequestDto.EmailId,
                NormalizedEmail = registrationRequestDto.EmailId.ToUpperInvariant(),
                Name = registrationRequestDto.Name,
                PhoneNumber = registrationRequestDto.PhoneNumber
            };

            try
            {
                var result = await _userManager.CreateAsync(applicationUser, registrationRequestDto.Password);
                if (result.Succeeded)
                {
                    var userToReturn = await _appDb.ApplicationUsers.FirstOrDefaultAsync(
                        u => u.UserName == registrationRequestDto.EmailId);
                    if (userToReturn == null)
                    {
                        return new UserDto();
                    }

                    return new UserDto()
                    {
                        EmailId = userToReturn.Email ?? string.Empty,
                        Id = userToReturn.Id,
                        Name = userToReturn.Name,
                        PhoneNumber = userToReturn.PhoneNumber ?? string.Empty,
                    };
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while registering user {Email}", registrationRequestDto.EmailId);
            }

            return new UserDto();
        }

        public async Task<bool> ForgotPasswordAsync(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                return false;
            }

            var user = await _userManager.FindByEmailAsync(email.Trim());
            if (user == null)
            {
                // Avoid leaking account existence
                return true;
            }

            var otp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
            var payload = new ResetOtpPayload(
                HashSecret(otp),
                DateTime.UtcNow.AddMinutes(10),
                false);

            await _userManager.SetAuthenticationTokenAsync(
                user,
                TokenProviderName,
                ResetOtpTokenName,
                JsonSerializer.Serialize(payload));

            if (_environment.IsDevelopment())
            {
                _logger.LogInformation("[DEV ONLY] Password reset OTP generated for {Email}: {Otp}", user.Email, otp);
            }
            else
            {
                _logger.LogInformation("Password reset OTP generated for user {UserId}.", user.Id);
            }

            return true;
        }

        public async Task<bool> VerifyOtpAsync(string email, string otp)
        {
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(otp))
            {
                return false;
            }

            var user = await _userManager.FindByEmailAsync(email.Trim());
            if (user == null)
            {
                return false;
            }

            var rawToken = await _userManager.GetAuthenticationTokenAsync(user, TokenProviderName, ResetOtpTokenName);
            var payload = DeserializePayload<ResetOtpPayload>(rawToken);
            if (payload == null || payload.ExpiresAtUtc <= DateTime.UtcNow)
            {
                return false;
            }

            if (!FixedTimeEqualsHex(payload.OtpHash, HashSecret(otp.Trim())))
            {
                return false;
            }

            var verifiedPayload = payload with { IsVerified = true };
            await _userManager.SetAuthenticationTokenAsync(
                user,
                TokenProviderName,
                ResetOtpTokenName,
                JsonSerializer.Serialize(verifiedPayload));

            return true;
        }

        public async Task<bool> ResetPasswordAsync(string email, string otp, string newPassword)
        {
            if (string.IsNullOrWhiteSpace(email) ||
                string.IsNullOrWhiteSpace(otp) ||
                string.IsNullOrWhiteSpace(newPassword))
            {
                return false;
            }

            var user = await _userManager.FindByEmailAsync(email.Trim());
            if (user == null)
            {
                return false;
            }

            var rawToken = await _userManager.GetAuthenticationTokenAsync(user, TokenProviderName, ResetOtpTokenName);
            var payload = DeserializePayload<ResetOtpPayload>(rawToken);
            if (payload == null || payload.ExpiresAtUtc <= DateTime.UtcNow)
            {
                return false;
            }

            if (!FixedTimeEqualsHex(payload.OtpHash, HashSecret(otp.Trim())))
            {
                return false;
            }

            var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
            var resetResult = await _userManager.ResetPasswordAsync(user, resetToken, newPassword);
            if (!resetResult.Succeeded)
            {
                return false;
            }

            await _userManager.RemoveAuthenticationTokenAsync(user, TokenProviderName, ResetOtpTokenName);
            await _userManager.RemoveAuthenticationTokenAsync(user, TokenProviderName, RefreshTokenName);
            return true;
        }

        private async Task<LoginResponseDto> IssueTokenPairAsync(ApplicationUser user)
        {
            var roles = await _userManager.GetRolesAsync(user);
            var accessToken = _jwtTokenGenerate.GenerateToken(user, roles);

            var rawRefreshToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64))
                .Replace('+', '-')
                .Replace('/', '_')
                .TrimEnd('=');

            var payload = new RefreshTokenPayload(
                HashSecret(rawRefreshToken),
                DateTime.UtcNow.AddDays(7));

            await _userManager.SetAuthenticationTokenAsync(
                user,
                TokenProviderName,
                RefreshTokenName,
                JsonSerializer.Serialize(payload));

            return new LoginResponseDto
            {
                User = user.Email ?? user.UserName ?? string.Empty,
                Token = accessToken,
                RefreshToken = rawRefreshToken,
            };
        }

        private static string HashSecret(string rawValue)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawValue));
            return Convert.ToHexString(bytes);
        }

        private static bool FixedTimeEqualsHex(string expectedHex, string actualHex)
        {
            if (string.IsNullOrEmpty(expectedHex) || string.IsNullOrEmpty(actualHex))
            {
                return false;
            }
            var a = Encoding.UTF8.GetBytes(expectedHex);
            var b = Encoding.UTF8.GetBytes(actualHex);
            return CryptographicOperations.FixedTimeEquals(a, b);
        }

        private static T? DeserializePayload<T>(string? rawJson)
        {
            if (string.IsNullOrWhiteSpace(rawJson))
            {
                return default;
            }
            try
            {
                return JsonSerializer.Deserialize<T>(rawJson);
            }
            catch
            {
                return default;
            }
        }

        private sealed record RefreshTokenPayload(string TokenHash, DateTime ExpiresAtUtc);
        private sealed record ResetOtpPayload(string OtpHash, DateTime ExpiresAtUtc, bool IsVerified);
    }
}
