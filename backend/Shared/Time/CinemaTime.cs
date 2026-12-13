namespace backend.Shared.Time
{
    /// <summary>The cinema's local time (Europe/Warsaw). Screenings are stored in UTC.</summary>
    public static class CinemaTime
    {
        public static readonly TimeZoneInfo TimeZone =
            TimeZoneInfo.TryFindSystemTimeZoneById("Europe/Warsaw", out var timeZone) ? timeZone : TimeZoneInfo.Utc;

        public static DateTime ToLocal(DateTime utcDateTime) => TimeZoneInfo.ConvertTimeFromUtc(utcDateTime, TimeZone);
    }
}
