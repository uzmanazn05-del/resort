
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  BedDouble,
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
  Sparkles
} from "lucide-react";

import "./App.css";
import ContactSupport from "./pages/ContactSupport";
import { storage } from "./utils/storage";
const API_BASE_URL = import.meta.env.VITE_API_URL;

/* =========================================
   NAVIGATION
========================================= */

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Rooms", icon: BedDouble },
  { name: "Bookings", icon: CalendarDays },
  { name: "Services", icon: Sparkles },
  { name: "Billing & Invoices", icon: Receipt },
  { name: "Payments", icon: CreditCard },
];

/* =========================================
   DASHBOARD SAMPLE DATA
========================================= */

const bookings = [
  {
    id: "BK-1024",
    name: "Rahul Sharma",
    initials: "RS",
    room: "Deluxe Cottage",
    checkin: "04 Nov 2026",
    checkout: "06 Nov 2026",
    amount: "₹8,500",
    status: "Checked in"
  },
  {
    id: "BK-1025",
    name: "Ayesha Khan",
    initials: "AK",
    room: "Premium Suite",
    checkin: "04 Nov 2026",
    checkout: "05 Nov 2026",
    amount: "₹6,000",
    status: "Confirmed"
  },
  {
    id: "BK-1026",
    name: "Arjun Reddy",
    initials: "AR",
    room: "Standard Room",
    checkin: "05 Nov 2026",
    checkout: "07 Nov 2026",
    amount: "₹5,000",
    status: "Pending"
  },
  {
    id: "BK-1027",
    name: "Priya Sharma",
    initials: "PS",
    room: "Pool Villa",
    checkin: "05 Nov 2026",
    checkout: "08 Nov 2026",
    amount: "₹15,000",
    status: "Confirmed"
  }
];

const transactions = [
  {
    name: "Rahul Sharma",
    type: "Room booking",
    method: "UPI",
    amount: "+₹8,500",
    time: "10:42 AM",
    initials: "RS"
  },
  {
    name: "Ayesha Khan",
    type: "Advance payment",
    method: "Card",
    amount: "+₹3,000",
    time: "11:15 AM",
    initials: "AK"
  },
  {
    name: "Arjun Reddy",
    type: "Restaurant",
    method: "Cash",
    amount: "+₹1,200",
    time: "12:30 PM",
    initials: "AR"
  }
];

const stats = [
  {
    label: "Total revenue",
    value: "₹2,45,800",
    change: "+12.5%",
    note: "Compared with last month",
    icon: Wallet,
    tone: "gold"
  },
  {
    label: "Total bookings",
    value: "128",
    change: "+8.2%",
    note: "Compared with last month",
    icon: CalendarDays,
    tone: "sage"
  },
  {
    label: "Available rooms",
    value: "18 / 50",
    change: "36% available",
    note: "Across all room categories",
    icon: BedDouble,
    tone: "blue"
  },
  {
    label: "Pending payments",
    value: "₹18,500",
    change: "Needs attention",
    note: "Outstanding balance",
    icon: Clock,
    tone: "clay"
  }
];

/* =========================================
   ROOMS SAMPLE DATA
========================================= */

const initialRooms = [
  {
    id: 1,
    number: "101",
    name: "Deluxe Cottage",
    category: "Deluxe",
    price: 4500,
    capacity: 2,
    status: "Available"
  },
  {
    id: 2,
    number: "102",
    name: "Premium Suite",
    category: "Premium",
    price: 6500,
    capacity: 3,
    status: "Occupied"
  },
  {
    id: 3,
    number: "103",
    name: "Pool Villa",
    category: "Villa",
    price: 9500,
    capacity: 4,
    status: "Available"
  },
  {
    id: 4,
    number: "104",
    name: "Standard Room",
    category: "Standard",
    price: 3000,
    capacity: 2,
    status: "Maintenance"
  },
  {
    id: 5,
    number: "105",
    name: "Deluxe Cottage",
    category: "Deluxe",
    price: 4500,
    capacity: 2,
    status: "Occupied"
  },
  {
    id: 6,
    number: "106",
    name: "Premium Suite",
    category: "Premium",
    price: 6500,
    capacity: 3,
    status: "Available"
  }
];

/* =========================================
   ROOMS MANAGEMENT PAGE
========================================= */


