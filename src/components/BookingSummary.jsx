function BookingSummary({ bookingSummary }) {
  return (
    <div className="status-card success">
      <p className="panel-tag">Booking Confirmation</p>
      <h3>Tickets booked successfully.</h3>
      <p>
        {bookingSummary.userName}, your booking for{" "}
        <strong>{bookingSummary.eventName}</strong> is confirmed.
      </p>

      <div className="summary-grid">
        <div>
          <span>User Name</span>
          <strong>{bookingSummary.userName}</strong>
        </div>
        <div>
          <span>Event Name</span>
          <strong>{bookingSummary.eventName}</strong>
        </div>
        <div>
          <span>Tickets Booked</span>
          <strong>{bookingSummary.bookedTickets}</strong>
        </div>
        <div>
          <span>Total Amount</span>
          <strong>{`Rs. ${bookingSummary.totalAmount}`}</strong>
        </div>
      </div>
    </div>
  );
}

export default BookingSummary;
