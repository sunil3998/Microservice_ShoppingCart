using FluentValidation;
using ShoppingCart.Coupon.Models.Dto;

namespace ShoppingCart.Coupon.Validators
{
    public class CouponDtoValidator : AbstractValidator<CouponsDto>
    {
        public CouponDtoValidator()
        {
            RuleFor(x => x).NotNull().WithMessage("Coupon payload is required.");
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Coupon code/title is required.")
                .MaximumLength(100);
            RuleFor(x => x.Type)
                .NotEmpty().WithMessage("Coupon type is required.")
                .MaximumLength(50);
            RuleFor(x => x.Discount)
                .GreaterThan(0).WithMessage("Discount must be greater than zero.");
            RuleFor(x => x.MinimumAmount)
                .GreaterThanOrEqualTo(0).WithMessage("Minimum amount cannot be negative.");
        }
    }
}
