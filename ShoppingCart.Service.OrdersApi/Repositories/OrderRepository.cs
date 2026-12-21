using Microsoft.EntityFrameworkCore;
using ShoppingCart.Service.OrdersApi.Data;
using ShoppingCart.Service.OrdersApi.Models;
using ShoppingCart.Service.OrdersApi.Repositories.IRepositories;

namespace ShoppingCart.Service.OrdersApi.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private readonly AppDbContext _context;

        public OrderRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<OrderHeaderModel>> GetAllAsync(CancellationToken cancellationToken = default)
        {
            return await _context.OrderHeaders
                .AsNoTracking()
                .Include(i => i.OrderDetails)
                .OrderByDescending(o => o.OrderHeaderId)
                .ToListAsync(cancellationToken);
        }

        public async Task<IEnumerable<OrderHeaderModel>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default)
        {
            return await _context.OrderHeaders
                .AsNoTracking()
                .Include(i => i.OrderDetails)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderHeaderId)
                .ToListAsync(cancellationToken);
        }

        public async Task<OrderHeaderModel?> GetByIdAsync(int orderId, CancellationToken cancellationToken = default)
        {
            return await _context.OrderHeaders
                .AsNoTracking()
                .Include(u => u.OrderDetails)
                .FirstOrDefaultAsync(x => x.OrderHeaderId == orderId, cancellationToken);
        }

        public async Task<OrderHeaderModel> AddAsync(OrderHeaderModel orderHeader, CancellationToken cancellationToken = default)
        {
            await _context.OrderHeaders.AddAsync(orderHeader, cancellationToken);
            await _context.SaveChangesAsync(cancellationToken);
            return orderHeader;
        }

        public async Task<bool> UpdateStatusAsync(int orderId, string newStatus, CancellationToken cancellationToken = default)
        {
            var orderHeader = await _context.OrderHeaders
                .FirstOrDefaultAsync(x => x.OrderHeaderId == orderId, cancellationToken);
            if (orderHeader == null)
            {
                return false;
            }

            orderHeader.OrderStatus = newStatus;
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
