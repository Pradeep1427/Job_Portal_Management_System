function BookingForm({
  formData,
  errors,
  soldOut,
  isSubmitting,
  onChange,
  onReset,
  onSubmit,
}) {
  return (
    <form className="booking-form glass-card" onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        <label>
          Name
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={onChange}
            placeholder="Enter your full name"
            disabled={soldOut || isSubmitting}
          />
          {errors.name ? <span className="error-text">{errors.name}</span> : null}
        </label>

        <label>
          Email ID
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={onChange}
            placeholder="Enter your email ID"
            disabled={soldOut || isSubmitting}
          />
          {errors.email ? (
            <span className="error-text">{errors.email}</span>
          ) : null}
        </label>

        <label>
          Department
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={onChange}
            placeholder="Enter your department"
            disabled={soldOut || isSubmitting}
          />
          {errors.department ? (
            <span className="error-text">{errors.department}</span>
          ) : null}
        </label>

        <label>
          Number of Tickets
          <input
            type="number"
            name="ticketCount"
            value={formData.ticketCount}
            onChange={onChange}
            placeholder="Enter ticket count"
            min="1"
            disabled={soldOut || isSubmitting}
          />
          {errors.ticketCount ? (
            <span className="error-text">{errors.ticketCount}</span>
          ) : null}
        </label>
      </div>

      <div className="button-row">
        <button
          type="submit"
          className="primary-button"
          disabled={soldOut || isSubmitting}
        >
          {isSubmitting ? "Processing..." : "Confirm Booking"}
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={onReset}
          disabled={soldOut || isSubmitting}
        >
          Reset Form
        </button>
      </div>
    </form>
  );
}

export default BookingForm;
