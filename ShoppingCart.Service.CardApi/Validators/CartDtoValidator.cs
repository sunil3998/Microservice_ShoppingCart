using FluentValidation;
using ShoppingCart.Service.CartApi.Models.Dto;

namespace ShoppingCart.Service.CartApi.Validators
{
    public class CartUpsertDtoValidator : AbstractValidator<CartDto>
    {
        public CartUpsertDtoValidator()
        {
            RuleFor(x => x.CartHeader).NotNull().WithMessage("Cart header is required.");
            RuleFor(x => x.CartHeader.UserId)
                .NotEmpty().WithMessage("UserId is required.")
                .When(x => x.CartHeader != null);
            RuleFor(x => x.CartDetails)
                .NotEmpty().WithMessage("At least one cart item is required.");
            RuleForEach(x => x.CartDetails).ChildRules(item =>
            {
                item.RuleFor(i => i.ProductId)
                    .GreaterThan(0).WithMessage("ProductId must be greater than zero.");
                item.RuleFor(i => i.Count)
                    .GreaterThan(0).WithMessage("Count must be greater than zero.");
            });
        }
    }

    public class CartCouponDtoValidator : AbstractValidator<CartDto>
    {
        public CartCouponDtoValidator()
        {
            RuleFor(x => x.CartHeader).NotNull().WithMessage("Cart header is required.");
            RuleFor(x => x.CartHeader.UserId)
                .NotEmpty().WithMessage("UserId is required.")
                .When(x => x.CartHeader != null);
        }
    }
}
