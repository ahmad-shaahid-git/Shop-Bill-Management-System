from fastapi import FastAPI
import sqlite3
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

app = FastAPI()

# ================= CORS =================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= DATABASE =================
def get_db():
    return sqlite3.connect("database.db")

@app.on_event("startup")
def create_table():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS bills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT,
            product_name TEXT,
            price INTEGER,
            quantity INTEGER,
            total INTEGER
        )
    """)
    conn.commit()
    conn.close()

# ================= LOGIN =================
@app.post("/login")
def login(username: str, password: str):
    if username == "ahmad" and password == "1234":
        return {"success": True}
    return {"success": False}

# ================= CRUD =================
@app.get("/bills")
def get_bills():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bills")
    data = cursor.fetchall()
    conn.close()
    return data

@app.post("/bills")
def add_bill(customer_name: str, product_name: str, price: int, quantity: int):
    total = price * quantity
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO bills (customer_name, product_name, price, quantity, total) VALUES (?,?,?,?,?)",
        (customer_name, product_name, price, quantity, total)
    )
    conn.commit()
    conn.close()
    return {"message": "Bill added"}

@app.put("/bills/{bill_id}")
def update_bill(bill_id: int, customer_name: str, product_name: str, price: int, quantity: int):
    total = price * quantity
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE bills SET customer_name=?, product_name=?, price=?, quantity=?, total=?
        WHERE id=?
    """, (customer_name, product_name, price, quantity, total, bill_id))
    conn.commit()
    conn.close()
    return {"message": "Bill updated"}

@app.delete("/bills/{bill_id}")
def delete_bill(bill_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM bills WHERE id=?", (bill_id,))
    conn.commit()
    conn.close()
    return {"message": "Bill deleted"}

# ================= SEARCH =================
@app.get("/search")
def search_bill(keyword: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM bills
        WHERE customer_name LIKE ? OR product_name LIKE ?
    """, (f"%{keyword}%", f"%{keyword}%"))
    data = cursor.fetchall()
    conn.close()
    return data

# ================= TOTAL SALES =================
@app.get("/total-sales")
def total_sales():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT SUM(total) FROM bills")
    total = cursor.fetchone()[0]
    conn.close()
    return {"total_sales": total or 0}

# ================= SIMPLE INVOICE (HTML PRINT) =================
@app.get("/invoice/{bill_id}", response_class=HTMLResponse)
def invoice(bill_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM bills WHERE id=?", (bill_id,))
    bill = cursor.fetchone()
    conn.close()

    if not bill:
        return "<h2>Invoice not found</h2>"

    html = f"""
    <html>
    <head>
        <title>Invoice #{bill[0]}</title>
        <style>
            body {{ font-family: Arial; padding: 40px; }}
            h1 {{ text-align: center; }}
            table {{ width: 100%; border-collapse: collapse; margin-top: 30px; }}
            td, th {{ border: 1px solid #333; padding: 10px; }}
            .total {{ font-size: 18px; font-weight: bold; }}
            .print {{ margin-top: 20px; text-align: center; }}
            button {{ padding: 10px 20px; font-size: 16px; }}
        </style>
    </head>
    <body>
        <h1>SHOP INVOICE</h1>

        <p><strong>Invoice ID:</strong> {bill[0]}</p>
        <p><strong>Customer:</strong> {bill[1]}</p>

        <table>
            <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total</th>
            </tr>
            <tr>
                <td>{bill[2]}</td>
                <td>Rs {bill[3]}</td>
                <td>{bill[4]}</td>
                <td>Rs {bill[5]}</td>
            </tr>
        </table>

        <p class="total">Grand Total: Rs {bill[5]}</p>

        <div class="print">
            <button onclick="window.print()">Print / Save as PDF</button>
        </div>
    </body>
    </html>
    """
    return html
