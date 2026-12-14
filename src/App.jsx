import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Receipt,
  CreditCard,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  Clock,
  Wallet,
  Hotel,
  Waves,
  ArrowDownRight,
  ChevronDown,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
  Trash2
} from "lucide-react";

import "./App.css";
import ContactSupport from "./pages/ContactSupport";
import { storage } from "./utils/storage";
const API_BASE_URL = import.meta.env.VITE_API_URL;

/* =========================================
   GST HELPERS
   All prices entered in the app are GST-INCLUSIVE.
   GST (5% = 2.5% CGST + 2.5% SGST) is backed out of the final amount.
========================================= */

const round2 = (n) => Number((Number(n) || 0).toFixed(2));

const splitInclusiveGst = (inclusiveTotal) => {
  const total = round2(inclusiveTotal);
  const taxable = round2(total / 1.05);
  const cgst = round2(taxable * 0.025);
  const sgst = round2(taxable * 0.025);
  const rounding = round2(total - (taxable + cgst + sgst)) || 0; // "|| 0" avoids "-0.00"
  return { taxable, cgst, sgst, rounding, total };
};

/* =========================================
   NAVIGATION
========================================= */

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Bookings", icon: CalendarDays },
  { name: "Services", icon: Sparkles },
  { name: "Billing & Invoices", icon: Receipt },
  { name: "Payments", icon: CreditCard },
];

/* =========================================
   BOOKINGS MANAGEMENT PAGE
========================================= */


