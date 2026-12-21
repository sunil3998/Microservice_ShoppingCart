using AutoMapper;
using ShoppingCart.Service.CardsApi.Models.Dto;
using ShoppingCart.Service.CartApi.Models;
using ShoppingCart.Service.CartApi.Models.Dto;
using ShoppingCart.Service.CartApi.Repositories.IRepositories;
using ShoppingCart.Service.CartApi.Service.IService;
using ShoppingCart.Service.CartApi.Validators;

namespace ShoppingCart.Service.CartApi.Service
{
    public class CartApplicationService : ICartApplicationService
    {
        private readonly ICartRepository _cartRepository;
        private readonly IMapper _mapper;
        private readonly IProductService _productService;
        private readonly ICouponService _couponService;
        private readonly CartUpsertDtoValidator _upsertValidator;
        private readonly CartCouponDtoValidator _couponValidator;
        private readonly ILogger<CartApplicationService> _logger;

        public CartApplicationService(
            ICartRepository cartRepository,
            IMapper mapper,
            IProductService productService,
            ICouponService couponService,
            CartUpsertDtoValidator upsertValidator,
            CartCouponDtoValidator couponValidator,
            ILogger<CartApplicationService> logger)
        {
            _cartRepository = cartRepository;
            _mapper = mapper;
            _productService = productService;
            _couponService = couponService;
            _upsertValidator = upsertValidator;
            _couponValidator = couponValidator;
            _logger = logger;
        }

        public async Task<ResponseDto> GetCartByUserIdAsync(string userId, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(userId))
            {
                return new ResponseDto { IsSuccess = false, Message = "UserId is required." };
            }

            var response = new ResponseDto();
            try
            {
                var cartHeaderEntity = await _cartRepository.GetHeaderByUserIdAsync(userId, asNoTracking: true, cancellationToken);
                if (cartHeaderEntity == null)
                {
                    response.Result = new CartDto
                    {
                        CartHeader = new CartHeaderDto { UserId = userId },
                        CartDetails = new List<CartDetailsDto>()
                    };
                    return response;
                }

                var cartDto = new CartDto
                {
                    CartHeader = _mapper.Map<CartHeaderDto>(cartHeaderEntity),
                    CartDetails = _mapper.Map<List<CartDetailsDto>>(
                        await _cartRepository.GetDetailsByHeaderIdAsync(cartHeaderEntity.Id, cancellationToken))
                };

                var products = (await _productService.GetProducts(cancellationToken)).ToDictionary(p => p.Id);

                foreach (var cartDetails in cartDto.CartDetails)
                {
                    if (products.TryGetValue(cartDetails.ProductId, out var product))
                    {
                        cartDetails.Product = product;
                        cartDto.CartHeader.CartTotal += cartDetails.Count * product.Price;
                    }
                }

                if (!string.IsNullOrEmpty(cartDto.CartHeader.CouponCode))
                {
                    var coupon = await _couponService.GetCoupon(cartDto.CartHeader.CouponCode, cancellationToken);
                    if (coupon != null && cartDto.CartHeader.CartTotal > coupon.MinimumAmount)
                    {
                        cartDto.CartHeader.Discount = coupon.Discount;
                        cartDto.CartHeader.CartTotal = Math.Max(0m, cartDto.CartHeader.CartTotal - coupon.Discount);
                    }
                }

                response.Result = cartDto;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve cart for user {UserId}.", userId);
                response.IsSuccess = false;
                response.Message = "Unable to load shopping cart.";
            }

            return response;
        }

