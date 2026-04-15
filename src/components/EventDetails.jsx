function EventDetails({ event, soldOut, isLoading }) {
  if (isLoading || !event) {
    return (
      <div className="glass-card">
        <div className="card-header">
          <h2>Event Details</h2>
          <span className="ticket-badge">Syncing...</span>
        </div>
        <div className="detail-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="detail-item detail-loading" key={index}>
              <p>Loading</p>
              <h3>Fetching live event data...</h3>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const details = [
    { label: "Event Name", value: event.name },
    { label: "Department", value: event.department },
    { label: "Date", value: event.date },
    { label: "Time", value: event.time },
    { label: "Venue", value: event.venue },
    { label: "Ticket Price", value: `Rs. ${event.price}` },
    { label: "Available Tickets", value: event.availableTickets },
  ];

  return (
    <div className="glass-card">
      <div className="card-header">
        <h2>Event Details</h2>
        <span className={`ticket-badge ${soldOut ? "sold-out" : ""}`}>
          {soldOut ? "Sold Out" : `${event.availableTickets} seats open`}
        </span>
      </div>

      <div className="detail-grid">
        {details.map((item) => (
          <div className="detail-item" key={item.label}>
            <p>{item.label}</p>
            <h3>{item.value}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EventDetails;
