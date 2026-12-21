using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using ShoppingCart.Service.AuthApi.Models.Dto;
using ShoppingCart.Service.AuthApi.Services.IServices;

namespace ShoppingCart.Service.AuthApi.Controllers
{
    [Route("api/AuthApi")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ILogger<AuthController> _logger;
        private readonly IAuthService _authService;
        private readonly IValidator<RegistrationRequestDto> _registerValidator;
        private readonly IValidator<LoginRequestDto> _loginValidator;
        protected ResponseDto _responseDto;

        public AuthController(
            ILogger<AuthController> logger,
            IAuthService authService,
            IValidator<RegistrationRequestDto> registerValidator,
            IValidator<LoginRequestDto> loginValidator)
        {
            _logger = logger;
            _authService = authService;
            _registerValidator = registerValidator;
            _loginValidator = loginValidator;
            _responseDto = new();
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegistrationRequestDto registrationRequestDto, CancellationToken cancellationToken)
        {
            var validation = await _registerValidator.ValidateAsync(registrationRequestDto, cancellationToken);
            if (!validation.IsValid)
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = string.Join("; ", validation.Errors.Select(e => e.ErrorMessage));
                return BadRequest(_responseDto);
            }

            var registeredUser = await _authService.Register(registrationRequestDto);
            if (registeredUser == null || string.IsNullOrEmpty(registeredUser.EmailId))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Registration failed. Please check your input or use a different email.";
                return BadRequest(_responseDto);
            }

            var defaultRole = string.IsNullOrWhiteSpace(registrationRequestDto.Role)
                ? "CUSTOMER"
                : registrationRequestDto.Role.Trim().ToUpperInvariant();

            var roleAssigned = await _authService.AssignRole(registeredUser.EmailId, defaultRole);
            if (!roleAssigned)
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "User registered, but assigning default role failed.";
                return BadRequest(_responseDto);
            }

            _responseDto.Result = registeredUser;
            return Ok(_responseDto);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto loginRequestDto, CancellationToken cancellationToken)
        {
            var validation = await _loginValidator.ValidateAsync(loginRequestDto, cancellationToken);
            if (!validation.IsValid)
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = string.Join("; ", validation.Errors.Select(e => e.ErrorMessage));
                return BadRequest(_responseDto);
            }

            var loginResponse = await _authService.Login(loginRequestDto);
            if (loginResponse == null || string.IsNullOrEmpty(loginResponse.Token))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "username or password is incorrect";
                return BadRequest(_responseDto);
            }
            _responseDto.Result = loginResponse;
            return Ok(_responseDto);
        }

        [HttpPost("AssignRole")]
        public async Task<IActionResult> AssignRole([FromBody] RegistrationRequestDto registrationRequestDto)
        {
            if (registrationRequestDto == null || string.IsNullOrWhiteSpace(registrationRequestDto.EmailId))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "EmailId is required.";
                return BadRequest(_responseDto);
            }

            var targetRole = string.IsNullOrWhiteSpace(registrationRequestDto.Role)
                ? "CUSTOMER"
                : registrationRequestDto.Role.Trim().ToUpperInvariant();

            var assignRole = await _authService.AssignRole(registrationRequestDto.EmailId, targetRole);
            if (!assignRole)
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "username is incorrect";
                return BadRequest(_responseDto);
            }
            return Ok(_responseDto);
        }

        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequestDto requestDto)
        {
            if (requestDto == null || string.IsNullOrWhiteSpace(requestDto.RefreshToken))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Refresh token is required.";
                return BadRequest(_responseDto);
            }

            var refreshed = await _authService.RefreshTokenAsync(requestDto.RefreshToken);
            if (string.IsNullOrEmpty(refreshed.Token))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Invalid or expired refresh token.";
                return Unauthorized(_responseDto);
            }

            _responseDto.Result = refreshed;
            return Ok(_responseDto);
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto requestDto)
        {
            if (requestDto == null || string.IsNullOrWhiteSpace(requestDto.Email))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Valid email is required.";
                return BadRequest(_responseDto);
            }

            await _authService.ForgotPasswordAsync(requestDto.Email);
            _responseDto.Result = true;
            _responseDto.Message = "If an account exists for that email, a reset OTP has been generated.";
            return Ok(_responseDto);
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpRequestDto requestDto)
        {
            if (requestDto == null || string.IsNullOrWhiteSpace(requestDto.Email) || string.IsNullOrWhiteSpace(requestDto.Otp))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Email and OTP are required.";
                return BadRequest(_responseDto);
            }

            var isVerified = await _authService.VerifyOtpAsync(requestDto.Email, requestDto.Otp);
            if (!isVerified)
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Invalid or expired OTP.";
                return BadRequest(_responseDto);
            }

            _responseDto.Result = true;
            return Ok(_responseDto);
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto requestDto)
        {
            if (requestDto == null ||
                string.IsNullOrWhiteSpace(requestDto.Email) ||
                string.IsNullOrWhiteSpace(requestDto.Otp) ||
                string.IsNullOrWhiteSpace(requestDto.NewPassword))
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Email, OTP, and new password are required.";
                return BadRequest(_responseDto);
            }

            var succeeded = await _authService.ResetPasswordAsync(requestDto.Email, requestDto.Otp, requestDto.NewPassword);
            if (!succeeded)
            {
                _responseDto.IsSuccess = false;
                _responseDto.Message = "Unable to reset password. Verify your OTP and password requirements.";
                return BadRequest(_responseDto);
            }

            _responseDto.Result = true;
            _responseDto.Message = "Password has been reset successfully.";
            return Ok(_responseDto);
        }
    }
}
