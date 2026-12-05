namespace backend.Domain.Users
{
    // Stored in the database and in the JWT role claim by name (e.g. "Admin"), not by number.
    // Renaming a member requires a data migration; reordering is safe.
    public enum UserRole
    {
        User,
        Admin
    }
}
