// Dummy data for KhataPro database initialization
const initialDummyData = {
  settings: {
    shopName: "Sharma Kirana Store",
    logoUrl: "", // Empty to show text avatar
    mobile: "+91 98765 43210",
    gstNumber: "07AAAAA1111A1Z1",
    currency: "₹",
    language: "en",
    theme: "light"
  },
  profile: {
    name: "Rajesh Sharma",
    email: "rajesh@sharmastore.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    joinedDate: "2026-01-15",
    subscription: "Silver Plan",
    subscriptionExpiry: "2027-01-15"
  },
  customers: [
    { id: "cust-1", name: "Aarav Mehta", mobile: "9812345670", balance: 4500, status: "collect", lastTx: "2026-06-05T14:30:00Z" },
    { id: "cust-2", name: "Priya Patel", mobile: "9823456781", balance: -1200, status: "pay", lastTx: "2026-06-04T10:15:00Z" },
    { id: "cust-3", name: "Amit Verma", mobile: "9834567892", balance: 8500, status: "collect", lastTx: "2026-06-06T09:00:00Z" },
    { id: "cust-4", name: "Sneha Reddy", mobile: "9845678903", balance: 0, status: "settled", lastTx: "2026-06-02T16:45:00Z" },
    { id: "cust-5", name: "Vikram Singh", mobile: "9856789014", balance: 12500, status: "collect", lastTx: "2026-06-05T18:20:00Z" },
    { id: "cust-6", name: "Neha Gupta", mobile: "9867890125", balance: -3500, status: "pay", lastTx: "2026-06-03T11:30:00Z" },
    { id: "cust-7", name: "Rahul Sharma", mobile: "9878901236", balance: 300, status: "collect", lastTx: "2026-06-06T08:10:00Z" },
    { id: "cust-8", name: "Divya Nair", mobile: "9889012347", balance: 0, status: "settled", lastTx: "2026-05-28T14:00:00Z" }
  ],
  transactions: [
    // Aarav Mehta
    { id: "tx-1", customerId: "cust-1", customerName: "Aarav Mehta", type: "gave", amount: 5000, date: "2026-06-01T10:00:00Z", notes: "Supplied organic rice sack", method: "Credit" },
    { id: "tx-2", customerId: "cust-1", customerName: "Aarav Mehta", type: "got", amount: 500, date: "2026-06-05T14:30:00Z", notes: "Partial payment online", method: "UPI" },
    // Priya Patel
    { id: "tx-3", customerId: "cust-2", customerName: "Priya Patel", type: "got", amount: 2000, date: "2026-06-03T09:30:00Z", notes: "Advance payment for sugar pack", method: "Cash" },
    { id: "tx-4", customerId: "cust-2", customerName: "Priya Patel", type: "gave", amount: 800, date: "2026-06-04T10:15:00Z", notes: "Delivered part of goods", method: "Credit" },
    // Amit Verma
    { id: "tx-5", customerId: "cust-3", customerName: "Amit Verma", type: "gave", amount: 10000, date: "2026-06-05T11:00:00Z", notes: "Bulk wholesale order flour", method: "Credit" },
    { id: "tx-6", customerId: "cust-3", customerName: "Amit Verma", type: "got", amount: 1500, date: "2026-06-06T09:00:00Z", notes: "Gpay installment", method: "UPI" },
    // Sneha Reddy
    { id: "tx-7", customerId: "cust-4", customerName: "Sneha Reddy", type: "gave", amount: 1200, date: "2026-06-01T14:00:00Z", notes: "Monthly grocery kit", method: "Credit" },
    { id: "tx-8", customerId: "cust-4", customerName: "Sneha Reddy", type: "got", amount: 1200, date: "2026-06-02T16:45:00Z", notes: "Settle fully", method: "Cash" },
    // Vikram Singh
    { id: "tx-9", customerId: "cust-5", customerName: "Vikram Singh", type: "gave", amount: 12500, date: "2026-06-05T18:20:00Z", notes: "Dairy supplier payment due", method: "Credit" },
    // Neha Gupta
    { id: "tx-10", customerId: "cust-6", customerName: "Neha Gupta", type: "got", amount: 3500, date: "2026-06-03T11:30:00Z", notes: "Cash loan from her", method: "Cash" },
    // Rahul Sharma
    { id: "tx-11", customerId: "cust-7", customerName: "Rahul Sharma", type: "gave", amount: 300, date: "2026-06-06T08:10:00Z", notes: "Biscuits boxes credit", method: "Credit" }
  ],
  cashbook: [
    { id: "cb-1", type: "in", amount: 1500, date: "2026-06-06T07:30:00Z", notes: "Counter cash sales" },
    { id: "cb-2", type: "out", amount: 450, date: "2026-06-06T08:45:00Z", notes: "Paid paperboy bills" },
    { id: "cb-3", type: "in", amount: 3200, date: "2026-06-05T10:00:00Z", notes: "Bulk sale wheat counter" },
    { id: "cb-4", type: "out", amount: 1200, date: "2026-06-05T14:00:00Z", notes: "Paid transport driver petrol" },
    { id: "cb-5", type: "in", amount: 5000, date: "2026-06-04T12:00:00Z", notes: "Counter cash drawer register" },
    { id: "cb-6", type: "out", amount: 2500, date: "2026-06-03T16:30:00Z", notes: "Shop electricity bill payment" },
    { id: "cb-7", type: "in", amount: 1800, date: "2026-06-02T09:00:00Z", notes: "Retail counter invoice" }
  ],
  invoices: [
    {
      id: "inv-1001",
      customerId: "cust-1",
      customerName: "Aarav Mehta",
      amount: 4500,
      status: "Unpaid",
      date: "2026-06-01",
      items: [
        { name: "Basmati Rice (25kg)", qty: 2, rate: 2000, total: 4000 },
        { name: "Sunflower Oil (5L)", qty: 1, rate: 500, total: 500 }
      ],
      discount: 0,
      tax: 0
    },
    {
      id: "inv-1002",
      customerId: "cust-4",
      customerName: "Sneha Reddy",
      amount: 1200,
      status: "Paid",
      date: "2026-06-01",
      items: [
        { name: "Mixed Groceries Kit", qty: 1, rate: 1200, total: 1200 }
      ],
      discount: 0,
      tax: 0
    },
    {
      id: "inv-1003",
      customerId: "cust-3",
      customerName: "Amit Verma",
      amount: 8500,
      status: "Partially Paid",
      date: "2026-06-05",
      items: [
        { name: "Wheat Flour (Wholesale 100kg)", qty: 2, rate: 4500, total: 9000 }
      ],
      discount: 500,
      tax: 0
    }
  ]
};

// Database utility object
const KhataDB = {
  load: function() {
    let data = localStorage.getItem("khata_pro_db");
    if (!data) {
      localStorage.setItem("khata_pro_db", JSON.stringify(initialDummyData));
      return initialDummyData;
    }
    return JSON.parse(data);
  },
  
  save: function(data) {
    localStorage.setItem("khata_pro_db", JSON.stringify(data));
    // Trigger storage event manually to keep other tabs updated instantly
    window.dispatchEvent(new Event("storage"));
  },
  
  reset: function() {
    localStorage.setItem("khata_pro_db", JSON.stringify(initialDummyData));
    window.dispatchEvent(new Event("storage"));
  }
};

// Always initialize database on script run
KhataDB.load();
window.KhataDB = KhataDB;
