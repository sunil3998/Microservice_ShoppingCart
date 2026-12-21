using Microsoft.EntityFrameworkCore;
using ShoppingCart.Coupon.Data;
using ShoppingCart.Coupon.Models;
using ShoppingCart.Coupon.Repositories.IRepositories;

namespace ShoppingCart.Coupon.Repositories
{
    public class CouponRepository : ICouponRepository
    {
        private readonly AppDbContext _context;

        public CouponRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<CouponModel>> GetAllAsync(CancellationToken cancellationToken = default)
        {
            return await _context.Coupons
                .AsNoTracking()
                .ToListAsync(cancellationToken);
        }

        public async Task<CouponModel?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            return await _context.Coupons
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        }

        public async Task<CouponModel?> GetByCodeAsync(string couponCode, CancellationToken cancellationToken = default)
        {
            return await _context.Coupons
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Title == couponCode, cancellationToken);
        }

        public async Task<CouponModel> AddAsync(CouponModel coupon, CancellationToken cancellationToken = default)
        {
            await _context.Coupons.AddAsync(coupon, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            return coupon;
        }

        public async Task<CouponModel> UpdateAsync(CouponModel coupon, CancellationToken cancellationToken = default)
        {
            _context.Coupons.Update(coupon);
            await _context.SaveChangesAsync(cancellationToken);
            return coupon;
        }

        public async Task DeleteAsync(CouponModel coupon, CancellationToken cancellationToken = default)
        {
            _context.Coupons.Remove(coupon);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
