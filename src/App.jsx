import React, { useState, useEffect, useMemo } from 'react';
import { 
  Scan, 
  Package, 
  BarChart3, 
  Home, 
  Plus, 
  Search, 
  Trash2, 
  ShoppingCart, 
  X, 
  ChevronRight, 
  AlertCircle,
  CheckCircle2,
  Camera
} from 'lucide-react';

// --- Mock Data ---
const INITIAL_INVENTORY = [
  { id: 1, name: 'Dairy Milk Silk', barcode: '890123', price: 80, stock: 45, category: 'Snacks' },
  { id: 2, name: 'Coca Cola 750ml', barcode: '544900', price: 45, stock: 12, category: 'Beverages' },
  { id: 3, name: 'Whole Wheat Bread', barcode: '112233', price: 35, stock: 5, category: 'Bakery' },
  { id: 4, name: 'Lay\'s Classic Salted', barcode: '890149', price: 20, stock: 100, category: 'Snacks' },
  { id: 5, name: 'Colgate Toothpaste', barcode: '890131', price: 110, stock: 8, category: 'Personal Care' },
];

const INITIAL_SALES = [
  { id: 101, date: '2023-10-23', total: 1250, items: 15 },
  { id: 102, date: '2023-10-24', total: 1800, items: 22 },
  { id: 103, date: '2023-10-25', total: 950, items: 8 },
  { id: 104, date: '2023-10-26', total: 2100, items: 25 },
  { id: 105, date: '2023-10-27', total: 1650, items: 19 },
];

