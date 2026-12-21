using FluentValidation;
using ShoppingCart.Service.ProductApi.Models.Dto;

namespace ShoppingCart.Service.ProductApi.Validators
{
    public class ProductDtoValidator : AbstractValidator<ProductsDto>
    {
        public ProductDtoValidator()
        {
            RuleFor(x => x).NotNull().WithMessage("Product payload is required.");
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Product name is required.")
                .MaximumLength(200);
            RuleFor(x => x.CategoryName)
                .NotEmpty().WithMessage("Category name is required.")
                .MaximumLength(100);
            RuleFor(x => x.Description)
                .NotEmpty().WithMessage("Product description is required.")
                .MaximumLength(2000);
            RuleFor(x => x.Price)
                .GreaterThan(0).WithMessage("Product price must be greater than zero.");
        }
    }
}
