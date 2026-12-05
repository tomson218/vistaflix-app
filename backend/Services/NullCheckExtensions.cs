using System.Diagnostics.CodeAnalysis;

namespace backend.Services
{
    /// <summary>
    /// Named null checks for readable conditions, e.g. <c>if (movie.IsMissing())</c>.
    /// Unlike a bool variable, they keep the compiler's null-state analysis: after
    /// <c>if (movie.IsMissing()) return;</c> the compiler knows <c>movie</c> is not null.
    /// </summary>
    public static class NullCheckExtensions
    {
        public static bool IsMissing<T>([NotNullWhen(false)] this T? value) where T : class => value is null;

        public static bool IsPresent<T>([NotNullWhen(true)] this T? value) where T : class => value is not null;

        /// <summary>True for null, empty or whitespace-only text.</summary>
        public static bool IsBlank([NotNullWhen(false)] this string? value) => string.IsNullOrWhiteSpace(value);
    }
}