        public async Task<ResponseDto> ApplyCouponAsync(CartDto cartDto, CancellationToken cancellationToken = default)
        {
            if (cartDto == null)
            {
                return new ResponseDto { IsSuccess = false, Message = "Cart payload is required." };
            }

            var validation = await _couponValidator.ValidateAsync(cartDto, cancellationToken);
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
                var cartFromDb = await _cartRepository.GetHeaderByUserIdAsync(cartDto.CartHeader.UserId!, asNoTracking: false, cancellationToken);
                if (cartFromDb == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Cart not found for user.";
                    return response;
                }

                cartFromDb.CouponCode = cartDto.CartHeader.CouponCode;
                await _cartRepository.UpdateHeaderAsync(cartFromDb, cancellationToken);
                response.Result = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to apply coupon.");
                response.IsSuccess = false;
                response.Message = "Unable to apply coupon.";
            }
            return response;
        }

        public async Task<ResponseDto> RemoveCouponAsync(CartDto cartDto, CancellationToken cancellationToken = default)
        {
            if (cartDto == null)
            {
                return new ResponseDto { IsSuccess = false, Message = "Cart payload is required." };
            }

            var validation = await _couponValidator.ValidateAsync(cartDto, cancellationToken);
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
                var cartFromDb = await _cartRepository.GetHeaderByUserIdAsync(cartDto.CartHeader.UserId!, asNoTracking: false, cancellationToken);
                if (cartFromDb == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Cart not found for user.";
                    return response;
                }

                cartFromDb.CouponCode = string.Empty;
                await _cartRepository.UpdateHeaderAsync(cartFromDb, cancellationToken);
                response.Result = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to remove coupon.");
                response.IsSuccess = false;
                response.Message = "Unable to remove coupon.";
            }
            return response;
        }

        public async Task<ResponseDto> UpsertCartAsync(CartDto cartDto, CancellationToken cancellationToken = default)
        {
            if (cartDto == null)
            {
                return new ResponseDto { IsSuccess = false, Message = "Cart payload is required." };
            }

            var validation = await _upsertValidator.ValidateAsync(cartDto, cancellationToken);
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
                var firstItem = cartDto.CartDetails!.First();
                var cartHeaderFromDb = await _cartRepository.GetHeaderByUserIdAsync(
                    cartDto.CartHeader.UserId!,
                    asNoTracking: true,
                    cancellationToken);

                if (cartHeaderFromDb == null)
                {
                    var cartHeaderModel = _mapper.Map<CartHeaderModel>(cartDto.CartHeader);
                    await _cartRepository.AddHeaderAsync(cartHeaderModel, cancellationToken);

                    firstItem.CartHeaderId = cartHeaderModel.Id;
                    var cartDetails = _mapper.Map<CartDetailsModel>(firstItem);
                    await _cartRepository.AddDetailsAsync(cartDetails, cancellationToken);
                }
                else
                {
                    var cartDetailsFromDb = await _cartRepository.GetDetailsByHeaderAndProductAsync(
                        cartHeaderFromDb.Id,
                        firstItem.ProductId,
                        cancellationToken);

                    if (cartDetailsFromDb == null)
                    {
                        firstItem.CartHeaderId = cartHeaderFromDb.Id;
                        await _cartRepository.AddDetailsAsync(_mapper.Map<CartDetailsModel>(firstItem), cancellationToken);
                    }
                    else
                    {
                        firstItem.Count += cartDetailsFromDb.Count;
                        firstItem.CartHeaderId = cartDetailsFromDb.CartHeaderId;
                        firstItem.Id = cartDetailsFromDb.Id;
                        await _cartRepository.UpdateDetailsAsync(_mapper.Map<CartDetailsModel>(firstItem), cancellationToken);
                    }
                }

                response.Result = cartDto;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to upsert shopping cart.");
                response.IsSuccess = false;
                response.Message = "Unable to update shopping cart.";
            }

            return response;
        }

        public async Task<ResponseDto> RemoveCartItemAsync(int cartDetailsId, CancellationToken cancellationToken = default)
        {
            if (cartDetailsId <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid cartDetailsId is required." };
            }

            var response = new ResponseDto();
            try
            {
                var cartDetailsModel = await _cartRepository.GetDetailsByIdAsync(cartDetailsId, cancellationToken);
                if (cartDetailsModel == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Cart item not found.";
                    return response;
                }

                var totalItemsInCart = await _cartRepository.CountDetailsByHeaderIdAsync(cartDetailsModel.CartHeaderId, cancellationToken);
                await _cartRepository.RemoveDetailsAsync(cartDetailsModel, cancellationToken);

                if (totalItemsInCart == 1)
                {
                    var cartHeaderToRemove = await _cartRepository.GetHeaderByIdAsync(cartDetailsModel.CartHeaderId, cancellationToken);
                    if (cartHeaderToRemove != null)
                    {
                        await _cartRepository.RemoveHeaderAsync(cartHeaderToRemove, cancellationToken);
                    }
                }

                response.Result = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to remove cart item {CartDetailsId}.", cartDetailsId);
                response.IsSuccess = false;
                response.Message = "Unable to remove item from cart.";
            }

            return response;
        }

        public async Task<ResponseDto> ClearCartByHeaderIdAsync(int cartHeaderId, CancellationToken cancellationToken = default)
        {
            if (cartHeaderId <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid cartHeaderId is required." };
            }

            var response = new ResponseDto();
            try
            {
                var cartDetails = await _cartRepository.GetDetailsByHeaderIdAsync(cartHeaderId, cancellationToken);
                if (cartDetails.Count > 0)
                {
                    await _cartRepository.RemoveDetailsRangeAsync(cartDetails, cancellationToken);
                }

                var cartHeaderToRemove = await _cartRepository.GetHeaderByIdAsync(cartHeaderId, cancellationToken);
                if (cartHeaderToRemove != null)
                {
                    await _cartRepository.RemoveHeaderAsync(cartHeaderToRemove, cancellationToken);
                }

                response.Result = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to clear cart {CartHeaderId} during checkout.", cartHeaderId);
                response.IsSuccess = false;
                response.Message = "Unable to clear cart.";
            }

            return response;
        }
    }
}
