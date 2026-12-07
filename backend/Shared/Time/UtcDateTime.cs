namespace backend.Shared.Time
{
    public static class UtcDateTime
    {
        /// <summary>
        /// PostgreSQL stores timestamps in UTC and Npgsql refuses other kinds. A value without a zone
        /// (e.g. a plain "2026-12-24" release date) is taken as UTC.
        /// </summary>
        public static DateTime From(DateTime dateTime) => dateTime.Kind switch
        {
            DateTimeKind.Utc => dateTime,
            DateTimeKind.Local => dateTime.ToUniversalTime(),
            _ => DateTime.SpecifyKind(dateTime, DateTimeKind.Utc),
        };
    }
}
