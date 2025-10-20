// Data/TodoContext.cs

using API.Application.Entities;
using Microsoft.EntityFrameworkCore;

namespace API.Database;

public class DataContext(DbContextOptions<DataContext> options) : DbContext(options)
{
    public DbSet<TodoItem> TodoItems { get; set; }
    public DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Defining a unique index on the Email property
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
    }
}
