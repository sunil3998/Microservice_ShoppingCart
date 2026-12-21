using AutoMapper;
using FluentValidation;
using ShoppingCart.Service.OrdersApi.Models;
using ShoppingCart.Service.OrdersApi.Models.Dto;
using ShoppingCart.Service.OrdersApi.Repositories.IRepositories;
using ShoppingCart.Service.OrdersApi.Service.IService;
using ShoppingCart.Service.OrdersApi.Utility;

namespace ShoppingCart.Service.OrdersApi.Service
{
    public class OrderApplicationService : IOrderApplicationService
    {
        private readonly IOrderRepository _orderRepository;
        private readonly IMapper _mapper;
        private readonly IProductService _productService;
        private readonly ICartService _cartService;
        private readonly ICouponService _couponService;
        private readonly IValidator<CartDto> _cartValidator;
        private readonly ILogger<OrderApplicationService> _logger;

        public OrderApplicationService(
            IOrderRepository orderRepository,
            IMapper mapper,
            IProductService productService,
            ICartService cartService,
            ICouponService couponService,
            IValidator<CartDto> cartValidator,
            ILogger<OrderApplicationService> logger)
        {
            _orderRepository = orderRepository;
            _mapper = mapper;
            _productService = productService;
            _cartService = cartService;
            _couponService = couponService;
            _cartValidator = cartValidator;
            _logger = logger;
        }

        public async Task<ResponseDto> GetAllOrdersAsync(string? authenticatedUserId, bool isAdmin, CancellationToken cancellationToken = default)
        {
            var response = new ResponseDto();
            try
            {
                var orders = isAdmin
                    ? await _orderRepository.GetAllAsync(cancellationToken)
                    : await _orderRepository.GetByUserIdAsync(authenticatedUserId ?? string.Empty, cancellationToken);

                response.Result = _mapper.Map<IEnumerable<OrderHeaderDto>>(orders);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve orders.");
                response.IsSuccess = false;
                response.Message = "Unable to retrieve orders.";
            }
            return response;
        }

        public async Task<ResponseDto> GetOrderByIdAsync(int orderId, string? authenticatedUserId, bool isAdmin, CancellationToken cancellationToken = default)
        {
            if (orderId <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid order ID is required." };
            }

            var response = new ResponseDto();
            try
            {
                var orderHeaderModel = await _orderRepository.GetByIdAsync(orderId, cancellationToken);
                if (orderHeaderModel == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Order not found.";
                    return response;
                }

                if (!isAdmin && orderHeaderModel.UserId != authenticatedUserId)
                {
                    response.IsSuccess = false;
                    response.Message = "You are not authorized to view this order.";
                    return response;
                }

                response.Result = _mapper.Map<OrderHeaderDto>(orderHeaderModel);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve order {OrderId}.", orderId);
                response.IsSuccess = false;
                response.Message = "Unable to retrieve order details.";
            }
            return response;
        }

        public async Task<ResponseDto> CreateOrderAsync(CartDto cartDto, string? authenticatedUserId, CancellationToken cancellationToken = default)
        {
            if (cartDto == null)
            {
                return new ResponseDto { IsSuccess = false, Message = "Cart payload is required." };
            }

            if (string.IsNullOrWhiteSpace(authenticatedUserId))
            {
                return new ResponseDto { IsSuccess = false, Message = "Authenticated user identity is required." };
            }

            var validation = await _cartValidator.ValidateAsync(cartDto, cancellationToken);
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
                var authoritativeProducts = (await _productService.GetProducts(cancellationToken)).ToDictionary(p => p.Id);
                var verifiedDetails = new List<OrderDetailsDto>();
                decimal computedSubtotal = 0m;

                foreach (var item in cartDto.CartDetails!)
                {
                    if (!authoritativeProducts.TryGetValue(item.ProductId, out var product) || !product.IsActive)
                    {
                        return new ResponseDto
                        {
                            IsSuccess = false,
                            Message = $"Product #{item.ProductId} is unavailable."
                        };
                    }

                    computedSubtotal += product.Price * item.Count;
                    verifiedDetails.Add(new OrderDetailsDto
                    {
                        ProductId = product.Id,
                        ProductName = product.Name,
                        Price = product.Price,
                        Count = item.Count
                    });
                }

                decimal computedDiscount = 0m;
                string? appliedCouponCode = null;
                if (!string.IsNullOrWhiteSpace(cartDto.CartHeader?.CouponCode))
                {
                    var coupon = await _couponService.GetCouponAsync(cartDto.CartHeader.CouponCode.Trim(), cancellationToken);
                    if (coupon != null && coupon.IsActive && computedSubtotal >= coupon.MinimumAmount)
                    {
                        computedDiscount = Math.Min(coupon.Discount, computedSubtotal);
                        appliedCouponCode = coupon.Title;
                    }
                }

                var orderHeaderDto = _mapper.Map<OrderHeaderDto>(cartDto.CartHeader);
                orderHeaderDto.UserId = authenticatedUserId;
                orderHeaderDto.CouponCode = appliedCouponCode;
                orderHeaderDto.Discount = computedDiscount.ToString("0.##");
                orderHeaderDto.OrderTotal = Math.Max(0m, computedSubtotal - computedDiscount);
                orderHeaderDto.OrderTime = DateTime.UtcNow;
                orderHeaderDto.OrderStatus = StaticData.Status_Pending;
                orderHeaderDto.OrderDetails = verifiedDetails;

                var orderHeaderModel = _mapper.Map<OrderHeaderModel>(orderHeaderDto);
                var createdOrder = await _orderRepository.AddAsync(orderHeaderModel, cancellationToken);

                orderHeaderDto.OrderHeaderId = createdOrder.OrderHeaderId;
                response.Result = orderHeaderDto;

                if (cartDto.CartHeader!.Id > 0)
                {
                    await _cartService.RemoveCartWhenCheckout(cartDto.CartHeader.Id, cancellationToken);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to create order for user {UserId}.", authenticatedUserId);
                response.IsSuccess = false;
                response.Message = "Unable to place order at this time.";
            }

            return response;
        }

        public async Task<ResponseDto> UpdateOrderStatusAsync(int orderId, string newStatus, CancellationToken cancellationToken = default)
        {
            if (orderId <= 0 || string.IsNullOrWhiteSpace(newStatus))
            {
                return new ResponseDto { IsSuccess = false, Message = "Valid orderId and status are required." };
            }

            var response = new ResponseDto();
            try
            {
                var updated = await _orderRepository.UpdateStatusAsync(orderId, newStatus, cancellationToken);
                if (!updated)
                {
                    response.IsSuccess = false;
                    response.Message = "Order not found.";
                    return response;
                }
                response.Result = true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update status for order {OrderId}.", orderId);
                response.IsSuccess = false;
                response.Message = "Unable to update order status.";
            }
            return response;
        }
    }
}
