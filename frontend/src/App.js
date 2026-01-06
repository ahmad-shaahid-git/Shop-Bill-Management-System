import { useEffect, useState } from "react";

function App() {
  const isLocal = window.location.hostname === "localhost" || window.location.hostname.startsWith("192.168.");
  const API_URL = isLocal
    ? `http://${window.location.hostname}:8000`
    : "https://shop-bill-management-system-backend.onrender.com";
  // ================= LOGIN =================
  const [loggedIn, setLoggedIn] = useState(false);
  const [login, setLogin] = useState({ username: "", password: "" });

  // ================= DATA =================
  const [bills, setBills] = useState([]);
  const [search, setSearch] = useState("");
  const [totalSales, setTotalSales] = useState(0);

  // ================= FORM =================
  const [form, setForm] = useState({
    id: null,
    customer_name: "",
    product_name: "",
    price: "",
    quantity: "",
  });

  // ================= LOGIN =================
  const handleLogin = () => {
    fetch(
      `${API_URL}/login?username=${login.username}&password=${login.password}`,
      { method: "POST" }
    )
      .then(res => res.json())
      .then(data => {
        if (data.success) setLoggedIn(true);
        else alert("Invalid Username or Password");
      });
  };

  // ================= FETCH =================
  useEffect(() => {
    if (loggedIn) {
      fetchBills();
      fetchTotalSales();
    }
  }, [loggedIn]);

  const fetchBills = () => {
    fetch(`${API_URL}/bills`)
      .then(res => res.json())
      .then(data => setBills(data));
  };

  const fetchTotalSales = () => {
    fetch(`${API_URL}/total-sales`)
      .then(res => res.json())
      .then(data => setTotalSales(data.total_sales));
  };

  // ================= CRUD =================
  const addBill = () => {
    if (!form.customer_name || !form.product_name) {
      alert("Please fill all fields");
      return;
    }

    fetch(
      `${API_URL}/bills?customer_name=${form.customer_name}&product_name=${form.product_name}&price=${form.price}&quantity=${form.quantity}`,
      { method: "POST" }
    ).then(() => {
      fetchBills();
      fetchTotalSales();
      clearForm();
    });
  };

  const updateBill = () => {
    fetch(
      `${API_URL}/bills/${form.id}?customer_name=${form.customer_name}&product_name=${form.product_name}&price=${form.price}&quantity=${form.quantity}`,
      { method: "PUT" }
    ).then(() => {
      fetchBills();
      fetchTotalSales();
      clearForm();
    });
  };

  const deleteBill = (id) => {
    if (!window.confirm("Delete this bill?")) return;
    fetch(`${API_URL}/bills/${id}`, { method: "DELETE" })
      .then(() => {
        fetchBills();
        fetchTotalSales();
      });
  };

  const editBill = (b) => {
    setForm({
      id: b[0],
      customer_name: b[1],
      product_name: b[2],
      price: b[3],
      quantity: b[4],
    });
  };

  // ================= SEARCH =================
  const searchBills = () => {
    fetch(`${API_URL}/search?keyword=${search}`)
      .then(res => res.json())
      .then(data => setBills(data));
  };

  // ================= INVOICE =================
  const printInvoice = (id) => {
    window.open(`${API_URL}/invoice/${id}`, "_blank");
  };

  const clearForm = () => {
    setForm({
      id: null,
      customer_name: "",
      product_name: "",
      price: "",
      quantity: "",
    });
  };

  // ================= LOGIN UI =================
  if (!loggedIn) {
    return (
      <div style={styles.loginContainer}>
        <h2 style={{ color: "#2c3e50" }}>🔐 Shop Login</h2>
        <input
          style={styles.input}
          placeholder="Username"
          onChange={e => setLogin({ ...login, username: e.target.value })}
        />
        <input
          style={styles.input}
          type="password"
          placeholder="Password"
          onChange={e => setLogin({ ...login, password: e.target.value })}
        />
        <button style={styles.loginBtn} onClick={handleLogin}>Login</button>
      </div>
    );
  }

  // ================= MAIN UI =================
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🧾 Shop Bill Management System</h1>
      <h2 style={styles.total}>Total Sales: Rs {totalSales}</h2>

      {/* FORM */}
      <div style={styles.form}>
        <input style={styles.input} placeholder="Customer Name"
          value={form.customer_name}
          onChange={e => setForm({ ...form, customer_name: e.target.value })}
        />
        <input style={styles.input} placeholder="Product Name"
          value={form.product_name}
          onChange={e => setForm({ ...form, product_name: e.target.value })}
        />
        <input style={styles.input} type="number" placeholder="Price"
          value={form.price}
          onChange={e => setForm({ ...form, price: e.target.value })}
        />
        <input style={styles.input} type="number" placeholder="Quantity"
          value={form.quantity}
          onChange={e => setForm({ ...form, quantity: e.target.value })}
        />

        <button
          style={form.id ? styles.updateBtn : styles.addBtn}
          onClick={form.id ? updateBill : addBill}
        >
          {form.id ? "Update Bill" : "Add Bill"}
        </button>
      </div>

      {/* SEARCH */}
      <div style={styles.searchBox}>
        <input
          style={styles.input}
          placeholder="Search customer or product"
          onChange={e => setSearch(e.target.value)}
        />
        <button style={styles.searchBtn} onClick={searchBills}>Search</button>
        <button style={styles.showAllBtn} onClick={fetchBills}>Show All</button>
      </div>

      {/* TABLE */}
      <table style={styles.table}>
        <thead>
          <tr style={styles.tableHeader}>
            <th>ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Total</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bills.map(b => (
            <tr key={b[0]} style={styles.row}>
              <td>{b[0]}</td>
              <td>{b[1]}</td>
              <td>{b[2]}</td>
              <td>{b[3]}</td>
              <td>{b[4]}</td>
              <td>{b[5]}</td>
              <td>
                <button style={styles.editBtn} onClick={() => editBill(b)}>Edit</button>
                <button style={styles.deleteBtn} onClick={() => deleteBill(b[0])}>Delete</button>
                <button style={styles.invoiceBtn} onClick={() => printInvoice(b[0])}>Invoice</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ================= STYLES =================
const styles = {
  container: {
    padding: "30px",
    fontFamily: "Segoe UI",
    background: "#f4f6f8",
    minHeight: "100vh",
  },
  title: {
    textAlign: "center",
    color: "#2c3e50",
  },
  total: {
    textAlign: "center",
    color: "#27ae60",
    marginBottom: "20px",
  },
  form: {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    flexWrap: "wrap",
    marginBottom: "20px",
  },
  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  addBtn: {
    background: "#3498db",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  updateBtn: {
    background: "#f39c12",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
  searchBox: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "20px",
  },
  searchBtn: {
    background: "#8e44ad",
    color: "white",
    border: "none",
    padding: "8px 14px",
    borderRadius: "6px",
  },
  showAllBtn: {
    background: "#2ecc71",
    color: "white",
    border: "none",
    padding: "8px 14px",
    borderRadius: "6px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "white",
  },
  tableHeader: {
    background: "#34495e",
    color: "white",
  },
  row: {
    textAlign: "center",
  },
  editBtn: {
    background: "#f1c40f",
    border: "none",
    padding: "6px",
    marginRight: "5px",
    cursor: "pointer",
  },
  deleteBtn: {
    background: "#e74c3c",
    color: "white",
    border: "none",
    padding: "6px",
    marginRight: "5px",
    cursor: "pointer",
  },
  invoiceBtn: {
    background: "#2980b9",
    color: "white",
    border: "none",
    padding: "6px",
    cursor: "pointer",
  },
  loginContainer: {
    width: "320px",
    margin: "140px auto",
    padding: "30px",
    background: "white",
    textAlign: "center",
    borderRadius: "10px",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.2)",
  },
  loginBtn: {
    background: "#2ecc71",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    marginTop: "10px",
    cursor: "pointer",
  },
};

export default App;