export default function App() {
  // --- State ---
  const [activeTab, setActiveTab] = useState('home');
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [salesHistory, setSalesHistory] = useState(INITIAL_SALES);
  
  // Cart State for Scanner
  const [cart, setCart] = useState([]);
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);

  // --- Helpers ---
  const getLowStockItems = () => inventory.filter(i => i.stock < 10);
  
  const todaySales = useMemo(() => {
    // In a real app, match today's date
    // For demo, we'll just sum the cart values of the "current session" or just return a static mock + recent sales
    return 2450; 
  }, []);

  // --- Views ---

  // 1. Dashboard View
  const Dashboard = () => (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">ShopFlow</h1>
          <p className="text-gray-500 text-sm">Welcome back, Owner</p>
        </div>
        <div className="bg-blue-100 p-2 rounded-full">
          <Package className="w-6 h-6 text-blue-600" />
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg shadow-blue-200">
          <p className="text-blue-100 text-sm font-medium">Today's Sales</p>
          <h3 className="text-2xl font-bold mt-1">₹{todaySales}</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-gray-500 text-sm font-medium">Total Products</p>
          <h3 className="text-2xl font-bold mt-1 text-gray-800">{inventory.length}</h3>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => setActiveTab('scan')}
          className="flex flex-col items-center justify-center p-4 bg-white border border-gray-200 rounded-xl active:bg-gray-50 transition-colors"
        >
          <div className="bg-green-100 p-3 rounded-full mb-2">
            <Scan className="w-6 h-6 text-green-600" />
          </div>
          <span className="font-semibold text-gray-700">New Sale</span>
        </button>
        <button 
          onClick={() => setActiveTab('inventory')}
          className="flex flex-col items-center justify-center p-4 bg-white border border-gray-200 rounded-xl active:bg-gray-50 transition-colors"
        >
          <div className="bg-purple-100 p-3 rounded-full mb-2">
            <Plus className="w-6 h-6 text-purple-600" />
          </div>
          <span className="font-semibold text-gray-700">Add Stock</span>
        </button>
      </div>

      {/* Low Stock Alert */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800">Low Stock Alerts</h3>
          <span className="text-xs font-bold bg-red-100 text-red-600 px-2 py-1 rounded-full">
            {getLowStockItems().length} Items
          </span>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {getLowStockItems().length === 0 ? (
            <div className="p-4 text-center text-gray-500">All stock levels are healthy!</div>
          ) : (
            getLowStockItems().map((item, idx) => (
              <div key={item.id} className={`flex justify-between items-center p-4 ${idx !== getLowStockItems().length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="bg-red-50 p-2 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.stock} remaining</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveTab('inventory')}
                  className="px-3 py-1 text-xs font-medium bg-gray-900 text-white rounded-lg"
                >
                  Restock
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  // 2. Inventory View
  const Inventory = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const filteredInventory = inventory.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.barcode.includes(searchTerm)
    );

    const updateStock = (id, change) => {
      setInventory(prev => prev.map(item => {
        if (item.id === id) {
          const newStock = Math.max(0, item.stock + change);
          return { ...item, stock: newStock };
        }
        return item;
      }));
    };

    return (
      <div className="space-y-4 pb-20 animate-in slide-in-from-right duration-300">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Inventory</h2>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search name or barcode..." 
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* List */}
        <div className="space-y-3">
          {filteredInventory.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
              <div>
                <p className="font-semibold text-gray-800">{item.name}</p>
                <p className="text-xs text-gray-500">#{item.barcode} • ₹{item.price}</p>
              </div>
              <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                <button 
                  onClick={() => updateStock(item.id, -1)}
                  className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 active:scale-95 transition-transform"
                >-</button>
                <span className="font-mono font-medium w-8 text-center">{item.stock}</span>
                <button 
                  onClick={() => updateStock(item.id, 1)}
                  className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded shadow-sm active:scale-95 transition-transform"
                >+</button>
              </div>
            </div>
          ))}
          
          {filteredInventory.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              No products found.
            </div>
          )}
        </div>
      </div>
    );
  };

  // 3. Scanner / POS View
  const Scanner = () => {
    const [code, setCode] = useState('');
    const [isCameraActive, setIsCameraActive] = useState(false);

    const addToCart = (barcodeInput) => {
      const product = inventory.find(p => p.barcode === barcodeInput);
      if (product) {
        if (product.stock > 0) {
          const existingItem = cart.find(c => c.id === product.id);
          if (existingItem) {
            setCart(cart.map(c => c.id === product.id ? { ...c, qty: c.qty + 1 } : c));
          } else {
            setCart([...cart, { ...product, qty: 1 }]);
          }
          setCode(''); // Clear input
        } else {
          alert(`Out of stock: ${product.name}`);
        }
      } else {
        alert('Product not found!');
      }
    };

    const handleCheckout = () => {
      if (cart.length === 0) return;
      
      // Update inventory
      const newInventory = inventory.map(item => {
        const cartItem = cart.find(c => c.id === item.id);
        if (cartItem) {
          return { ...item, stock: item.stock - cartItem.qty };
        }
        return item;
      });
      setInventory(newInventory);

      // Add to sales history
      const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const newSale = {
        id: Date.now(),
        date: new Date().toISOString().split('T')[0],
        total: total,
        items: cart.reduce((sum, item) => sum + item.qty, 0)
      };
      setSalesHistory([newSale, ...salesHistory]);

      // Reset
      setCart([]);
      setShowCheckoutSuccess(true);
      setTimeout(() => setShowCheckoutSuccess(false), 2000);
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    // Mock Camera Scanner Simulation
    const simulateScan = () => {
      setIsCameraActive(true);
      setTimeout(() => {
        // Pick a random product to simulate a successful scan
        const randomProduct = inventory[Math.floor(Math.random() * inventory.length)];
        addToCart(randomProduct.barcode);
        setIsCameraActive(false);
      }, 1500);
    };

    if (showCheckoutSuccess) {
      return (
        <div className="h-full flex flex-col items-center justify-center pb-20 animate-in zoom-in duration-300">
          <CheckCircle2 className="w-24 h-24 text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">Sale Complete!</h2>
          <p className="text-gray-500">Inventory updated successfully.</p>
          <button 
            onClick={() => setShowCheckoutSuccess(false)}
            className="mt-6 px-6 py-2 bg-gray-900 text-white rounded-full font-medium"
          >
            Start New Sale
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-[calc(100vh-100px)] animate-in slide-in-from-right duration-300">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Point of Sale</h2>

        {/* Scanner Input Area */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Scan or Enter Barcode" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addToCart(code)}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <button 
              onClick={() => addToCart(code)}
              className="bg-gray-900 text-white px-4 py-2 rounded-lg font-medium"
            >
              Add
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
            <span className="relative bg-white px-2 text-xs text-gray-400 uppercase">Or</span>
          </div>
          <button 
            onClick={simulateScan}
            disabled={isCameraActive}
            className="w-full mt-3 flex items-center justify-center gap-2 border border-blue-200 bg-blue-50 text-blue-700 py-3 rounded-lg font-medium active:bg-blue-100"
          >
            {isCameraActive ? (
              <>Scanning... <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-blue-400 opacity-75 right-10"></span></>
            ) : (
              <><Camera className="w-5 h-5" /> Open Camera Scanner</>
            )}
          </button>
        </div>

        {/* Cart List */}
        <div className="flex-1 overflow-y-auto mb-4 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-400">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-20" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center bg-white p-3 rounded-lg border-l-4 border-blue-500 shadow-sm">
                <div>
                  <p className="font-medium text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-500">₹{item.price} x {item.qty}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">₹{item.price * item.qty}</span>
                  <button 
                    onClick={() => setCart(cart.filter(c => c.id !== item.id))}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Footer */}
        <div className="bg-white p-4 -mx-4 border-t border-gray-100 shadow-upper">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-500">Total Amount</span>
            <span className="text-2xl font-bold text-gray-900">₹{cartTotal}</span>
          </div>
          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 ${
              cart.length === 0 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white shadow-lg shadow-blue-200 active:scale-[0.98] transition-transform'
            }`}
          >
            Checkout <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  // 4. Reports View
  const Reports = () => {
    const maxVal = Math.max(...salesHistory.map(s => s.total), 2500);
    
    return (
      <div className="space-y-6 pb-20 animate-in slide-in-from-right duration-300">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Weekly Sales Report</h2>
        
        {/* Weekly Chart */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-sm text-gray-500">This Week Revenue</p>
              <h3 className="text-3xl font-bold text-gray-900">₹{salesHistory.reduce((a,b)=>a+b.total, 0)}</h3>
            </div>
            <div className="text-green-600 text-sm font-bold bg-green-50 px-2 py-1 rounded">
              +12.5%
            </div>
          </div>
          
          {/* Custom CSS Bar Chart */}
          <div className="h-48 flex items-end justify-between gap-2 mt-6">
            {salesHistory.slice(0, 7).map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="relative w-full flex items-end justify-center h-full">
                   {/* Tooltip */}
                   <div className="absolute -top-8 bg-gray-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      ₹{day.total}
                   </div>
                   {/* Bar */}
                   <div 
                      className="w-full bg-blue-200 rounded-t-sm group-hover:bg-blue-600 transition-colors"
                      style={{ height: `${(day.total / maxVal) * 100}%` }}
                   ></div>
                </div>
                <span className="text-[10px] text-gray-400 font-medium">{day.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed List */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-semibold text-gray-700">Recent Transactions</h3>
            </div>
            {salesHistory.map((sale) => (
                <div key={sale.id} className="flex justify-between p-4 border-b border-gray-50 last:border-0">
                    <div>
                        <p className="font-medium text-gray-800">{sale.date}</p>
                        <p className="text-xs text-gray-400">{sale.items} items sold</p>
                    </div>
                    <span className="font-bold text-gray-700">₹{sale.total}</span>
                </div>
            ))}
        </div>
      </div>
    );
  };

  // --- Main Layout ---
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 flex justify-center">
      {/* Mobile Container Limit */}
      <div className="w-full max-w-md bg-gray-50 min-h-screen relative flex flex-col shadow-2xl">
        
        {/* Dynamic Content Area */}
        <main className="flex-1 p-5 overflow-y-auto no-scrollbar">
          {activeTab === 'home' && <Dashboard />}
          {activeTab === 'inventory' && <Inventory />}
          {activeTab === 'scan' && <Scanner />}
          {activeTab === 'reports' && <Reports />}
        </main>

        {/* Bottom Navigation */}
        <nav className="bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center sticky bottom-0 z-50 pb-safe">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-medium">Home</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'inventory' ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <Package className="w-6 h-6" />
            <span className="text-[10px] font-medium">Stock</span>
          </button>

          {/* Floating Scan Button */}
          <div className="relative -top-6">
            <button 
              onClick={() => setActiveTab('scan')}
              className="bg-blue-600 text-white p-4 rounded-full shadow-lg shadow-blue-300 hover:bg-blue-700 hover:scale-105 transition-all"
            >
              <Scan className="w-7 h-7" />
            </button>
          </div>

          <button 
            onClick={() => setActiveTab('reports')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'reports' ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <BarChart3 className="w-6 h-6" />
            <span className="text-[10px] font-medium">Reports</span>
          </button>

          <button 
            className="flex flex-col items-center gap-1 text-gray-400"
            onClick={() => alert('Settings would go here')}
          >
            <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white overflow-hidden">
                 <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
            </div>
            <span className="text-[10px] font-medium">Profile</span>
          </button>
        </nav>
      </div>
    </div>
  );
}