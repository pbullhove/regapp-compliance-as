using API.Application.Entities;

namespace API.Database;

public static class DatabaseSeeder
{
    public static void SeedData(DataContext context)
    {
        var seedTodos = new List<(string Title, bool IsCompleted)>
        {
            ("Complete project documentation", false),
            ("Review pull requests", false),
            ("Update dependencies", true),
            ("Write unit tests", false),
            ("Fix bug in authentication", true),
            ("Deploy to production", false),
            ("Conduct code review", false),
            ("Optimize database queries", false),
            ("Implement new feature", false),
            ("Setup CI/CD pipeline", true)
        };

        // Upsert each todo item
        foreach (var (title, isCompleted) in seedTodos)
        {
            var existingTodo = context.TodoItems.FirstOrDefault(t => t.Title == title);
            if (existingTodo != null)
                existingTodo.IsCompleted = isCompleted;
            else
                context.TodoItems.Add(new TodoItem { Title = title, IsCompleted = isCompleted });
        }

        context.SaveChanges();
    }
}