function BookingsPage() {
  const roomCategories = ["Standard", "Deluxe", "Premium", "Villa"];
  const [bookings, setBookings] = useState(() => storage.get("bookings", []));
  const [customers, setCustomers] = useState(() => storage.get("customers", []));
  const [services] = useState(() => storage.get("services", []));
  const [bookingServices, setBookingServices] = useState(() => storage.get("bookingServices", []));
  const [invoices, setInvoices] = useState(() => storage.get("invoices", []));
  const [payments, setPayments] = useState(() => storage.get("payments", []));
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    customerId: "",
    full_name: "",
    phone: "",
    email: "",
    address: "",
    checkIn: "",
    checkOut: "",
    guests: "1",
    roomTypeId: "",
    roomCategory: "",
    roomPrice: "",
    selectedServices: {},
    paymentAmount: "",
    paymentMethod: "Cash",
    paymentNotes: ""
  });


  useEffect(() => {
    storage.set("bookings", bookings);
  }, [bookings]);

  useEffect(() => {
    storage.set("customers", customers);
  }, [customers]);

  useEffect(() => {
    storage.set("bookingServices", bookingServices);
  }, [bookingServices]);

  useEffect(() => {
    storage.set("invoices", invoices);
  }, [invoices]);

  useEffect(() => {
    storage.set("payments", payments);
  }, [payments]);

  const updateForm = (e) => {
    const { name, value } = e.target;

    if (name === "customerId") {
      const selectedCustomer = customers.find(
        customer => String(customer.id ?? customer.customer_id) === String(value)
      );

      setForm(previous => ({
        ...previous,
        customerId: value,
        full_name: selectedCustomer?.full_name || selectedCustomer?.name || "",
        phone: selectedCustomer?.phone || "",
        email: selectedCustomer?.email || "",
        address: selectedCustomer?.address || ""
      }));
      return;
    }

    setForm(previous => ({ ...previous, [name]: value }));
  };

  const nights = form.checkIn && form.checkOut
    ? Math.max(0, Math.ceil((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000))
    : 0;

  const selectedServiceLines = services
    .filter(service => service.is_active && Number(form.selectedServices[service.id] || 0) > 0)
    .map(service => ({
      serviceId: service.id,
      serviceName: service.service_name,
      quantity: Number(form.selectedServices[service.id]),
      unitPrice: Number(service.price),
      total: Number(service.price) * Number(form.selectedServices[service.id])
    }));

  const roomAmount = form.roomCategory && Number(form.roomPrice) > 0
    ? Number(form.roomPrice) * nights
    : 0;
  const servicesAmount = selectedServiceLines.reduce((sum, item) => sum + item.total, 0);
  const grandTotal = round2(roomAmount + servicesAmount); // inclusive of GST
  const { taxable: subtotal, cgst, sgst, rounding } = splitInclusiveGst(grandTotal);
  const gst = round2(cgst + sgst);

  const closeForm = () => {
    setShowForm(false);
    setStep(1);
    setForm({
      customerId: "",
      full_name: "", phone: "", email: "", address: "",
      checkIn: "", checkOut: "", guests: "1", roomTypeId: "",
      roomCategory: "", roomPrice: "", selectedServices: {}, paymentAmount: "",
      paymentMethod: "Cash", paymentNotes: ""
    });
  };

  const goNext = () => {
    if (step === 1) {
      const selectedCustomer = customers.find(
        customer => String(customer.id ?? customer.customer_id) === String(form.customerId)
      );
      if (!selectedCustomer) {
        alert(customers.length
          ? "Please select a customer from the Customers page."
          : "Please add a customer in the Customers page before creating a booking.");
        return;
      }
    }
    if (step === 2) {
      if (!form.checkIn || !form.checkOut || form.checkOut <= form.checkIn) {
        alert("Please select valid check-in and check-out dates.");
        return;
      }
      if (!form.roomCategory) {
        alert("Please select a room category.");
        return;
      }
      if (!form.roomPrice || Number(form.roomPrice) <= 0) {
        alert("Please enter a valid room price.");
        return;
      }
      if (Number(form.guests) < 1) {
        alert("Please enter at least one guest.");
        return;
      }
    }
    setStep(previous => Math.min(4, previous + 1));
  };

  const saveBooking = () => {
    if (!form.roomCategory || Number(form.roomPrice) <= 0 || nights < 1) {
      alert("Please complete the booking and room details.");
      setStep(2);
      return;
    }

    const customer = customers.find(
      item => String(item.id ?? item.customer_id) === String(form.customerId)
    );

    if (!customer) {
      alert("Please select a valid customer from the Customers page.");
      setStep(1);
      return;
    }

    const customerName = customer.full_name || customer.name || "";
    const phone = customer.phone || "";
    const email = customer.email || "";
    const address = customer.address || "";

    const bookingId = Date.now();
    const bookingNumber = `MER-${String(bookingId).slice(-6)}`;
    const booking = {
      id: bookingId,
      bookingNumber,
      customerId: customer.id ?? customer.customer_id,
      customerName,
      phone,
      email,
      address,
      roomTypeId: form.roomCategory,
      roomTypeName: form.roomCategory,
      roomCategory: form.roomCategory,
      roomCount: 1,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      guests: Number(form.guests),
      pricePerNight: Number(form.roomPrice),
      totalAmount: roomAmount,
      status: "Confirmed",
      createdAt: new Date().toISOString()
    };

    const serviceRecords = selectedServiceLines.map((item, index) => ({
      id: bookingId + index + 1,
      bookingId,
      bookingNumber,
      customerName: booking.customerName,
      serviceId: item.serviceId,
      serviceName: item.serviceName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.total,
      createdAt: new Date().toISOString()
    }));

    const invoiceItems = [
      { description: `${form.roomCategory} (${nights} night(s))`, quantity: nights, unitPrice: Number(form.roomPrice), total: roomAmount },
      ...selectedServiceLines.map(item => ({
        description: item.serviceName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total
      }))
    ];

    const invoice = {
      id: bookingId + 100,
      invoiceNumber: `MER-${bookingId}`,
      bookingId,
      bookingNumber,
      customerName: booking.customerName,
      customerPhone: phone,
      type: "Final",
      date: new Date().toISOString(),
      items: invoiceItems,
      subtotal,
      cgst,
      sgst,
      tax: gst,
      rounding,
      total: grandTotal,
      status: "Generated"
    };

    const paidAmount = Number(form.paymentAmount || 0);
    if (paidAmount < 0 || paidAmount > grandTotal) {
      alert("Payment amount must be between ₹0 and the final total.");
      setStep(4);
      return;
    }

    const payment = paidAmount > 0 ? {
      id: bookingId + 200,
      bookingId,
      bookingNumber,
      customerName: booking.customerName,
      amount: paidAmount,
      method: form.paymentMethod,
      notes: form.paymentNotes.trim(),
      status: "Completed",
      date: new Date().toISOString()
    } : null;

    setBookings(previous => [...previous, booking]);
    if (serviceRecords.length) setBookingServices(previous => [...previous, ...serviceRecords]);
    setInvoices(previous => [invoice, ...previous]);
    if (payment) setPayments(previous => [payment, ...previous]);

    alert(`Booking ${bookingNumber} saved and invoice ${invoice.invoiceNumber} generated.`);
    closeForm();
  };

  const cancelBooking = (bookingId) => {
    if (!window.confirm("Cancel this booking?")) return;
    setBookings(previous => previous.map(booking =>
      booking.id === bookingId ? { ...booking, status: "Cancelled" } : booking
    ));
  };

  const deleteBooking = (bookingId) => {
    const booking = bookings.find(item => String(item.id) === String(bookingId));
    if (!booking) return;

    const confirmed = window.confirm(
      `Permanently delete booking ${booking.bookingNumber || bookingId}? Its linked invoices, payments and service entries will also be deleted. Customer details will remain in Customers.`
    );
    if (!confirmed) return;

    setBookings(previous =>
      previous.filter(item => String(item.id) !== String(bookingId))
    );
    setBookingServices(previous =>
      previous.filter(item => String(item.bookingId) !== String(bookingId))
    );
    setInvoices(previous =>
      previous.filter(item => String(item.bookingId) !== String(bookingId))
    );
    setPayments(previous =>
      previous.filter(item => String(item.bookingId) !== String(bookingId))
    );
  };

  const filteredBookings = bookings.filter(booking =>
    `${booking.customerName} ${booking.bookingNumber} ${booking.roomTypeName}`
      .toLowerCase().includes(search.toLowerCase())
  );
  const confirmedBookings = bookings.filter(booking => booking.status === "Confirmed");

  const steps = ["Select Customer", "Booking & Rooms", "Services", "Payment & Invoice"];

  return (
    <div className="rooms-page">
      <section className="rooms-welcome">
        <div>
          <div className="section-kicker">RESERVATIONS</div>
          <h2>Bookings</h2>
          <p>Manage guest reservations with a simple four-step process.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(true)}>
          <Plus size={17} /> New booking
        </button>
      </section>

      <section className="room-summary-grid">
        <article className="room-summary-card"><span>Total bookings</span><strong>{bookings.length}</strong><small>All reservations</small></article>
        <article className="room-summary-card"><span>Confirmed</span><strong>{confirmedBookings.length}</strong><small>Active reservations</small></article>
        <article className="room-summary-card"><span>Cancelled</span><strong>{bookings.filter(b => b.status === "Cancelled").length}</strong><small>Cancelled bookings</small></article>
      </section>

      <section className="surface-card rooms-inventory">
        <div className="rooms-toolbar">
          <div>
            <div className="section-kicker">RESERVATION LIST</div>
            <h3>Guest bookings</h3>
            <p>Search and manage resort reservations.</p>
          </div>
          <label className="search-field">
            <Search size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search guest or booking..." />
          </label>
        </div>
        <div className="table-wrap">
          <table className="booking-table">
            <thead><tr><th>BOOKING ID</th><th>GUEST</th><th>ROOM CATEGORY</th><th>CHECK-IN</th><th>CHECK-OUT</th><th>GUESTS</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filteredBookings.map(booking => (
                <tr key={booking.id}>
                  <td>{booking.bookingNumber}</td>
                  <td><strong>{booking.customerName}</strong><br /><small>{booking.phone}</small></td>
                  <td>{booking.roomTypeName}</td>
                  <td>{booking.checkIn}</td>
                  <td>{booking.checkOut}</td>
                  <td>{booking.guests}</td>
                  <td><span className={`status-pill ${booking.status === "Confirmed" ? "available" : "cancelled"}`}>{booking.status}</span></td>
                  <td className="booking-actions">
                    {booking.status === "Confirmed" && (
                      <button type="button" className="filter-button" onClick={() => cancelBooking(booking.id)}>Cancel</button>
                    )}
                    <button
                      type="button"
                      className="filter-button delete-action"
                      onClick={() => deleteBooking(booking.id)}
                      aria-label={`Delete booking ${booking.bookingNumber}`}
                      title="Delete booking"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && <tr><td colSpan="8" className="empty-state">No bookings found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="room-modal-overlay" onClick={closeForm}>
          <section className="room-modal booking-wizard-modal" onClick={e => e.stopPropagation()}>
            <div className="room-modal-header">
              <div>
                <div className="section-kicker">NEW RESERVATION · STEP {step} OF 4</div>
                <h3>{steps[step - 1]}</h3>
                <p>Complete each section in order to create the guest booking.</p>
              </div>
              <button type="button" className="icon-button" onClick={closeForm} aria-label="Close form"><X size={20} /></button>
            </div>

            <div className="booking-wizard-progress">
              {steps.map((label, index) => (
                <div className={`booking-wizard-step ${step === index + 1 ? "active" : ""} ${step > index + 1 ? "done" : ""}`} key={label}>
                  <span>{index + 1}</span><small>{label}</small>
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="booking-wizard-content">
                <h4>Select Existing Customer</h4>
                <p className="booking-wizard-help">Customer details are taken directly from the Customers page. To add or edit a guest, use the Customers page first.</p>
                <div className="room-form-grid">
                  <label>Customer *
                    <select name="customerId" value={form.customerId} onChange={updateForm} required>
                      <option value="">Select a saved customer</option>
                      {customers.map(customer => {
                        const customerId = customer.id ?? customer.customer_id;
                        const customerName = customer.full_name || customer.name || "Unnamed customer";
                        return (
                          <option key={customerId} value={customerId}>
                            {customerName} — {customer.phone || "No phone"}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                </div>
                {form.customerId && (
                  <div className="booking-customer-summary">
                    <strong>{form.full_name}</strong>
                    <span>Phone: {form.phone || "—"}</span>
                    <span>Email: {form.email || "—"}</span>
                    <span>Address: {form.address || "—"}</span>
                  </div>
                )}
                {!customers.length && (
                  <p className="booking-wizard-help">No customers found. Please add a customer on the Customers page before creating a booking.</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="booking-wizard-content">
                <h4>Booking & Room Type</h4>
                <p className="booking-wizard-help">Choose the stay dates and accommodation category.</p>
                <div className="room-form-grid">
                  <label>Check-in date *<input type="date" name="checkIn" value={form.checkIn} onChange={updateForm} /></label>
                  <label>Check-out date *<input type="date" name="checkOut" value={form.checkOut} min={form.checkIn || undefined} onChange={updateForm} /></label>
                  <label>Number of guests *<input type="number" min="1" name="guests" value={form.guests} onChange={updateForm} /></label>
                  <label>Room category *<select name="roomCategory" value={form.roomCategory} onChange={updateForm}><option value="">Select room category</option>{roomCategories.map(category => <option key={category} value={category}>{category}</option>)}</select></label>
                  <label>Room price per night (₹, incl. GST) *<input type="number" min="1" name="roomPrice" value={form.roomPrice} onChange={updateForm} placeholder="Enter room price" /></label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="booking-wizard-content">
                <h4>Services (If Any)</h4>
                <p className="booking-wizard-help">Select optional services and enter the required quantity.</p>
                {services.filter(service => service.is_active).length === 0 ? (
                  <p className="booking-wizard-empty">No active services are available. You can continue without services.</p>
                ) : (
                  <div className="booking-service-options">
                    {services.filter(service => service.is_active).map(service => (
                      <label className="booking-service-option" key={service.id}>
                        <span><strong>{service.service_name}</strong><small>₹{Number(service.price).toLocaleString("en-IN")} each</small></span>
                        <input type="number" min="0" value={form.selectedServices[service.id] || "0"} onChange={e => setForm(previous => ({ ...previous, selectedServices: { ...previous.selectedServices, [service.id]: e.target.value } }))} aria-label={`${service.service_name} quantity`} />
                      </label>
                    ))}
                  </div>
                )}
                <div className="booking-wizard-total-row"><span>Selected services total</span><strong>₹{servicesAmount.toLocaleString("en-IN")}</strong></div>
              </div>
            )}

            {step === 4 && (
              <div className="booking-wizard-content">
                <h4>Payment & Invoice</h4>
                <p className="booking-wizard-help">Review the bill, record any payment and generate the invoice.</p>
                <div className="booking-wizard-summary">
                  <div><span>Guest</span><strong>{form.full_name}</strong></div>
                  <div><span>Room category</span><strong>{form.roomCategory}</strong></div>
                  <div><span>Stay</span><strong>{nights} night(s)</strong></div>
                  <div><span>Room charges (incl. GST)</span><strong>₹{roomAmount.toLocaleString("en-IN")}</strong></div>
                  <div><span>Services (incl. GST)</span><strong>₹{servicesAmount.toLocaleString("en-IN")}</strong></div>
                  <div><span>Taxable amount</span><strong>₹{subtotal.toLocaleString("en-IN")}</strong></div>
                  <div><span>CGST (2.5%)</span><strong>₹{cgst.toLocaleString("en-IN")}</strong></div>
                  <div><span>SGST (2.5%)</span><strong>₹{sgst.toLocaleString("en-IN")}</strong></div>
                  <div className="grand"><span>Grand total</span><strong>₹{grandTotal.toLocaleString("en-IN")}</strong></div>
                </div>
                <div className="room-form-grid">
                  <label>Amount received (₹)<input type="number" min="0" max={grandTotal} step="0.01" name="paymentAmount" value={form.paymentAmount} onChange={updateForm} placeholder="Enter amount received" /></label>
                  <label>Payment method<select name="paymentMethod" value={form.paymentMethod} onChange={updateForm}><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option></select></label>
                  <label className="wizard-full-width">Payment notes<input name="paymentNotes" value={form.paymentNotes} onChange={updateForm} placeholder="Optional notes" /></label>
                </div>
                <p className="booking-wizard-balance">Balance due: <strong>₹{Math.max(0, grandTotal - Number(form.paymentAmount || 0)).toLocaleString("en-IN")}</strong></p>
              </div>
            )}

            <div className="room-modal-actions booking-wizard-actions">
              <button type="button" className="filter-button" onClick={step === 1 ? closeForm : () => setStep(previous => Math.max(1, previous - 1))}>{step === 1 ? "Cancel" : "Back"}</button>
              {step < 4 ? (
                <button type="button" className="primary-button" onClick={goNext}>Next: {steps[step]} <ArrowRight size={16} /></button>
              ) : (
                <button type="button" className="primary-button" onClick={saveBooking}>Confirm Booking & Generate Invoice</button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

/* =========================================
   CUSTOMERS MANAGEMENT PAGE
========================================= */


function CustomersPage() {
  const [customers, setCustomers] = useState(() =>
    storage.get("customers", [])
  );

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    address: ""
  });

  useEffect(() => {
    storage.set("customers", customers);
  }, [customers]);

  const resetForm = () => {
    setForm({
      full_name: "",
      phone: "",
      email: "",
      address: ""
    });
    setEditingCustomer(null);
    setShowForm(false);
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);

    setForm({
      full_name: customer.full_name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || ""
    });

    setShowForm(true);
  };

  const saveCustomer = (e) => {
    e.preventDefault();

    if (!form.full_name.trim() || !form.phone.trim()) {
      alert("Please enter customer name and phone number.");
      return;
    }

    const duplicatePhone = customers.some(customer =>
      customer.phone === form.phone.trim() &&
      customer.id !== editingCustomer?.id
    );

    if (duplicatePhone) {
      alert("This phone number already exists.");
      return;
    }

    if (editingCustomer) {
      setCustomers(previous =>
        previous.map(customer =>
          customer.id === editingCustomer.id
            ? {
                ...customer,
                full_name: form.full_name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                address: form.address.trim()
              }
            : customer
        )
      );

      alert("Customer updated successfully!");
    } else {
      const newCustomer = {
        id: Date.now(),
        customer_id: Date.now(),
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        createdAt: new Date().toISOString()
      };

      setCustomers(previous => [...previous, newCustomer]);

      alert("Customer added successfully!");
    }

    resetForm();
  };

  const handleDelete = (customerId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) return;

    setCustomers(previous =>
      previous.filter(customer => customer.id !== customerId)
    );
  };

  const filteredCustomers = customers.filter(customer =>
    `${customer.full_name} ${customer.phone} ${customer.email} ${customer.address}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="page-content">

      <div className="page-heading">
        <div>
          <p className="eyebrow">GUEST MANAGEMENT</p>
          <h1>Customers</h1>
          <p className="page-subtitle">
            Manage your resort guests and customer information.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          Add customer
        </button>
      </div>

      <div className="room-summary-grid">
        <div className="room-summary-card">
          <span>Total customers</span>
          <strong>{customers.length}</strong>
        </div>
      </div>

      <div className="table-card">

        <div className="table-toolbar">
          <div>
            <h3>All customers</h3>
            <p>Customer directory and contact details.</p>
          </div>

          <div className="search-box">
            <Search size={16} />
            <input
              placeholder="Search customers..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>CUSTOMER ID</th>
                <th>FULL NAME</th>
                <th>PHONE</th>
                <th>EMAIL</th>
                <th>ADDRESS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(customer => (
                  <tr key={customer.id}>
                    <td>
                      CUS-{String(customer.id).slice(-6)}
                    </td>
                    <td>
                      <strong>{customer.full_name}</strong>
                    </td>
                    <td>{customer.phone}</td>
                    <td>{customer.email || "-"}</td>
                    <td>{customer.address || "-"}</td>
                    <td>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => handleEdit(customer)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => handleDelete(customer.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal-card">

            <div className="modal-heading">
              <div>
                <p className="eyebrow">GUEST MANAGEMENT</p>
                <h2>
                  {editingCustomer
                    ? "Edit customer"
                    : "Add new customer"}
                </h2>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={resetForm}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveCustomer}>
              <div className="form-grid">

                <label>
                  Full name *
                  <input
                    required
                    value={form.full_name}
                    onChange={e =>
                      setForm({
                        ...form,
                        full_name: e.target.value
                      })
                    }
                    placeholder="Enter full name"
                  />
                </label>

                <label>
                  Phone number *
                  <input
                    required
                    value={form.phone}
                    onChange={e =>
                      setForm({
                        ...form,
                        phone: e.target.value
                      })
                    }
                    placeholder="Enter phone number"
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    value={form.email}
                    onChange={e =>
                      setForm({
                        ...form,
                        email: e.target.value
                      })
                    }
                    placeholder="Enter email address"
                  />
                </label>

                <label>
                  Address
                  <input
                    value={form.address}
                    onChange={e =>
                      setForm({
                        ...form,
                        address: e.target.value
                      })
                    }
                    placeholder="Enter address"
                  />
                </label>

              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  {editingCustomer
                    ? "Update customer"
                    : "Save customer"}
                </button>

              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

/* =========================================
   SERVICES MANAGEMENT PAGE
========================================= */


function ServicesPage() {
  const [services, setServices] = useState(() =>
    storage.get("services", [])
  );

  const [bookings, setBookings] = useState(() =>
    storage.get("bookings", [])
  );

  const [bookingServices, setBookingServices] = useState(() =>
    storage.get("bookingServices", [])
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [form, setForm] = useState({
    service_name: "",
    price: "",
    description: "",
    is_active: true
  });

  const [selectedBooking, setSelectedBooking] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    storage.set("services", services);
  }, [services]);

  useEffect(() => {
    storage.set("bookingServices", bookingServices);
  }, [bookingServices]);

  const resetForm = () => {
    setForm({
      service_name: "",
      price: "",
      description: "",
      is_active: true
    });

    setEditingService(null);
    setShowForm(false);
  };

  const handleEdit = (service) => {
    setEditingService(service);

    setForm({
      service_name: service.service_name,
      price: String(service.price),
      description: service.description || "",
      is_active: service.is_active
    });

    setShowForm(true);
  };

  const saveService = (e) => {
    e.preventDefault();

    if (!form.service_name.trim() || Number(form.price) <= 0) {
      alert("Enter a valid service name and price.");
      return;
    }

    if (editingService) {
      setServices(previous =>
        previous.map(service =>
          service.id === editingService.id
            ? {
                ...service,
                service_name: form.service_name.trim(),
                price: Number(form.price),
                description: form.description.trim(),
                is_active: form.is_active
              }
            : service
        )
      );

      alert("Service updated successfully!");
    } else {
      const newService = {
        id: Date.now(),
        service_id: Date.now(),
        service_name: form.service_name.trim(),
        price: Number(form.price),
        description: form.description.trim(),
        is_active: form.is_active
      };

      setServices(previous => [...previous, newService]);

      alert("Service added successfully!");
    }

    resetForm();
  };

  const toggleServiceStatus = (service) => {
    const newStatus = !service.is_active;

    if (!window.confirm(
      `${newStatus ? "Activate" : "Deactivate"} ${service.service_name}?`
    )) return;

    setServices(previous =>
      previous.map(item =>
        item.id === service.id
          ? { ...item, is_active: newStatus }
          : item
      )
    );
  };

  const addServiceToBooking = (e) => {
    e.preventDefault();

    if (!selectedBooking || !selectedService) {
      alert("Please select a booking and service.");
      return;
    }

    const booking = bookings.find(
      item => String(item.id) === String(selectedBooking)
    );

    const service = services.find(
      item => String(item.id) === String(selectedService)
    );

    if (!booking || !service) {
      alert("Booking or service not found.");
      return;
    }

    const qty = Number(quantity);

    if (qty < 1) {
      alert("Quantity must be at least 1.");
      return;
    }

    const newItem = {
      id: Date.now(),
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      customerName: booking.customerName,
      serviceId: service.id,
      serviceName: service.service_name,
      quantity: qty,
      unitPrice: service.price,
      total: service.price * qty,
      createdAt: new Date().toISOString()
    };

    setBookingServices(previous => [...previous, newItem]);

    alert("Service added to booking successfully!");

    setSelectedService("");
    setQuantity("1");
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.service_name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Active" && service.is_active) ||
      (statusFilter === "Inactive" && !service.is_active);

    return matchesSearch && matchesStatus;
  });

  const activeCount = services.filter(
    service => service.is_active
  ).length;

  const inactiveCount = services.length - activeCount;

  const formatCurrency = amount =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const activeBookings = bookings.filter(
    booking => booking.status !== "Cancelled"
  );

  return (
    <div className="page-content">

      <div className="page-heading">
        <div>
          <p className="eyebrow">RESORT OPERATIONS</p>
          <h1>Services</h1>
          <p className="page-subtitle">
            Manage additional services and guest charges.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          Add service
        </button>
      </div>

      <div className="room-summary-grid">
        <div className="room-summary-card">
          <span>Total services</span>
          <strong>{services.length}</strong>
        </div>

        <div className="room-summary-card">
          <span>Active services</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="room-summary-card">
          <span>Inactive services</span>
          <strong>{inactiveCount}</strong>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <h3>Service directory</h3>
            <p>Manage service names, prices and availability.</p>
          </div>

          <div className="search-box">
            <Search size={16} />
            <input
              placeholder="Search services..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="room-filters">
          <label>
            <span>Service status</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All services</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>SERVICE</th>
                <th>DESCRIPTION</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No services found.
                  </td>
                </tr>
              ) : (
                filteredServices.map(service => (
                  <tr key={service.id}>
                    <td><strong>{service.service_name}</strong></td>
                    <td>{service.description || "-"}</td>
                    <td>{formatCurrency(service.price)}</td>
                    <td>
                      <span className="status-pill">
                        {service.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => handleEdit(service)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="secondary-btn"
                        style={{ marginLeft: "8px" }}
                        onClick={() => toggleServiceStatus(service)}
                      >
                        {service.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <h3>Add service to a booking</h3>
            <p>Record extra services requested by a guest.</p>
          </div>
        </div>

        <form onSubmit={addServiceToBooking}>
          <div className="form-grid">

            <label>
              Select booking *
              <select
                required
                value={selectedBooking}
                onChange={e => setSelectedBooking(e.target.value)}
              >
                <option value="">Choose booking</option>
                {activeBookings.map(booking => (
                  <option key={booking.id} value={booking.id}>
                    {booking.bookingNumber} — {booking.customerName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Select service *
              <select
                required
                value={selectedService}
                onChange={e => setSelectedService(e.target.value)}
              >
                <option value="">Choose service</option>
                {services
                  .filter(service => service.is_active)
                  .map(service => (
                    <option key={service.id} value={service.id}>
                      {service.service_name} — {formatCurrency(service.price)}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Quantity *
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
              />
            </label>

          </div>

          <div className="modal-actions">
            <button type="submit" className="primary-btn">
              Add service to booking
            </button>
          </div>
        </form>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <h3>Booking service charges</h3>
            <p>Services recorded against guest reservations.</p>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>BOOKING</th>
                <th>GUEST</th>
                <th>SERVICE</th>
                <th>QUANTITY</th>
                <th>UNIT PRICE</th>
                <th>TOTAL</th>
              </tr>
            </thead>

            <tbody>
              {bookingServices.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No booking service charges yet.
                  </td>
                </tr>
              ) : (
                bookingServices.map(item => (
                  <tr key={item.id}>
                    <td>{item.bookingNumber}</td>
                    <td>{item.customerName}</td>
                    <td>{item.serviceName}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td><strong>{formatCurrency(item.total)}</strong></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal-card">

            <div className="modal-heading">
              <div>
                <p className="eyebrow">RESORT OPERATIONS</p>
                <h2>{editingService ? "Edit service" : "Add new service"}</h2>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={resetForm}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveService}>
              <div className="form-grid">

                <label>
                  Service name *
                  <input
                    required
                    value={form.service_name}
                    onChange={e =>
                      setForm({
                        ...form,
                        service_name: e.target.value
                      })
                    }
                    placeholder="e.g. Airport pickup"
                  />
                </label>

                <label>
                  Price (₹, incl. GST) *
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.price}
                    onChange={e =>
                      setForm({
                        ...form,
                        price: e.target.value
                      })
                    }
                    placeholder="Enter price"
                  />
                </label>

                <label>
                  Description
                  <input
                    value={form.description}
                    onChange={e =>
                      setForm({
                        ...form,
                        description: e.target.value
                      })
                    }
                    placeholder="Service details"
                  />
                </label>

                <label>
                  Service status
                  <select
                    value={String(form.is_active)}
                    onChange={e =>
                      setForm({
                        ...form,
                        is_active: e.target.value === "true"
                      })
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </label>

              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  {editingService ? "Update service" : "Save service"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}


/* =========================================
   BILLING & INVOICES PAGE
========================================= */


function BillingPage() {
  const [bookings] = useState(() => storage.get("bookings", []));
  const [customers] = useState(() => storage.get("customers", []));
  const [services] = useState(() => storage.get("services", []));
  const [bookingServices] = useState(() => storage.get("bookingServices", []));
  const [invoices, setInvoices] = useState(() => storage.get("invoices", []));
  const [payments, setPayments] = useState(() => storage.get("payments", []));

  const [selectedBooking, setSelectedBooking] = useState("");
  const [invoiceType, setInvoiceType] = useState("Final");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [extraItems, setExtraItems] = useState([]);

  useEffect(() => {
    storage.set("invoices", invoices);
  }, [invoices]);

  useEffect(() => {
    storage.set("payments", payments);
  }, [payments]);

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  const booking = bookings.find(
    b => String(b.id) === String(selectedBooking)
  );

  const customer = customers.find(
    c =>
      String(c.id) === String(booking?.customerId) ||
      String(c.customer_id) === String(booking?.customerId) ||
      c.full_name === booking?.customerName
  );

  const currentBookingInvoices = invoices.filter(
    invoice => String(invoice.bookingId) === String(booking?.id)
  );

  const currentBookingPayments = payments.filter(
    payment =>
      String(payment.bookingId) === String(booking?.id) &&
      payment.status === "Completed"
  );

  const totalPaid = currentBookingPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const accommodationAmount = Number(
    booking?.totalAmount ??
    booking?.total_booking_amount ??
    (
      Number(booking?.pricePerNight || 0) *
      Math.max(
        1,
        Math.ceil(
          (new Date(booking?.checkOut) - new Date(booking?.checkIn)) /
          (1000 * 60 * 60 * 24)
        )
      )
    )
  );

  const bookingServiceItems = bookingServices.filter(
    item => String(item.bookingId) === String(booking?.id)
  );

  const servicesTotal = bookingServiceItems.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  const extraTotal = extraItems.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0
  );

  // All charges are GST-inclusive; GST is backed out of the total.
  const invoiceTotal = round2(accommodationAmount + servicesTotal + extraTotal);
  const { taxable: invoiceSubtotal } = splitInclusiveGst(invoiceTotal);

  const balance = invoiceTotal - totalPaid;

  const addExtraItem = () => {
    setExtraItems(previous => [
      ...previous,
      {
        id: Date.now(),
        description: "",
        quantity: 1,
        unitPrice: ""
      }
    ]);
  };

  const updateExtraItem = (id, field, value) => {
    setExtraItems(previous =>
      previous.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const removeExtraItem = id => {
    setExtraItems(previous =>
      previous.filter(item => item.id !== id)
    );
  };

  const createInvoice = () => {
    if (!booking) {
      alert("Please select a booking.");
      return;
    }

    if (booking.status === "Cancelled") {
      alert("Cannot create an invoice for a cancelled booking.");
      return;
    }

    if (
      invoiceType === "Final" &&
      currentBookingInvoices.some(i => i.type === "Final")
    ) {
      alert("A final invoice already exists for this booking.");
      return;
    }

    if (accommodationAmount <= 0) {
      alert("Accommodation amount is invalid.");
      return;
    }

    if (
      extraItems.some(
        item =>
          !item.description.trim() ||
          Number(item.quantity) <= 0 ||
          Number(item.unitPrice) < 0
      )
    ) {
      alert("Please check all additional charges.");
      return;
    }

    const items = [
      {
        description: "Accommodation",
        quantity: 1,
        unitPrice: accommodationAmount,
        total: accommodationAmount
      },
      ...bookingServiceItems.map(item => ({
        description: item.serviceName,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.total)
      })),
      ...extraItems.map(item => ({
        description: item.description.trim(),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        total: Number(item.quantity) * Number(item.unitPrice)
      }))
    ];

    const total = round2(items.reduce((sum, item) => sum + item.total, 0));
    const { taxable: subtotal, cgst, sgst, rounding } = splitInclusiveGst(total);
    const tax = round2(cgst + sgst);

    const invoice = {
      id: Date.now(),
      invoiceNumber: `MER-${Date.now()}`,
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      customerName: booking.customerName,
      customerPhone: booking.phone || customer?.phone || "",
      type: invoiceType,
      date: new Date().toISOString(),
      items,
      subtotal,
      cgst,
      sgst,
      tax,
      rounding,
      total,
      status: "Generated"
    };

    setInvoices(previous => [invoice, ...previous]);
    setExtraItems([]);

    alert(`Invoice ${invoice.invoiceNumber} created successfully!`);
  };

  const savePayment = () => {
    if (!booking) {
      alert("Please select a booking.");
      return;
    }

    const amount = Number(paymentAmount);

    if (!amount || amount <= 0) {
      alert("Enter a valid payment amount.");
      return;
    }

    const payment = {
      id: Date.now(),
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      customerName: booking.customerName,
      amount,
      method: paymentMethod,
      notes: paymentNotes,
      status: "Completed",
      date: new Date().toISOString()
    };

    setPayments(previous => [payment, ...previous]);
    setPaymentAmount("");
    setPaymentNotes("");

    alert("Payment recorded successfully!");
  };


  const printInvoice = (invoice) => {
    const safeText = (value) =>
      String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character]));

    const formatAmount = (amount) =>
      Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

    const paidAmount = payments
      .filter(
        (payment) =>
          String(payment.bookingId) === String(invoice.bookingId) &&
          payment.status === "Completed"
      )
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

    const relatedBooking = bookings.find(
      (b) => String(b.id) === String(invoice.bookingId)
    );

    // Include services added later from the Services page as well as
    // services selected during booking creation, without duplicating lines.
    const invoiceItems = [...(invoice.items || [])];
    const linkedServices = bookingServices.filter(
      item => String(item.bookingId) === String(invoice.bookingId)
    );

    linkedServices.forEach(service => {
      const alreadyIncluded = invoiceItems.some(item =>
        String(item.description || "").trim().toLowerCase() ===
          String(service.serviceName || "").trim().toLowerCase() &&
        Number(item.quantity || 0) === Number(service.quantity || 0) &&
        Number(item.unitPrice || 0) === Number(service.unitPrice || 0)
      );

      if (!alreadyIncluded) {
        invoiceItems.push({
          description: service.serviceName || "Additional service",
          quantity: Number(service.quantity || 0),
          unitPrice: Number(service.unitPrice || 0),
          total: Number(service.total || (Number(service.quantity || 0) * Number(service.unitPrice || 0)))
        });
      }
    });

    // Every line amount is GST-inclusive; split each line into taxable + CGST + SGST
    const lineItems = invoiceItems.map(item => ({
      ...item,
      ...splitInclusiveGst(item.total)
    }));

    const subtotal = round2(lineItems.reduce((s, i) => s + i.taxable, 0));
    const cgstAmount = round2(lineItems.reduce((s, i) => s + i.cgst, 0));
    const sgstAmount = round2(lineItems.reduce((s, i) => s + i.sgst, 0));
    const grandTotal = round2(lineItems.reduce((s, i) => s + i.total, 0));
    const roundingAmount = round2(grandTotal - (subtotal + cgstAmount + sgstAmount)) || 0;
    const balanceDue = Math.max(0, grandTotal - paidAmount);

    const formatStayDate = (date) => {
      if (!date) return "—";
      const datePart = String(date).split("T")[0];
      const [year, month, day] = datePart.split("-");
      return year && month && day ? `${day}/${month}/${year}` : String(date);
    };

    const itemRows = lineItems
      .map(item => `
        <tr>
          <td class="description">${safeText(item.description)}</td>
          <td class="center">${Number(item.quantity || 0)}</td>
          <td class="right">Rs. ${formatAmount(item.taxable)}</td>
          <td class="right">Rs. ${formatAmount(item.cgst)}</td>
          <td class="right">Rs. ${formatAmount(item.sgst)}</td>
          <td class="right"><strong>Rs. ${formatAmount(item.total)}</strong></td>
        </tr>
      `).join("");

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to print invoices.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${safeText(invoice.invoiceNumber)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #26352d;
            background: #ffffff;
            margin: 0;
            padding: 30px;
          }

          .invoice {
            max-width: 850px;
            min-height: calc(297mm - 16mm);
            margin: auto;
            border: 1px solid #e5e7df;
            padding: 38px;
            display: flex;
            flex-direction: column;
          }

          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 25px;
            border-bottom: 3px solid #31533c;
            padding-bottom: 25px;
          }

          .brand {
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .logo {
            width: 85px;
            height: 85px;
            object-fit: contain;
          }
          .logo-fallback {
            width: 85px;
            height: 85px;
            border: 2px solid #b08a48;
            border-radius: 50%;
            display: none;
            align-items: center;
            justify-content: center;
            color: #244732;
            font-size: 28px;
            font-weight: 700;
          }

          .brand-name {
            color: #244732;
            font-size: 24px;
            font-weight: 700;
            margin: 0;
            letter-spacing: 1px;
          }

          .brand-subtitle {
            color: #a17b37;
            font-size: 12px;
            letter-spacing: 3px;
            margin-top: 7px;
          }

          .invoice-title {
            text-align: right;
          }

          .invoice-title h2 {
            margin: 0;
            font-size: 28px;
            color: #31533c;
            letter-spacing: 2px;
          }

          .invoice-title p {
            color: #a17b37;
            font-size: 12px;
            margin-top: 8px;
            letter-spacing: 2px;
          }

          .resort-details {
            margin-top: 22px;
            font-size: 12px;
            line-height: 1.8;
            color: #59645d;
          }

          .resort-details strong {
            color: #31533c;
          }

          .invoice-meta {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 30px 0;
          }

          .info-box {
            background: #f6f7f3;
            border: 1px solid #e4e8df;
            padding: 18px;
          }

          .info-box h3 {
            font-size: 12px;
            color: #a17b37;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            margin: 0 0 12px;
          }

          .info-box p {
            font-size: 13px;
            line-height: 1.8;
            margin: 3px 0;
          }

          .label {
            color: #718078;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
          }

          th {
            background: #31533c;
            color: white;
            padding: 13px 10px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          td {
            padding: 14px 10px;
            border-bottom: 1px solid #e8eae5;
            font-size: 13px;
          }

          .description {
            width: 34%;
          }

          .center {
            text-align: center;
          }

          .right {
            text-align: right;
          }

          .totals {
            width: 320px;
            margin-left: auto;
            margin-top: 25px;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            font-size: 13px;
            border-bottom: 1px solid #e8eae5;
          }

          .grand-total {
            background: #31533c;
            color: white;
            padding: 16px;
            margin-top: 10px;
            display: flex;
            justify-content: space-between;
            font-size: 17px;
            font-weight: bold;
          }

          .payment-box {
            margin-top: 30px;
            background: #f6f7f3;
            padding: 20px;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
          }

          .payment-box div {
            font-size: 12px;
            color: #647067;
          }

          .payment-box strong {
            display: block;
            color: #31533c;
            font-size: 16px;
            margin-top: 8px;
          }

          .footer {
            margin-top: auto;
            padding-top: 18px;
            text-align: center;
            border-top: 1px solid #e5e7df;
          }

          .footer h3 {
            color: #31533c;
            font-size: 18px;
            margin: 0 0 10px;
          }

          .footer p {
            color: #788179;
            font-size: 12px;
            line-height: 1.8;
          }

          .gold-line {
            width: 70px;
            height: 2px;
            background: #b99653;
            margin: 15px auto;
          }

          .signature-section {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            margin-top: 24px;
            margin-bottom: 12px;
            text-align: center;
          }

          .signature-line {
            width: 180px;
            border-top: 1px solid #31533c;
            margin-bottom: 8px;
          }

          .signature-title {
            font-size: 11px;
            font-weight: 600;
            color: #31533c;
            margin: 0;
          }

          .signature-company {
            font-size: 10px;
            color: #788179;
            margin-top: 4px;
          }

          @media print {
            body {
              padding: 0;
            }

            .invoice {
              border: none;
              padding: 7mm;
              max-width: 100%;
              min-height: calc(297mm - 16mm);
              margin: 0;
              display: flex;
              flex-direction: column;
            }

            .header { padding-bottom: 12px; gap: 12px; }
            .logo { width: 65px; height: 65px; object-fit: contain; }
            .brand-name { font-size: 20px; }
            .resort-details { margin-top: 12px; font-size: 10px; line-height: 1.5; }
            .invoice-meta { margin: 14px 0; gap: 12px; }
            .info-box { padding: 11px; }
            .info-box h3 { margin-bottom: 7px; }
            .info-box p { font-size: 10px; line-height: 1.45; }
            table { margin-top: 12px; }
            th { padding: 8px 7px; font-size: 9px; }
            td { padding: 8px 7px; font-size: 10px; }
            .totals { width: 280px; margin-top: 14px; }
            .total-row { padding: 6px 8px; font-size: 10px; }
            .grand-total { padding: 10px; font-size: 14px; }
            .payment-box { margin-top: 16px; padding: 12px; gap: 10px; }
            .payment-box div { font-size: 10px; }
            .payment-box strong { font-size: 13px; margin-top: 5px; }
            .signature-section { margin-top: 20px; margin-bottom: 10px; page-break-inside: avoid; }
            .footer { margin-top: auto; padding-top: 10px; }
            .footer h3 { font-size: 14px; margin-bottom: 6px; }
            .footer p { font-size: 9px; line-height: 1.4; margin: 4px 0; }
            .gold-line { margin: 8px auto; }
            .invoice-meta, table, .totals, .payment-box, .signature-section, .footer { page-break-inside: avoid; }

            @page {
              size: A4 portrait;
              margin: 8mm;
            }
          }
        </style>
      </head>

      <body>
        <div class="invoice">

          <!-- HEADER -->
          <div class="header">

            <div>
              <div class="brand">
                <img
                  src="${window.location.origin}/mango_logo.jpeg"
                  class="logo"
                  alt="Mango Estate & Resorts Logo"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'"
                />
                <div class="logo-fallback">ME</div>

                <div>
                  <h1 class="brand-name">
                    MANGO ESTATE<br />& RESORTS
                  </h1>
                  <div class="brand-subtitle">
                    LUXURY · NATURE · EXPERIENCE
                  </div>
                </div>
              </div>

              <div class="resort-details">
                <strong>Mango Estate & Resorts</strong><br/>
                Resort Address: 2-120, Nachahalli, Wanaparthy 509103<br/>
                Telangana, India<br/>
                Phone: 9640477283 <br/>
                Email: mangoestateresorts@gmail.com<br/>
                GSTIN: 36DAIPG1405G1Z4 <br/>
              </div>
            </div>

            <div class="invoice-title">
              <h2>TAX INVOICE</h2>
            </div>

          </div>

          <!-- INVOICE AND GUEST DETAILS -->
          <div class="invoice-meta">

            <div class="info-box">
              <h3>Invoice Details</h3>

              <p>
                <span class="label">Invoice No:</span>
                <strong>${safeText(invoice.invoiceNumber)}</strong>
              </p>

              <p>
                <span class="label">Invoice Date:</span>
                ${new Date(invoice.date).toLocaleDateString("en-IN")}
              </p>

              <p>
                <span class="label">Booking ID:</span>
                ${safeText(invoice.bookingNumber)}
              </p>

              <p>
                <span class="label">Invoice Type:</span>
                ${safeText(invoice.type)}
              </p>
            </div>

            <div class="info-box">
              <h3>Guest Details</h3>

              <p>
                <span class="label">Guest Name:</span>
                <strong>${safeText(invoice.customerName)}</strong>
              </p>

              <p>
                <span class="label">Phone:</span>
                ${safeText(invoice.customerPhone || "—")}
              </p>

              <p>
                <span class="label">Booking Reference:</span>
                ${safeText(invoice.bookingNumber)}
              </p>

              <p>
                <span class="label">Check-in:</span>
                <strong>${formatStayDate(relatedBooking?.checkIn)}</strong>
              </p>

              <p>
                <span class="label">Check-out:</span>
                <strong>${formatStayDate(relatedBooking?.checkOut)}</strong>
              </p>
            </div>

          </div>

          <!-- CHARGES -->
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Qty</th>
                <th class="right">Taxable</th>
                <th class="right">CGST</th>
                <th class="right">SGST</th>
                <th class="right">Total</th>
              </tr>
            </thead>

            <tbody>
              ${itemRows}
            </tbody>
          </table>

          <!-- TOTALS -->
          <div class="totals">

            <div class="total-row">
              <span>Taxable Amount</span>
              <strong>Rs. ${formatAmount(subtotal)}</strong>
            </div>

            <div class="total-row">
              <span>CGST @ 2.5%</span>
              <strong>Rs. ${formatAmount(cgstAmount)}</strong>
            </div>

            <div class="total-row">
              <span>SGST @ 2.5%</span>
              <strong>Rs. ${formatAmount(sgstAmount)}</strong>
            </div>

            <div class="total-row">
              <span>Rounding Adjustment</span>
              <strong>Rs. ${formatAmount(roundingAmount)}</strong>
            </div>

            <div class="grand-total">
              <span>GRAND TOTAL</span>
              <span>Rs. ${formatAmount(grandTotal)}</span>
            </div>

          </div>

          <!-- PAYMENT SUMMARY -->
          <div class="payment-box">

            <div>
              Amount Paid
              <strong>Rs. ${formatAmount(paidAmount)}</strong>
            </div>

            <div>
              Balance Due
              <strong>Rs. ${formatAmount(balanceDue)}</strong>
            </div>

            <div>
              Payment Status
              <strong>
                ${balanceDue <= 0 ? "PAID" : paidAmount > 0 ? "PARTIALLY PAID" : "UNPAID"}
              </strong>
            </div>

          </div>

            <div class="footer">
            <h3>Thank You for Staying With Us!</h3>

            <div class="gold-line"></div>

            <p>
              We hope you had a relaxing and memorable experience
              at Mango Estate & Resorts.
            </p>

            <p>
              Please contact us if you have any questions regarding this invoice.
            </p>

            <p>
              <strong>Mango Estate & Resorts · Telangana, India</strong>
            </p>

            <p>
              This invoice is generated electronically.
            </p>
          </div>

        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    const printImages = Array.from(printWindow.document.images);
    Promise.all(
      printImages.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      })
    ).then(() => {
      setTimeout(() => printWindow.print(), 300);
    });
  };

  const totalInvoiceValue = invoices.reduce(
    (sum, invoice) => sum + Number(invoice.total || 0),
    0
  );

  const totalPaymentValue = payments
    .filter(payment => payment.status === "Completed")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  return (
    <div className="page-content">

      <div className="page-heading">
        <div>
          <p className="eyebrow">FINANCIAL MANAGEMENT</p>
          <h1>Billing & Invoices</h1>
          <p className="page-subtitle">
            Manage accommodation charges, services, invoices and payments.
          </p>
        </div>
      </div>

      <div className="room-summary-grid">
        <div className="room-summary-card">
          <span>Total bookings</span>
          <strong>{bookings.length}</strong>
        </div>

        <div className="room-summary-card">
          <span>Total invoices</span>
          <strong>{invoices.length}</strong>
        </div>

        <div className="room-summary-card">
          <span>Invoice value</span>
          <strong>{formatCurrency(totalInvoiceValue)}</strong>
        </div>

        <div className="room-summary-card">
          <span>Payments received</span>
          <strong>{formatCurrency(totalPaymentValue)}</strong>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <h3>Select booking</h3>
            <p>Choose a guest reservation for billing.</p>
          </div>
        </div>

        <div className="form-grid">
          <label>
            Booking *
            <select
              value={selectedBooking}
              onChange={e => {
                setSelectedBooking(e.target.value);
                setExtraItems([]);
              }}
            >
              <option value="">Choose booking</option>
              {bookings.map(b => (
                <option key={b.id} value={b.id}>
                  {b.bookingNumber} — {b.customerName} — {b.roomTypeName}
                </option>
              ))}
            </select>
          </label>

          <label>
            Invoice type
            <select
              value={invoiceType}
              onChange={e => setInvoiceType(e.target.value)}
            >
              <option value="Booking">Booking / Advance Invoice</option>
              <option value="Final">Final Invoice</option>
            </select>
          </label>
        </div>
      </div>

      {booking && (
        <>
          <div className="table-card">
            <div className="table-toolbar">
              <div>
                <h3>Booking details</h3>
                <p>Billing overview for the selected reservation.</p>
              </div>
            </div>

            <div className="room-summary-grid">
              <div className="room-summary-card">
                <span>Guest</span>
                <strong>{booking.customerName}</strong>
              </div>

              <div className="room-summary-card">
                <span>Phone</span>
                <strong>{booking.phone || customer?.phone || "—"}</strong>
              </div>

              <div className="room-summary-card">
                <span>Room category</span>
                <strong>{booking.roomTypeName || "—"}</strong>
              </div>

              <div className="room-summary-card">
                <span>Guests</span>
                <strong>{booking.guests || "—"}</strong>
              </div>

              <div className="room-summary-card">
                <span>Check-in</span>
                <strong>{booking.checkIn || "—"}</strong>
              </div>

              <div className="room-summary-card">
                <span>Check-out</span>
                <strong>{booking.checkOut || "—"}</strong>
              </div>
            </div>
          </div>

          <div className="table-card">
            <div className="table-toolbar">
              <div>
                <h3>Invoice charges</h3>
                <p>Accommodation, booking services and additional charges (all GST-inclusive).</p>
              </div>

              <button
                className="primary-btn"
                type="button"
                onClick={addExtraItem}
              >
                + Add charge
              </button>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DESCRIPTION</th>
                    <th>QTY</th>
                    <th>PRICE</th>
                    <th>TOTAL</th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td>Accommodation</td>
                    <td>1</td>
                    <td>{formatCurrency(accommodationAmount)}</td>
                    <td>{formatCurrency(accommodationAmount)}</td>
                  </tr>

                  {bookingServiceItems.map(item => (
                    <tr key={item.id}>
                      <td>{item.serviceName}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>{formatCurrency(item.total)}</td>
                    </tr>
                  ))}

                  {extraItems.map(item => (
                    <tr key={item.id}>
                      <td>
                        <input
                          placeholder="Charge description"
                          value={item.description}
                          onChange={e =>
                            updateExtraItem(item.id, "description", e.target.value)
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={e =>
                            updateExtraItem(item.id, "quantity", e.target.value)
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0"
                          value={item.unitPrice}
                          onChange={e =>
                            updateExtraItem(item.id, "unitPrice", e.target.value)
                          }
                        />
                      </td>

                      <td>
                        {formatCurrency(
                          Number(item.quantity || 0) *
                          Number(item.unitPrice || 0)
                        )}

                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => removeExtraItem(item.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="room-summary-grid">
              <div className="room-summary-card">
                <span>Accommodation</span>
                <strong>{formatCurrency(accommodationAmount)}</strong>
              </div>

              <div className="room-summary-card">
                <span>Services</span>
                <strong>{formatCurrency(servicesTotal)}</strong>
              </div>

              <div className="room-summary-card">
                <span>Extra charges</span>
                <strong>{formatCurrency(extraTotal)}</strong>
              </div>

              <div className="room-summary-card">
                <span>Taxable amount</span>
                <strong>{formatCurrency(invoiceSubtotal)}</strong>
              </div>

              <div className="room-summary-card">
                <span>Invoice total</span>
                <strong>{formatCurrency(invoiceTotal)}</strong>
              </div>
            </div>

            <p className="page-subtitle">
              All charges above are GST-inclusive. CGST (2.5%) and SGST (2.5%) are shown separately on the printed invoice.
            </p>

            <div className="modal-actions">
              <button
                className="primary-btn"
                type="button"
                onClick={createInvoice}
              >
                Generate {invoiceType} invoice
              </button>
            </div>
          </div>

          <div className="table-card">
            <div className="table-toolbar">
              <div>
                <h3>Record payment</h3>
                <p>Record payments received from this guest.</p>
              </div>
            </div>

            <div className="room-summary-grid">
              <div className="room-summary-card">
                <span>Current charges</span>
                <strong>{formatCurrency(invoiceTotal)}</strong>
              </div>

              <div className="room-summary-card">
                <span>Paid so far</span>
                <strong>{formatCurrency(totalPaid)}</strong>
              </div>

              <div className="room-summary-card">
                <span>Balance</span>
                <strong>{formatCurrency(balance)}</strong>
              </div>
            </div>

            <div className="form-grid">
              <label>
                Amount (₹)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  placeholder="Enter payment amount"
                />
              </label>

              <label>
                Payment method
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                >
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Card</option>
                  <option>Bank Transfer</option>
                </select>
              </label>

              <label>
                Notes
                <input
                  value={paymentNotes}
                  onChange={e => setPaymentNotes(e.target.value)}
                  placeholder="Transaction reference"
                />
              </label>
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={savePayment}
            >
              Save payment
            </button>
          </div>

          <div className="table-card">
            <div className="table-toolbar">
              <div>
                <h3>Payment history</h3>
                <p>Payments recorded for this booking.</p>
              </div>
            </div>

            {currentBookingPayments.length === 0 ? (
              <p className="empty-state">No payments recorded yet.</p>
            ) : (
              currentBookingPayments.map(payment => (
                <div className="transaction-row" key={payment.id}>
                  <div className="transaction-copy">
                    <strong>{formatCurrency(payment.amount)}</strong>
                    <span>{payment.method} · {payment.status}</span>
                    {payment.notes && <span>{payment.notes}</span>}
                  </div>

                  <span>
                    {new Date(payment.date).toLocaleDateString("en-IN")}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="table-card">
            <div className="table-toolbar">
              <div>
                <h3>Invoice history</h3>
                <p>Generated invoices for this booking.</p>
              </div>
            </div>

            {currentBookingInvoices.length === 0 ? (
              <p className="empty-state">No invoices generated yet.</p>
            ) : (
              currentBookingInvoices.map(invoice => (
                <div className="transaction-row" key={invoice.id}>
                  <div className="transaction-copy">
                    <strong>{invoice.invoiceNumber}</strong>
                    <span>{invoice.type} · {invoice.status}</span>
                    <span>
                      {new Date(invoice.date).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div>
                    <strong>{formatCurrency(invoice.total)}</strong>

                    <button
                      className="secondary-btn"
                      type="button"
                      onClick={() => printInvoice(invoice)}
                    >
                      Print
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

//payment page

function PaymentsPage() {
  const [payments, setPayments] = useState(() =>
    storage.get("payments", [])
  );

  const [bookings] = useState(() =>
    storage.get("bookings", [])
  );

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    storage.set("payments", payments);
  }, [payments]);

  const formatCurrency = amount =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const completedPayments = payments.filter(
    payment => payment.status === "Completed"
  );

  const totalCollected = completedPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const pendingPayments = payments
    .filter(payment => payment.status === "Pending")
    .reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

  const deletePayment = (paymentId) => {
    const payment = payments.find(item => String(item.id) === String(paymentId));
    if (!payment) return;

    const confirmed = window.confirm(
      `Permanently delete this payment of ${formatCurrency(payment.amount)} for ${payment.customerName || "this guest"}?`
    );
    if (!confirmed) return;

    setPayments(previous =>
      previous.filter(item => String(item.id) !== String(paymentId))
    );
  };

  const filteredPayments = payments.filter(payment => {
    const booking = bookings.find(
      b => String(b.id) === String(payment.bookingId)
    );

    const searchText = `${payment.customerName || ""} ${
      payment.bookingNumber || ""
    } ${booking?.bookingNumber || ""}`.toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesMethod =
      methodFilter === "All" || payment.method === methodFilter;

    const matchesStatus =
      statusFilter === "All" || payment.status === statusFilter;

    return matchesSearch && matchesMethod && matchesStatus;
  });

  return (
    <div className="page-content">

      <div className="page-heading">
        <div>
          <p className="eyebrow">FINANCIAL MANAGEMENT</p>
          <h1>Payments</h1>
          <p className="page-subtitle">
            Track all guest payments and transactions.
          </p>
        </div>
      </div>

      <div className="room-summary-grid">
        <div className="room-summary-card">
          <span>Total collected</span>
          <strong>{formatCurrency(totalCollected)}</strong>
        </div>

        <div className="room-summary-card">
          <span>Pending payments</span>
          <strong>{formatCurrency(pendingPayments)}</strong>
        </div>

        <div className="room-summary-card">
          <span>Total transactions</span>
          <strong>{payments.length}</strong>
        </div>
      </div>

      <div className="table-card">

        <div className="table-toolbar">
          <div>
            <h3>All transactions</h3>
            <p>Payment records across all bookings.</p>
          </div>
        </div>

        <div className="form-grid">

          <label>
            Search guest or booking
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
            />
          </label>

          <label>
            Payment method
            <select
              value={methodFilter}
              onChange={e => setMethodFilter(e.target.value)}
            >
              <option value="All">All methods</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </label>

          <label>
            Payment status
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </label>

        </div>

        {filteredPayments.length === 0 ? (
          <p className="empty-state">No matching payments found.</p>
        ) : (
          filteredPayments.map(payment => {
            const booking = bookings.find(
              b => String(b.id) === String(payment.bookingId)
            );

            return (
              <div
                key={payment.id}
                className="transaction-row"
              >
                <div className="transaction-copy">
                  <strong>{payment.customerName || "Guest"}</strong>
                  <span>
                    {payment.bookingNumber ||
                      booking?.bookingNumber ||
                      `Booking #${payment.bookingId}`}
                    {" · "}
                    {payment.method}
                  </span>

                  {payment.notes && (
                    <span>{payment.notes}</span>
                  )}
                </div>

                <span>
                  {payment.date
                    ? new Date(payment.date).toLocaleDateString("en-IN")
                    : "—"}
                </span>

                <strong>{formatCurrency(payment.amount)}</strong>

                <span className="status-pill">
                  {payment.status || "Unknown"}
                </span>

                <button
                  type="button"
                  className="filter-button delete-action"
                  onClick={() => deletePayment(payment.id)}
                  aria-label={`Delete payment for ${payment.customerName || "guest"}`}
                  title="Delete payment"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
}

/* =========================================
   MAIN APPLICATION
========================================= */

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dashboardLoading = false;
  const dashboardError = "";

  const allBookings = storage.get("bookings", []);
  const allPayments = storage.get("payments", []);
  const allBookingServices = storage.get("bookingServices", []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const isCancelled = (booking) =>
    String(booking.status || "").toLowerCase() === "cancelled";

  const activeBookings = allBookings.filter((booking) => !isCancelled(booking));

  const completedPayments = allPayments.filter(
    (payment) => String(payment.status || "").toLowerCase() === "completed"
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const getBookingAmount = (booking) => {
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    const nights = Math.max(
      1,
      Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
    );
    const roomAmount =
      Number(booking.totalAmount ?? booking.total ?? 0) ||
      Number(booking.pricePerNight || 0) * nights;
    const servicesAmount = allBookingServices
      .filter((item) => String(item.bookingId) === String(booking.id))
      .reduce((sum, item) => sum + Number(item.total || 0), 0);
    return round2(roomAmount + servicesAmount); // already GST-inclusive
  };


  const revenueThisMonth = completedPayments
    .filter((payment) => {
      const paymentDate = new Date(payment.date);
      return (
        paymentDate.getMonth() === today.getMonth() &&
        paymentDate.getFullYear() === today.getFullYear()
      );
    })
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const totalPendingPayments = activeBookings.reduce((sum, booking) => {
    const bookingAmount = getBookingAmount(booking);
    const paidAmount = allPayments
      .filter(
        (payment) =>
          String(payment.bookingId) === String(booking.id) &&
          String(payment.status || "").toLowerCase() === "completed"
      )
      .reduce((paymentSum, payment) => paymentSum + Number(payment.amount || 0), 0);
    return sum + Math.max(0, bookingAmount - paidAmount);
  }, 0);

  const dashboardStats = [
    {
      label: "Revenue this month",
      value: formatCurrency(revenueThisMonth),
      change: "Completed payments",
      note: "Received this month",
      icon: Wallet,
      tone: "gold",
    },
    {
      label: "Total bookings",
      value: activeBookings.length,
      change: "Active reservations",
      note: "Excludes cancelled bookings",
      icon: CalendarDays,
      tone: "sage",
    },
    {
      label: "Pending payments",
      value: formatCurrency(totalPendingPayments),
      change: "Outstanding balance",
      note: "Based on booking amounts",
      icon: Clock,
      tone: "clay",
    },
  ];

  const dashboardTransactions = [...completedPayments]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 5)
    .map((payment) => ({
      name: payment.customerName || "Guest",
      initials: (payment.customerName || "G")
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
      type: payment.bookingNumber || "Payment",
      method: payment.method || "Unknown",
      time: payment.date ? new Date(payment.date).toLocaleDateString("en-IN") : "",
      amount: formatCurrency(payment.amount),
  }));


  const activity = {
    check_ins: activeBookings.filter((booking) => booking.checkIn === todayString).length,
    check_outs: activeBookings.filter((booking) => booking.checkOut === todayString).length,
    guests_staying: activeBookings
      .filter((booking) => {
        const checkIn = String(booking.checkIn || "").split("T")[0];
        const checkOut = String(booking.checkOut || "").split("T")[0];
        return checkIn && checkOut && checkIn <= todayString && checkOut > todayString;
      })
      .reduce((sum, booking) => sum + Number(booking.guests || 0), 0),
  };

  const dashboardDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const filteredBookings = useMemo(() => {
    const formatBookingDate = (value) => {
      if (!value) return "—";
      const datePart = String(value).split("T")[0];
      const date = new Date(`${datePart}T00:00:00`);
      return Number.isNaN(date.getTime())
        ? String(value)
        : date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
    };

    const upcomingBookings = [...activeBookings]
      .filter((booking) => {
        const checkOut = String(booking.checkOut || "").split("T")[0];
        return checkOut && checkOut >= todayString;
      })
      .sort((a, b) => {
        const dateA = new Date(`${String(a.checkIn || "").split("T")[0]}T00:00:00`);
        const dateB = new Date(`${String(b.checkIn || "").split("T")[0]}T00:00:00`);
        return dateA - dateB;
      })
      .map((booking) => ({
        id: booking.bookingNumber || booking.id,
        name: booking.customerName || "Guest",
        initials: (booking.customerName || "G")
          .split(" ")
          .map((word) => word[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),
        room: booking.roomTypeName || booking.roomCategory || "Room",
        bookedOn: formatBookingDate(booking.createdAt),
        checkin: formatBookingDate(booking.checkIn),
        checkout: formatBookingDate(booking.checkOut),
        amount: formatCurrency(getBookingAmount(booking)),
        status: booking.status || "Confirmed",
      }));

    return upcomingBookings.filter((booking) =>
      `${booking.name} ${booking.id} ${booking.room}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search, allBookings, allBookingServices]);

  const navigate = (page) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>

        <div className="brand-row">

          <div className="brand-mark">
            <Waves size={25} />
          </div>

          <div className="brand-copy">
            <div className="brand-name">
              Mango <span>Estate</span>
            </div>

            <div className="brand-caption">
              RESORTS & RETREATS
            </div>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>

        </div>

        <div className="nav-section-label">
          WORKSPACE
        </div>

        <nav className="navigation">

          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                activePage === name ? "active" : ""
              }`}
              onClick={() => navigate(name)}
            >
              <Icon size={18} />
              <span>{name}</span>
            </button>
          ))}

        </nav>

        <div className="nav-section-label preferences-label">
          PREFERENCES
        </div>


        <div className="sidebar-spacer"></div>

        <div className="sidebar-support">

          <div className="support-symbol">
            <Sparkles size={17} />
          </div>

          <div className="support-title">
            Need a hand?
          </div>

          <p>
            Our support team is here to help you.
          </p>

          <button onClick={() => navigate("Contact Support")}>
            Contact support <ArrowRight size={14} />
            </button>
          </div>
        <div className="sidebar-profile">

          <div className="profile-avatar">AD</div>

          <div className="profile-copy">
            <strong>Admin User</strong>
            <span>Administrator</span>
          </div>

          <button
            className="icon-button logout-button"
            aria-label="Log out"
          >
            <LogOut size={17} />
          </button>

        </div>

      </aside>

      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP HEADER */}

        <header className="topbar">

          <div className="topbar-heading">

            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="breadcrumb">
                Workspace <span>/</span> {activePage}
              </div>

              <h1>{activePage}</h1>
            </div>

          </div>

          <div className="topbar-right">

            <div className="date-display">
              <CalendarDays size={16} />
              <span>{dashboardDate}</span>
            </div>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <button className="top-avatar">
              AD
            </button>

          </div>

        </header>

        {/* DASHBOARD OR ROOMS PAGE */}

        {activePage === "Dashboard" ? (

          <div className="dashboard-content">

            {/* WELCOME */}

            <section className="welcome-section">
              {dashboardLoading && (
                <p className="empty-state">Loading dashboard data...</p>
                )}
                {dashboardError && (
                  <p className="empty-state">{dashboardError}</p>
                  )}

              <div>
                <div className="eyebrow">
                  {dashboardDate.toUpperCase()}
                </div>

                <h2>
                  Welcome! Admin <span>✦</span>
                </h2>

                <p>
                  Here’s your resort at a glance. Have a productive day.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => navigate("Bookings")}
              >
                <Plus size={17} />
                Create booking
              </button>

            </section>

            {/* STATISTICS */}

            <section className="stats-grid">

              {dashboardStats.map(
                ({ label, value, change, note, icon: Icon, tone }) => (
                  <article className="stat-card" key={label}>

                    <div className="stat-card-top">

                      <div className={`stat-icon ${tone}`}>
                        <Icon size={19} />
                      </div>

                      <button className="icon-button more-button">
                        <MoreHorizontal size={19} />
                      </button>

                    </div>

                    <div className="stat-label">
                      {label}
                    </div>

                    <div className="stat-value">
                      {value}
                    </div>

                    <div className="stat-meta">

                      <span
                        className={`stat-change ${
                          tone === "clay" ? "attention" : ""
                        }`}
                      >
                        {tone !== "clay" && <ArrowUpRight size={13} />}
                        {change}
                      </span>

                      <span>{note}</span>

                    </div>

                  </article>
                )
              )}

            </section>

            {/* OCCUPANCY AND ACTIVITY */}

            <section className="overview-grid">

              <article className="surface-card activity-card">

                <div className="section-heading">

                  <div>
                    <div className="section-kicker">GUEST MOVEMENT</div>
                    <h3>Today’s activity</h3>
                    <p>Arrivals, departures and in-house guests</p>
                  </div>

                  <button className="icon-button calendar-icon">
                    <CalendarDays size={18} />
                  </button>

                </div>

                <div className="activity-list">

                  <div className="activity-row">

                    <div className="activity-symbol arrival">
                      <ArrowDownRight size={18} />
                    </div>

                    <div className="activity-copy">
                      <strong>Check-ins</strong>
                      <span>Expected guest arrivals</span>
                    </div>

                    <strong className="activity-value">
                      {activity.check_ins}
                      </strong>

                  </div>

                  <div className="activity-row">

                    <div className="activity-symbol departure">
                      <ArrowUpRight size={18} />
                    </div>

                    <div className="activity-copy">
                      <strong>Check-outs</strong>
                      <span>Expected guest departures</span>
                    </div>

                    <strong className="activity-value">
                      {activity.check_outs}
                    </strong>

                  </div>

                  <div className="activity-row">

                    <div className="activity-symbol staying">
                      <Users size={18} />
                    </div>

                    <div className="activity-copy">
                      <strong>Guests staying</strong>
                      <span>Currently at the resort</span>
                    </div>

                    <strong className="activity-value">
                      {activity.guests_staying}
                    </strong>

                  </div>

                </div>

              </article>

            </section>

            {/* RECENT BOOKINGS */}

            <section className="surface-card bookings-card">

              <div className="section-heading bookings-heading">

                <div>
                  <div className="section-kicker">RESERVATIONS</div>
                  <h3>Upcoming & current bookings</h3>
                  <p>Guest names and reserved stay dates, sorted by check-in</p>
                </div>

                <div className="table-tools">

                  <label className="search-field">
                    <Search size={16} />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search guests or bookings"
                    />
                  </label>

                  <button className="filter-button">
                    <SlidersHorizontal size={17} />
                  </button>

                  <button
                    className="text-button"
                    onClick={() => navigate("Bookings")}
                  >
                    View all <ArrowRight size={14} />
                  </button>

                </div>

              </div>

              <div className="table-wrap">

                <table className="booking-table">

                  <thead>
                    <tr>
                      <th>BOOKING ID</th>
                      <th>GUEST</th>
                      <th>ROOM TYPE</th>
                      <th>BOOKED ON</th>
                      <th>CHECK-IN</th>
                      <th>CHECK-OUT</th>
                      <th>AMOUNT (INCL. GST)</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredBookings.map((booking) => (
                      <tr key={booking.id}>

                        <td className="booking-code">
                          {booking.id}
                        </td>

                        <td>
                          <div className="guest-cell">
                            <span className="guest-avatar">
                              {booking.initials}
                            </span>
                            <strong>{booking.name}</strong>
                          </div>
                        </td>

                        <td>{booking.room}</td>
                        <td>{booking.bookedOn}</td>
                        <td>{booking.checkin}</td>
                        <td>{booking.checkout}</td>

                        <td className="amount-cell">
                          {booking.amount}
                        </td>

                        <td>
                          <span
                            className={`status-pill ${
                              booking.status.toLowerCase().replace(" ", "-")
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>

                      </tr>
                    ))}

                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan="8" className="empty-state">
                          No upcoming or current bookings found.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>

            </section>

            {/* RECENT TRANSACTIONS */}

            <section className="surface-card transactions-card">

              <div className="section-heading">

                <div>
                  <div className="section-kicker">CASH FLOW</div>
                  <h3>Recent transactions</h3>
                  <p>Latest payments recorded by your team</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => navigate("Payments")}
                >
                  All transactions <ArrowRight size={14} />
                </button>

              </div>

              <div className="transaction-list">

                {dashboardTransactions.map((transaction, index) => (
  <div
    className="transaction-row"
    key={`${transaction.name}-${transaction.time}-${index}`}
  >
    <div className="transaction-avatar">
      {transaction.initials}
    </div>

    <div className="transaction-copy">
      <strong>{transaction.name}</strong>
      <span>
        {transaction.type} · {transaction.method}
      </span>
    </div>

    <span className="transaction-time">
      {transaction.time}
    </span>

    <strong className="transaction-amount">
      {transaction.amount}
    </strong>

    <CheckCircle2 size={17} className="paid-check" />
  </div>
))}

{dashboardTransactions.length === 0 && (
  <p className="empty-state">No completed transactions yet.</p>
)}

              </div>

            </section>

            <footer className="dashboard-footer">
              <span>© 2026 Mango Estate & Resorts</span>
              <span>Thoughtfully designed for hospitality operations.</span>
            </footer>

          </div>

        ) : activePage === "Bookings" ? (

            <BookingsPage />
        ): activePage === "Customers" ? (

          <CustomersPage/>
        ) : activePage === "Billing & Invoices" ? (
          <BillingPage />
        ) : activePage === "Payments" ? (
          <PaymentsPage />
        ) : activePage === "Services" ? (
        <ServicesPage />
      ) : activePage === "Contact Support" ? (
      <ContactSupport />
    ) : (
          <div className="module-placeholder">

            <div className="placeholder-icon">
              <Hotel size={27} />
            </div>

            <div className="section-kicker">
              MANGO ESTATE MANAGEMENT
            </div>

            <h2>{activePage}</h2>

            <p>
              This section is ready for the next development phase.
            </p>

            <button
              className="primary-button"
              onClick={() => navigate("Dashboard")}
            >
              Return to dashboard <ArrowRight size={15} />
            </button>

          </div>

        )}

      </main>
    </div>
  );
}

export default App;
