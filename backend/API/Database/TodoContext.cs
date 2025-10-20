// Data/TodoContext.cs

using API.Application.Entities;
using Microsoft.EntityFrameworkCore;

#pragma warning disable IDE0130 // Namespace does not match folder structure
namespace API.Infrastructure.Data;

#pragma warning restore IDE0130 // Namespace does not match folder structure

public class TodoContext(DbContextOptions<TodoContext> options) : DbContext(options)
{
    public DbSet<TodoItem> TodoItems { get; set; }
    public DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Defining a unique index on the Email property
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
    }
}
