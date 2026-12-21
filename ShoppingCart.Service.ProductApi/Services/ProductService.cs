using AutoMapper;
using FluentValidation;
using ShoppingCart.Service.ProductApi.Models;
using ShoppingCart.Service.ProductApi.Models.Dto;
using ShoppingCart.Service.ProductApi.Repositories.IRepositories;
using ShoppingCart.Service.ProductApi.Services.IServices;

namespace ShoppingCart.Service.ProductApi.Services
{
    public class ProductService : IProductService
    {
        private static readonly HashSet<string> AllowedImageExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".jpg", ".jpeg", ".png", ".webp"
        };

        private readonly IProductRepository _productRepository;
        private readonly IMapper _mapper;
        private readonly IValidator<ProductsDto> _validator;
        private readonly ILogger<ProductService> _logger;

        public ProductService(
            IProductRepository productRepository,
            IMapper mapper,
            IValidator<ProductsDto> validator,
            ILogger<ProductService> logger)
        {
            _productRepository = productRepository;
            _mapper = mapper;
            _validator = validator;
            _logger = logger;
        }

        public async Task<ResponseDto> GetAllAsync(CancellationToken cancellationToken = default)
        {
            var response = new ResponseDto();
            try
            {
                var products = await _productRepository.GetAllAsync(cancellationToken);
                response.Result = _mapper.Map<IEnumerable<ProductsDto>>(products);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to load products.");
                response.IsSuccess = false;
                response.Message = "Unable to load products.";
            }
            return response;
        }

        public async Task<ResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            if (id <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid product ID is required." };
            }

            var response = new ResponseDto();
            try
            {
                var product = await _productRepository.GetByIdAsync(id, cancellationToken);
                if (product == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Product not found.";
                    return response;
                }
                response.Result = _mapper.Map<ProductsDto>(product);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to load product {ProductId}.", id);
                response.IsSuccess = false;
                response.Message = "Unable to load product details.";
            }
            return response;
        }

        public async Task<ResponseDto> CreateAsync(ProductsDto productsDto, string baseUrl, CancellationToken cancellationToken = default)
        {
            if (productsDto == null)
            {
                return new ResponseDto { IsSuccess = false, Message = "Product payload is required." };
            }

            var validation = await _validator.ValidateAsync(productsDto, cancellationToken);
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
                var product = _mapper.Map<ProductModel>(productsDto);
                if (productsDto.Image != null)
                {
                    if (!TrySaveProductImage(productsDto.Image, product, baseUrl, out var imageError))
                    {
                        return new ResponseDto { IsSuccess = false, Message = imageError };
                    }
                }
                else
                {
                    product.ImageUrl ??= string.Empty;
                }

                var created = await _productRepository.AddAsync(product, cancellationToken);
                response.Result = _mapper.Map<ProductsDto>(created);
                response.Message = "Product is added successfully.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to create product.");
                response.IsSuccess = false;
                response.Message = "Unable to create product.";
            }
            return response;
        }

        public async Task<ResponseDto> UpdateAsync(ProductsDto productsDto, string baseUrl, CancellationToken cancellationToken = default)
        {
            if (productsDto == null || productsDto.Id <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "Valid product payload and ID are required." };
            }

            var validation = await _validator.ValidateAsync(productsDto, cancellationToken);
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
                var existingProduct = await _productRepository.GetByIdAsync(productsDto.Id, cancellationToken);
                if (existingProduct == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Product not found.";
                    return response;
                }

                var product = _mapper.Map<ProductModel>(productsDto);
                if (productsDto.Image != null)
                {
                    if (!TrySaveProductImage(productsDto.Image, product, baseUrl, out var imageError))
                    {
                        return new ResponseDto { IsSuccess = false, Message = imageError };
                    }
                    DeleteLocalImageIfExists(existingProduct.ImageLocalPath);
                }
                else
                {
                    product.ImageUrl = string.IsNullOrWhiteSpace(productsDto.ImageUrl)
                        ? (existingProduct.ImageUrl ?? string.Empty)
                        : productsDto.ImageUrl;
                    product.ImageLocalPath = string.Equals(
                        product.ImageUrl,
                        existingProduct.ImageUrl,
                        StringComparison.Ordinal)
                        ? existingProduct.ImageLocalPath
                        : null;
                }

                var updated = await _productRepository.UpdateAsync(product, cancellationToken);
                response.Result = _mapper.Map<ProductsDto>(updated);
                response.Message = "Product is updated successfully.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update product {ProductId}.", productsDto.Id);
                response.IsSuccess = false;
                response.Message = "Unable to update product.";
            }
            return response;
        }

        public async Task<ResponseDto> DeleteAsync(int id, CancellationToken cancellationToken = default)
        {
            if (id <= 0)
            {
                return new ResponseDto { IsSuccess = false, Message = "A valid product ID is required." };
            }

            var response = new ResponseDto();
            try
            {
                var product = await _productRepository.GetByIdAsync(id, cancellationToken);
                if (product == null)
                {
                    response.IsSuccess = false;
                    response.Message = "Product not found.";
                    return response;
                }

                DeleteLocalImageIfExists(product.ImageLocalPath);
                await _productRepository.DeleteAsync(product, cancellationToken);
                response.Result = _mapper.Map<ProductsDto>(product);
                response.Message = "Product is deleted successfully.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to delete product {ProductId}.", id);
                response.IsSuccess = false;
                response.Message = "Unable to delete product.";
            }
            return response;
        }

        private static bool TrySaveProductImage(IFormFile file, ProductModel product, string baseUrl, out string error)
        {
            var extension = Path.GetExtension(file.FileName);
            if (string.IsNullOrEmpty(extension) || !AllowedImageExtensions.Contains(extension))
            {
                error = "Unsupported image file type. Allowed: .jpg, .jpeg, .png, .webp.";
                return false;
            }

            if (file.Length > 5 * 1024 * 1024)
            {
                error = "Image file size must not exceed 5 MB.";
                return false;
            }

            var safeFileName = $"{Guid.NewGuid():N}{extension}";
            var relativePath = Path.Combine("wwwroot", "ProductImages", safeFileName);
            var fullPath = Path.Combine(Directory.GetCurrentDirectory(), relativePath);
            Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);

            using (var fileStream = new FileStream(fullPath, FileMode.Create))
            {
                file.CopyTo(fileStream);
            }

            product.ImageLocalPath = relativePath;
            product.ImageUrl = $"{baseUrl}/ProductImages/{safeFileName}";
            error = string.Empty;
            return true;
        }

        private static void DeleteLocalImageIfExists(string? imageLocalPath)
        {
            if (string.IsNullOrWhiteSpace(imageLocalPath))
            {
                return;
            }

            var fullPath = Path.Combine(Directory.GetCurrentDirectory(), imageLocalPath);
            var fileInfo = new FileInfo(fullPath);
            if (fileInfo.Exists)
            {
                fileInfo.Delete();
            }
        }
    }
}