function RoomsPage() {
  const [rooms, setRooms] = useState(() => storage.get("roomTypes", []));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    category: "Standard",
    totalUnits: "",
    availableUnits: "",
    price: "",
    capacity: "2",
    maintenanceUnits: "0"
  });

  useEffect(() => {
    storage.set("roomTypes", rooms);
  }, [rooms]);

  const updateForm = (e) => {
    const { name, value } = e.target;
    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const saveRoom = (e) => {
    e.preventDefault();

    const total = Number(form.totalUnits);
    const available = Number(form.availableUnits);
    const maintenance = Number(form.maintenanceUnits);

    if (total <= 0) {
      alert("Total units must be greater than zero.");
      return;
    }

    if (available < 0 || maintenance < 0) {
      alert("Unit quantities cannot be negative.");
      return;
    }

    if (available + maintenance > total) {
      alert("Available and maintenance units cannot exceed total units.");
      return;
    }

    const newRoomType = {
      id: Date.now(),
      name: form.name.trim(),
      category: form.category,
      totalUnits: total,
      availableUnits: available,
      maintenanceUnits: maintenance,
      occupiedUnits: total - available - maintenance,
      price: Number(form.price),
      capacity: Number(form.capacity)
    };

    setRooms(previous => [...previous, newRoomType]);

    setForm({
      name: "",
      category: "Standard",
      totalUnits: "",
      availableUnits: "",
      price: "",
      capacity: "2",
      maintenanceUnits: "0"
    });

    setShowForm(false);
  };

  const deleteRoomType = (id) => {
    if (!window.confirm("Delete this room category?")) return;

    setRooms(previous => previous.filter(room => room.id !== id));
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch =
      `${room.name} ${room.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || room.category === category;

    const matchesStatus =
      status === "All" ||
      (status === "Available" && room.availableUnits > 0) ||
      (status === "Full" && room.availableUnits === 0) ||
      (status === "Maintenance" && room.maintenanceUnits > 0);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalUnits = rooms.reduce(
    (sum, room) => sum + room.totalUnits, 0
  );

  const availableUnits = rooms.reduce(
    (sum, room) => sum + room.availableUnits, 0
  );

  const occupiedUnits = rooms.reduce(
    (sum, room) => sum + room.occupiedUnits, 0
  );

  const maintenanceUnits = rooms.reduce(
    (sum, room) => sum + room.maintenanceUnits, 0
  );

  return (
    <div className="rooms-page">

      <section className="rooms-welcome">
        <div>
          <div className="section-kicker">PROPERTY MANAGEMENT</div>
          <h2>Rooms & Inventory</h2>
          <p>Manage room categories, inventory and availability.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} /> Add room category
        </button>
      </section>

      <section className="room-summary-grid">

        <article className="room-summary-card">
          <span>Total units</span>
          <strong>{totalUnits}</strong>
          <small>Total resort inventory</small>
        </article>

        <article className="room-summary-card">
          <span>Available</span>
          <strong>{availableUnits}</strong>
          <small>Ready for booking</small>
        </article>

        <article className="room-summary-card">
          <span>Occupied</span>
          <strong>{occupiedUnits}</strong>
          <small>Currently booked</small>
        </article>

        <article className="room-summary-card">
          <span>Maintenance</span>
          <strong>{maintenanceUnits}</strong>
          <small>Unavailable units</small>
        </article>

      </section>

      <section className="surface-card rooms-inventory">

        <div className="rooms-toolbar">
          <div>
            <div className="section-kicker">ROOM INVENTORY</div>
            <h3>Room categories</h3>
            <p>View and manage your resort accommodation inventory.</p>
          </div>

          <label className="search-field">
            <Search size={16} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search room category..."
            />
          </label>
        </div>

        <div className="room-filters">

          <label>
            <span>Category</span>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="All">All categories</option>
              <option value="Standard">Standard</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Premium">Premium</option>
              <option value="Villa">Villa</option>
            </select>
          </label>

          <label>
            <span>Availability</span>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="All">All availability</option>
              <option value="Available">Available</option>
              <option value="Full">Fully occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </label>

        </div>

        <div className="table-wrap">
          <table className="booking-table rooms-table">
            <thead>
              <tr>
                <th>ROOM TYPE</th>
                <th>CATEGORY</th>
                <th>TOTAL UNITS</th>
                <th>AVAILABLE</th>
                <th>OCCUPIED</th>
                <th>MAINTENANCE</th>
                <th>CAPACITY</th>
                <th>PRICE / NIGHT</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredRooms.map(room => (
                <tr key={room.id}>
                  <td className="room-name-cell">{room.name}</td>
                  <td>{room.category}</td>
                  <td>{room.totalUnits}</td>
                  <td>
                    <span className="status-pill available">
                      {room.availableUnits}
                    </span>
                  </td>
                  <td>{room.occupiedUnits}</td>
                  <td>{room.maintenanceUnits}</td>
                  <td>{room.capacity} Guests</td>
                  <td className="amount-cell">
                    ₹{room.price.toLocaleString("en-IN")}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="filter-button"
                      onClick={() => deleteRoomType(room.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredRooms.length === 0 && (
                <tr>
                  <td colSpan="9" className="empty-state">
                    No room categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="rooms-table-footer">
          Showing {filteredRooms.length} categories of {rooms.length}
        </div>

      </section>

      {showForm && (
        <div
          className="room-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <section
            className="room-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="room-modal-header">
              <div>
                <div className="section-kicker">ROOM INVENTORY</div>
                <h3>Add room category</h3>
                <p>Add accommodation types and their inventory.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveRoom}>
              <div className="room-form-grid">

                <label>
                  Room type name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    placeholder="e.g. Deluxe Cottage"
                    required
                  />
                </label>

                <label>
                  Category *
                  <select
                    name="category"
                    value={form.category}
                    onChange={updateForm}
                  >
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Premium">Premium</option>
                    <option value="Villa">Villa</option>
                  </select>
                </label>

                <label>
                  Total units *
                  <input
                    type="number"
                    name="totalUnits"
                    value={form.totalUnits}
                    onChange={updateForm}
                    placeholder="e.g. 10"
                    min="1"
                    required
                  />
                </label>

                <label>
                  Available units *
                  <input
                    type="number"
                    name="availableUnits"
                    value={form.availableUnits}
                    onChange={updateForm}
                    placeholder="e.g. 8"
                    min="0"
                    required
                  />
                </label>

                <label>
                  Maintenance units
                  <input
                    type="number"
                    name="maintenanceUnits"
                    value={form.maintenanceUnits}
                    onChange={updateForm}
                    min="0"
                  />
                </label>

                <label>
                  Price per night (₹) *
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={updateForm}
                    placeholder="e.g. 4500"
                    min="1"
                    required
                  />
                </label>

                <label>
                  Guest capacity per unit *
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={updateForm}
                    min="1"
                    max="20"
                    required
                  />
                </label>

              </div>

              <div className="room-modal-actions">

                <button
                  type="button"
                  className="filter-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  <Plus size={16} /> Save category
                </button>

              </div>
            </form>

          </section>
        </div>
      )}

    </div>
  );
}


/* =========================================
   BOOKINGS MANAGEMENT PAGE
========================================= */


function BookingsPage() {
  const [roomTypes, setRoomTypes] = useState(() => storage.get("roomTypes", []));
  const [bookings, setBookings] = useState(() => storage.get("bookings", []));
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    roomTypeId: "",
    checkIn: "",
    checkOut: "",
    guests: "1"
  });

  useEffect(() => {
    storage.set("roomTypes", roomTypes);
  }, [roomTypes]);

  useEffect(() => {
    storage.set("bookings", bookings);
  }, [bookings]);

  const updateForm = (e) => {
    const { name, value } = e.target;
    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const getAvailableForDates = (roomType, checkIn, checkOut) => {
    if (!checkIn || !checkOut) {
      return roomType.totalUnits - roomType.maintenanceUnits;
    }

    const overlappingBookings = bookings.filter(booking =>
      booking.roomTypeId === roomType.id &&
      booking.status !== "Cancelled" &&
      checkIn < booking.checkOut &&
      checkOut > booking.checkIn
    ).length;

    return Math.max(
      0,
      roomType.totalUnits - roomType.maintenanceUnits - overlappingBookings
    );
  };

  const selectedRoomType = roomTypes.find(
    room => String(room.id) === form.roomTypeId
  );

  const availableForSelectedDates = selectedRoomType
    ? getAvailableForDates(
        selectedRoomType,
        form.checkIn,
        form.checkOut
      )
    : 0;

  const saveBooking = (e) => {
    e.preventDefault();

    if (!form.checkIn || !form.checkOut) {
      alert("Please select check-in and check-out dates.");
      return;
    }

    if (form.checkOut <= form.checkIn) {
      alert("Check-out must be after check-in.");
      return;
    }

    if (!selectedRoomType) {
      alert("Please select a room category.");
      return;
    }

    const guests = Number(form.guests);

    if (guests < 1 || guests > selectedRoomType.capacity) {
      alert(`Maximum capacity is ${selectedRoomType.capacity} guests per unit.`);
      return;
    }

    const available = getAvailableForDates(
      selectedRoomType,
      form.checkIn,
      form.checkOut
    );

    if (available <= 0) {
      alert("No units are available for these dates.");
      return;
    }

    const newBooking = {
      id: Date.now(),
      bookingNumber: `MER-${Date.now().toString().slice(-6)}`,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      roomTypeId: selectedRoomType.id,
      roomTypeName: selectedRoomType.name,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      guests,
      pricePerNight: selectedRoomType.price,
      status: "Confirmed",
      createdAt: new Date().toISOString()
    };

    setBookings(previous => [...previous, newBooking]);

    setForm({
      customerName: "",
      phone: "",
      roomTypeId: "",
      checkIn: "",
      checkOut: "",
      guests: "1"
    });

    setShowForm(false);
  };

  const cancelBooking = (bookingId) => {
    if (!window.confirm("Cancel this booking?")) return;

    setBookings(previous =>
      previous.map(booking =>
        booking.id === bookingId
          ? { ...booking, status: "Cancelled" }
          : booking
      )
    );
  };

  const filteredBookings = bookings.filter(booking =>
    `${booking.customerName} ${booking.bookingNumber} ${booking.roomTypeName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const confirmedBookings = bookings.filter(
    booking => booking.status === "Confirmed"
  );

  return (
    <div className="rooms-page">

      <section className="rooms-welcome">
        <div>
          <div className="section-kicker">RESERVATIONS</div>
          <h2>Bookings</h2>
          <p>Manage guest reservations and room availability.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} /> New booking
        </button>
      </section>

      <section className="room-summary-grid">

        <article className="room-summary-card">
          <span>Total bookings</span>
          <strong>{bookings.length}</strong>
          <small>All reservations</small>
        </article>

        <article className="room-summary-card">
          <span>Confirmed</span>
          <strong>{confirmedBookings.length}</strong>
          <small>Active reservations</small>
        </article>

        <article className="room-summary-card">
          <span>Cancelled</span>
          <strong>
            {bookings.filter(b => b.status === "Cancelled").length}
          </strong>
          <small>Cancelled bookings</small>
        </article>

        <article className="room-summary-card">
          <span>Room categories</span>
          <strong>{roomTypes.length}</strong>
          <small>Inventory types</small>
        </article>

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
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search guest or booking..."
            />
          </label>
        </div>

        <div className="table-wrap">
          <table className="booking-table">
            <thead>
              <tr>
                <th>BOOKING ID</th>
                <th>GUEST</th>
                <th>ROOM CATEGORY</th>
                <th>CHECK-IN</th>
                <th>CHECK-OUT</th>
                <th>GUESTS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map(booking => (
                <tr key={booking.id}>
                  <td>{booking.bookingNumber}</td>
                  <td>
                    <strong>{booking.customerName}</strong>
                    <br />
                    <small>{booking.phone}</small>
                  </td>
                  <td>{booking.roomTypeName}</td>
                  <td>{booking.checkIn}</td>
                  <td>{booking.checkOut}</td>
                  <td>{booking.guests}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        booking.status === "Confirmed"
                          ? "available"
                          : "cancelled"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    {booking.status === "Confirmed" && (
                      <button
                        type="button"
                        className="filter-button"
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      {showForm && (
        <div
          className="room-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <section
            className="room-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="room-modal-header">
              <div>
                <div className="section-kicker">RESERVATION</div>
                <h3>Create booking</h3>
                <p>Enter guest and stay details.</p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveBooking}>
              <div className="room-form-grid">

                <label>
                  Guest name *
                  <input
                    name="customerName"
                    value={form.customerName}
                    onChange={updateForm}
                    placeholder="Enter guest name"
                    required
                  />
                </label>

                <label>
                  Phone number
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={updateForm}
                    placeholder="Enter phone number"
                  />
                </label>

                <label>
                  Room category *
                  <select
                    name="roomTypeId"
                    value={form.roomTypeId}
                    onChange={updateForm}
                    required
                  >
                    <option value="">Select room category</option>
                    {roomTypes.map(room => (
                      <option key={room.id} value={room.id}>
                        {room.name} — ₹{room.price}/night
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Number of guests *
                  <input
                    type="number"
                    name="guests"
                    value={form.guests}
                    onChange={updateForm}
                    min="1"
                    required
                  />
                </label>

                <label>
                  Check-in *
                  <input
                    type="date"
                    name="checkIn"
                    value={form.checkIn}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label>
                  Check-out *
                  <input
                    type="date"
                    name="checkOut"
                    value={form.checkOut}
                    onChange={updateForm}
                    min={form.checkIn || undefined}
                    required
                  />
                </label>

              </div>

              {selectedRoomType && (
                <div className="room-availability-notice">
                  <strong>{selectedRoomType.name}</strong>
                  <p>
                    Units available for selected dates:{" "}
                    <strong>{availableForSelectedDates}</strong>
                  </p>
                    <p>
                    Price per night: ₹
                    {selectedRoomType.price.toLocaleString("en-IN")}
                  </p>
                </div>
              )}

              <div className="room-modal-actions">

                <button
                  type="button"
                  className="filter-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  <Plus size={16} /> Confirm booking
                </button>

              </div>
            </form>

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
                  Price (₹) *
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

  const invoiceSubtotal = accommodationAmount + servicesTotal + extraTotal;
  const invoiceGst = invoiceSubtotal * 0.05;
  const invoiceTotal = invoiceSubtotal + invoiceGst;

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

    const subtotal = items.reduce(
      (sum, item) => sum + item.total,
      0
    );
    const cgst = Number((subtotal * 0.025).toFixed(2));
    const sgst = Number((subtotal * 0.025).toFixed(2));
    const tax = cgst + sgst;
    const total = subtotal + tax;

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

    const subtotal = Number(invoice.subtotal ?? invoice.total ?? 0);
    const cgstAmount = Number(invoice.cgst ?? subtotal * 0.025);
    const sgstAmount = Number(invoice.sgst ?? subtotal * 0.025);
    const gstAmount = Number(invoice.tax ?? (cgstAmount + sgstAmount));
    const grandTotal = Number(invoice.total ?? (subtotal + gstAmount));
    const balanceDue = Math.max(0, grandTotal - paidAmount);
    const relatedBooking = bookings.find(
      (b) => String(b.id) === String(invoice.bookingId)
    );
    const formatStayDate = (date) => {
      if (!date) return "—";
      const datePart = String(date).split("T")[0];
      const [year, month, day] = datePart.split("-");
      return year && month && day ? `${day}/${month}/${year}` : String(date);
    };

    const itemRows = (invoice.items || [])
      .map(
        (item) => `
          <tr>
            <td class="description">${safeText(item.description)}</td>
            <td class="center">${Number(item.quantity || 0)}</td>
            <td class="right">₹${formatAmount(item.unitPrice)}</td>
            <td class="right">₹${formatAmount(item.total)}</td>
          </tr>
        `
      )
      .join("");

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
            margin: auto;
            border: 1px solid #e5e7df;
            padding: 38px;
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
            width: 45%;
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
            margin-top: 45px;
            text-align: center;
            border-top: 1px solid #e5e7df;
            padding-top: 25px;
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
              margin: 0;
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
            .footer { margin-top: 16px; padding-top: 10px; }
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
                GSTIN: 36AAGCS9294M1ZG <br/>
              </div>
            </div>

            <div class="invoice-title">
              <h2>INVOICE</h2>
              <p>${safeText(invoice.type)} BILL</p>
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
                <th class="right">Unit Price</th>
                <th class="right">Amount</th>
              </tr>
            </thead>

            <tbody>
              ${itemRows}
            </tbody>
          </table>

          <!-- TOTALS -->
          <div class="totals">

            <div class="total-row">
              <span>Subtotal</span>
              <strong>₹${formatAmount(subtotal)}</strong>
            </div>

            <div class="grand-total">
              <span>Grand Total</span>
              <span>₹${formatAmount(grandTotal)}</span>
            </div>

          </div>

          <!-- PAYMENT SUMMARY -->
          <div class="payment-box">

            <div>
              Amount Paid
              <strong>₹${formatAmount(paidAmount)}</strong>
            </div>

            <div>
              Balance Due
              <strong>₹${formatAmount(balanceDue)}</strong>
            </div>

            <div>
              Payment Status
              <strong>
                ${balanceDue <= 0 ? "PAID" : paidAmount > 0 ? "PARTIALLY PAID" : "UNPAID"}
              </strong>
            </div>

          </div>

            <div class="grand-total">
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
                <p>Accommodation, booking services and additional charges.</p>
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
                <span>Invoice total</span>
                <strong>{formatCurrency(invoiceTotal)}</strong>
              </div>
            </div>

            <p className="page-subtitle">
              GST is not calculated here. Confirm applicable GST rates and
              invoice details with the resort accountant before issuing
              official tax invoices.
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

  const roomTypes = storage.get("roomTypes", []);
  const allBookings = storage.get("bookings", []);
  const allPayments = storage.get("payments", []);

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
    return (
      Number(booking.totalAmount || booking.total || 0) ||
      Number(booking.pricePerNight || 0) * nights
    );
  };

  const totalRooms = roomTypes.reduce(
    (sum, room) => sum + Number(room.totalUnits || room.total || 0),
    0
  );
  const availableRooms = roomTypes.reduce(
    (sum, room) => sum + Number(room.availableUnits ?? room.available ?? 0),
    0
  );
  const maintenanceRooms = roomTypes.reduce(
    (sum, room) => sum + Number(room.maintenanceUnits ?? room.maintenance ?? 0),
    0
  );
  const occupiedRooms = Math.max(0, totalRooms - availableRooms - maintenanceRooms);
  const occupancyPercentage =
    totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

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
      label: "Available rooms",
      value: `${availableRooms} / ${totalRooms}`,
      change: `${occupancyPercentage}% occupied`,
      note: "Room inventory",
      icon: BedDouble,
      tone: "blue",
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

  const occupancy = {
    occupied: occupiedRooms,
    available: availableRooms,
    maintenance: maintenanceRooms,
    total: totalRooms,
    percentage: occupancyPercentage,
  };

  const activity = {
    check_ins: activeBookings.filter((booking) => booking.checkIn === todayString).length,
    check_outs: activeBookings.filter((booking) => booking.checkOut === todayString).length,
    guests_staying: activeBookings
      .filter((booking) => {
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.checkOut);
        return checkIn <= today && checkOut > today;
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
    const recentBookings = [...activeBookings]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5)
      .map((booking) => ({
        id: booking.bookingNumber || booking.id,
        name: booking.customerName || "Guest",
        initials: (booking.customerName || "G")
          .split(" ")
          .map((word) => word[0])
          .join("")
          .toUpperCase()
          .slice(0, 2),
        room: booking.roomTypeName || "Room",
        checkin: booking.checkIn || "",
        checkout: booking.checkOut || "",
        amount: formatCurrency(getBookingAmount(booking)),
        status: booking.status || "Confirmed",
      }));

    return recentBookings.filter((booking) =>
      `${booking.name} ${booking.id} ${booking.room}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search, allBookings]);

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

              <article className="surface-card occupancy-card">

                <div className="section-heading">

                  <div>
                    <div className="section-kicker">CAPACITY</div>
                    <h3>Room occupancy</h3>
                    <p>Live overview of your room inventory</p>
                  </div>

                  <button className="select-button">
                    Today <ChevronDown size={14} />
                  </button>

                </div>

                <div className="occupancy-body">

                  <div className="donut-chart">
                    <div className="donut-center">
                      <strong>{occupancy.percentage}<span>%</span></strong>
                      <small>Occupied</small>
                    </div>
                  </div>

                  <div className="occupancy-details">

                    <div className="legend-row">
                      <span className="legend-name">
                        <i className="legend-dot occupied-dot" />
                        Occupied
                      </span>
                      <strong>{occupancy.occupied}</strong>
                    </div>

                    <div className="legend-row">
                      <span className="legend-name">
                        <i className="legend-dot available-dot" />
                        Available
                      </span>
                      <strong>{occupancy.available}</strong>
                    </div>

                    <div className="legend-row">
                      <span className="legend-name">
                        <i className="legend-dot maintenance-dot" />
                        Maintenance
                      </span>
                      <strong>{occupancy.maintenance}</strong>
                    </div>

                    <div className="occupancy-footnote">
                      {occupancy.total} rooms in total
                    </div>

                  </div>

                </div>

              </article>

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
                  <h3>Recent bookings</h3>
                  <p>A quick look at your latest guest reservations</p>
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
                      <th>CHECK-IN</th>
                      <th>CHECK-OUT</th>
                      <th>AMOUNT</th>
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
                        <td colSpan="7" className="empty-state">
                          No matching bookings found.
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

        ) : activePage === "Rooms" ? (

              <RoomsPage />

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