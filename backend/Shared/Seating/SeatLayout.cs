using System.Text.RegularExpressions;

namespace backend.Shared.Seating
{
    /// <summary>
    /// One standard layout for every hall: rows A–H with seats 1–12, labelled like "D6".
    /// Mirrors frontend/src/features/booking/seatLayout.ts.
    /// </summary>
    public static partial class SeatLayout
    {
        public const string Rows = "ABCDEFGH";
        public const int FirstSeatNumber = 1;
        public const int SeatsPerRow = 12;
        public const int MaxSeatsPerOrder = 10;

        [GeneratedRegex("^([A-Z])([0-9]{1,2})$")]
        private static partial Regex SeatLabelPattern();

        public static bool IsValidSeat(string label)
        {
            var match = SeatLabelPattern().Match(label);

            if (!IsSeatLabel(match))
                return false;

            var row = match.Groups[1].Value[0];
            var seatNumber = int.Parse(match.Groups[2].Value);
            var isKnownRow = Rows.Contains(row);
            var isAtLeastFirstSeat = seatNumber >= FirstSeatNumber;
            var isAtMostLastSeat = seatNumber <= SeatsPerRow;
            var isSeatNumberInRow = isAtLeastFirstSeat && isAtMostLastSeat;

            return isKnownRow && isSeatNumberInRow;
        }

        /// <summary>Row by row, then by seat number, so "D6" comes before "D10" (sortSeats in the frontend). Takes valid labels.</summary>
        public static List<string> Sort(IEnumerable<string> labels) => Sort(labels, label => label);

        /// <summary>Sorts things that have a seat, such as tickets, in the same seat order as <see cref="Sort(IEnumerable{string})"/>.</summary>
        public static List<T> Sort<T>(IEnumerable<T> items, Func<T, string> seatOf) =>
            items.OrderBy(item => seatOf(item)[0]).ThenBy(item => int.Parse(seatOf(item)[1..])).ToList();

        // A letter followed by a one- or two-digit number, like "D6".
        private static bool IsSeatLabel(Match match) => match.Success;
    }
}
