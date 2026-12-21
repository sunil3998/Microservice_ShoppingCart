using AutoMapper;
using FluentValidation;
using ShoppingCart.Coupon.Models;
using ShoppingCart.Coupon.Models.Dto;
using ShoppingCart.Coupon.Repositories.IRepositories;
using ShoppingCart.Coupon.Services.IServices;

namespace ShoppingCart.Coupon.Services
{
    public class CouponService : ICouponService
    {
        private readonly ICouponRepository _couponRepository;
        private readonly IMapper _mapper;
        private readonly IValidator<CouponsDto> _validator;
        private readonly ILogger<CouponService> _logger;

        public CouponService(
            ICouponRepository couponRepository,
            IMapper mapper,
            IValidator<CouponsDto> validator,
            ILogger<CouponService> logger)
        {
            _couponRepository = couponRepository;
            _mapper = mapper;
            _validator = validator;
            _logger = logger;
        }

        public async Task<ResponseDto> GetAllAsync(CancellationToken cancellationToken = default)
        {
            var response = new ResponseDto();
            try
            {
                var coupons = await _couponRepository.GetAllAsync(cancellationToken);
                response.Result = _mapper.Map<IEnumerable<CouponsDto>>(coupons);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to load coupons.");
                response.IsSuccess = false;
                response.Message = "Unable to load coupons.";
            }
            return response;
        }

        public async Task<ResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            if (id <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid coupon ID is required." };
            }

            var response = new ResponseDto();
            try
            {
                var coupon = await _couponRepository.GetByIdAsync(id, cancellationToken);
                if (coupon == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Coupon not found.";
                    return response;
                }
                response.Result = _mapper.Map<CouponsDto>(coupon);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to load coupon {CouponId}.", id);
                response.IsSuccess = false;
                response.Message = "Unable to load coupon.";
            }
            return response;
        }

        public async Task<ResponseDto> GetByCodeAsync(string couponCode, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(couponCode))
            {
                return new ResponseDto { IsSuccess = false, Message = "Coupon code is required." };
            }

            var response = new ResponseDto();
            try
            {
                var coupon = await _couponRepository.GetByCodeAsync(couponCode.Trim(), cancellationToken);
                if (coupon == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Coupon not found.";
                    return response;
                }
                response.Result = _mapper.Map<CouponsDto>(coupon);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to load coupon {CouponCode}.", couponCode);
                response.IsSuccess = false;
                response.Message = "Unable to load coupon.";
            }
            return response;
        }

        public async Task<ResponseDto> CreateAsync(CouponsDto couponsDto, CancellationToken cancellationToken = default)
        {
            if (couponsDto == null)
            {
                return new ResponseDto { IsSuccess = false, Message = "Coupon payload is required." };
            }

            var validation = await _validator.ValidateAsync(couponsDto, cancellationToken);
            if (!validation.IsValid)
            {
                return new ResponseDto
                {
                    IsSuccess = false,
                    Message = string.Join("; ", validation.Errors.Select(e => e.ErrorMessage))
                };
            }

            var response = new ResponseDto();
            try
            {
                var coupon = _mapper.Map<CouponModel>(couponsDto);
                var saved = await _couponRepository.AddAsync(coupon, cancellationToken);
                response.Result = _mapper.Map<CouponsDto>(saved);
                response.Message = "Coupon is added successfully.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to create coupon.");
                response.IsSuccess = false;
                response.Message = "Unable to create coupon.";
            }
            return response;
        }

        public async Task<ResponseDto> UpdateAsync(CouponsDto couponsDto, CancellationToken cancellationToken = default)
        {
            if (couponsDto == null || couponsDto.Id <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "Valid coupon payload and ID are required." };
            }

            var validation = await _validator.ValidateAsync(couponsDto, cancellationToken);
            if (!validation.IsValid)
            {
                return new ResponseDto
                {
                    IsSuccess = false,
                    Message = string.Join("; ", validation.Errors.Select(e => e.ErrorMessage))
                };
            }

            var response = new ResponseDto();
            try
            {
                var coupon = _mapper.Map<CouponModel>(couponsDto);
                var updated = await _couponRepository.UpdateAsync(coupon, cancellationToken);
                response.Result = _mapper.Map<CouponsDto>(updated);
                response.Message = "Coupon is updated successfully.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update coupon {CouponId}.", couponsDto.Id);
                response.IsSuccess = false;
                response.Message = "Unable to update coupon.";
            }
            return response;
        }

        public async Task<ResponseDto> DeleteAsync(int id, CancellationToken cancellationToken = default)
        {
            if (id <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid coupon ID is required." };
            }

            var response = new ResponseDto();
            try
            {
                var coupon = await _couponRepository.GetByIdAsync(id, cancellationToken);
                if (coupon == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Coupon not found.";
                    return response;
                }
                await _couponRepository.DeleteAsync(coupon, cancellationToken);
                response.Result = _mapper.Map<CouponsDto>(coupon);
                response.Message = "Coupon is deleted successfully.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to delete coupon {CouponId}.", id);
                response.IsSuccess = false;
                response.Message = "Unable to delete coupon.";
            }
            return response;
        }
    }
}
