using FluentValidation;
using ShoppingCart.Service.OrdersApi.Models.Dto;

namespace ShoppingCart.Service.OrdersApi.Validators
{
    public class OrderCartDtoValidator : AbstractValidator<CartDto>
    {
        public OrderCartDtoValidator()
        {
            RuleFor(x => x.CartHeader).NotNull().WithMessage("Cart header is required.");
            RuleFor(x => x.CartDetails)
                .NotEmpty().WithMessage("Cart must contain at least one item.");
            RuleForEach(x => x.CartDetails).ChildRules(item =>
            {
                item.RuleFor(i => i.ProductId)
                    .GreaterThan(0).WithMessage("ProductId must be greater than zero.");
                item.RuleFor(i => i.Count)
                    .GreaterThan(0).WithMessage("Item quantity must be greater than zero.");
            });
        }
    }
}
