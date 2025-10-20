#pragma warning disable IDE0130 // Namespace does not match folder structure
namespace API.Application.UserService;

#pragma warning restore IDE0130 // Namespace does not match folder structure

using API.Domain;
using API.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

public class UserService(TodoContext context)
{
    public async Task<IEnumerable<User>> GetUsers()
    {
        return await context.Users.ToListAsync();
    }

    public async Task<User?> GetUserInfo(Guid id)
    {
        return await context.Users.FindAsync(id);
    }

    public async Task<User> CreateUser(User user)
    {
        context.Users.Add(user);
        await context.SaveChangesAsync();
        return user;
    }

    public async Task<User?> UpdateUser(User updatedUser)
    {
        var existingUser = await context.Users.FindAsync(updatedUser.Id);
        if (existingUser == null)
            return null;

        context.Entry(existingUser).CurrentValues.SetValues(updatedUser);
        await context.SaveChangesAsync();
        return existingUser;
    }

    public async Task<bool> DeleteUser(Guid id)
    {
        var user = await context.Users.FindAsync(id);
        if (user == null)
            return false;

        context.Users.Remove(user);
        await context.SaveChangesAsync();
        return true;
    }
}
