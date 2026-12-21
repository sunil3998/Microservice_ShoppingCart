using Microsoft.EntityFrameworkCore;
using ShoppingCart.Service.CartApi.Data;
using ShoppingCart.Service.CartApi.Models;
using ShoppingCart.Service.CartApi.Repositories.IRepositories;

namespace ShoppingCart.Service.CartApi.Repositories
{
    public class CartRepository : ICartRepository
    {
        private readonly AppDbContext _context;

        public CartRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<CartHeaderModel?> GetHeaderByUserIdAsync(string userId, bool asNoTracking = true, CancellationToken cancellationToken = default)
        {
            var query = asNoTracking
                ? _context.CartHeaderModels.AsNoTracking()
                : _context.CartHeaderModels;

            return await query.FirstOrDefaultAsync(x => x.UserId == userId, cancellationToken);
        }

        public async Task<CartHeaderModel?> GetHeaderByIdAsync(int cartHeaderId, CancellationToken cancellationToken = default)
        {
            return await _context.CartHeaderModels
                .FirstOrDefaultAsync(x => x.Id == cartHeaderId, cancellationToken);
        }

        public async Task<List<CartDetailsModel>> GetDetailsByHeaderIdAsync(int cartHeaderId, CancellationToken cancellationToken = default)
        {
            return await _context.CartDetailsModels
                .AsNoTracking()
                .Where(x => x.CartHeaderId == cartHeaderId)
                .ToListAsync(cancellationToken);
        }

        public async Task<CartDetailsModel?> GetDetailsByIdAsync(int cartDetailsId, CancellationToken cancellationToken = default)
        {
            return await _context.CartDetailsModels
                .FirstOrDefaultAsync(x => x.Id == cartDetailsId, cancellationToken);
        }

        public async Task<CartDetailsModel?> GetDetailsByHeaderAndProductAsync(int cartHeaderId, int productId, CancellationToken cancellationToken = default)
        {
            return await _context.CartDetailsModels
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.ProductId == productId && x.CartHeaderId == cartHeaderId, cancellationToken);
        }

        public async Task<int> CountDetailsByHeaderIdAsync(int cartHeaderId, CancellationToken cancellationToken = default)
        {
            return await _context.CartDetailsModels
                .AsNoTracking()
                .CountAsync(x => x.CartHeaderId == cartHeaderId, cancellationToken);
        }

        public async Task<CartHeaderModel> AddHeaderAsync(CartHeaderModel header, CancellationToken cancellationToken = default)
        {
            await _context.CartHeaderModels.AddAsync(header, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            return header;
        }

        public async Task UpdateHeaderAsync(CartHeaderModel header, CancellationToken cancellationToken = default)
        {
            _context.CartHeaderModels.Update(header);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task RemoveHeaderAsync(CartHeaderModel header, CancellationToken cancellationToken = default)
        {
            _context.CartHeaderModels.Remove(header);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task AddDetailsAsync(CartDetailsModel details, CancellationToken cancellationToken = default)
        {
            await _context.CartDetailsModels.AddAsync(details, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task UpdateDetailsAsync(CartDetailsModel details, CancellationToken cancellationToken = default)
        {
            _context.CartDetailsModels.Update(details);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task RemoveDetailsAsync(CartDetailsModel details, CancellationToken cancellationToken = default)
        {
            _context.CartDetailsModels.Remove(details);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task RemoveDetailsRangeAsync(IEnumerable<CartDetailsModel> details, CancellationToken cancellationToken = default)
        {
            _context.CartDetailsModels.RemoveRange(details);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
