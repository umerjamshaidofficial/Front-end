import React, { useState, useEffect } from 'react';
import { 
  LayoutGrid, Package, TrendingUp, Settings, 
  Plus, Search, Trash2, ShoppingCart, X, 
  AlertCircle, LogOut, User, ShieldCheck, Clock, Receipt
} from 'lucide-react';
import { WATCH_INVENTORY } from './data/inventory';

function App() {
  // --- 1. AUTH & DATA STATE ---
  const [user, setUser] = useState(null); 
  const [authData, setAuthData] = useState({ email: '', password: '' });
  const [cart, setCart] = useState([]); 
  const [loginError, setLoginError] = useState("");
  
  const [watches, setWatches] = useState(() => {
    const savedData = localStorage.getItem('warehouse_pro_vault');
    return savedData ? JSON.parse(savedData) : WATCH_INVENTORY;
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', brand: '', price: '', stock: '', category: 'Mechanical'
  });

  // --- 2. PERSISTENCE ---
  useEffect(() => {
    localStorage.setItem('warehouse_pro_vault', JSON.stringify(watches));
  }, [watches]);

  // --- 3. UPDATED AUTHENTICATION LOGIC ---
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError("");

    // ADMIN CREDENTIALS
    if (authData.email === 'udev@gmail.com' && authData.password === '123') {
      setUser('admin');
    } 
    // CLIENT CREDENTIALS
    else if (authData.email === 'umerjamshiad.official@gmail.com' && authData.password === '112233') {
      setUser('client');
    } 
    else {
      setLoginError("Invalid credentials. Please check your email and password.");
    }
  };

  const handleAddWatch = (e) => {
    e.preventDefault();
    const newWatch = {
      ...formData,
      id: Date.now(),
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      status: parseInt(formData.stock) > 5 ? "In Stock" : "Low Stock",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400" 
    };
    setWatches([newWatch, ...watches]);
    setIsModalOpen(false);
  };

  const handleSell = (id) => {
    setWatches(watches.map(w => 
      w.id === id && w.stock > 0 
        ? { ...w, stock: w.stock - 1, status: w.stock - 1 === 0 ? "Out of Stock" : (w.stock - 1 <= 5 ? "Low Stock" : "In Stock") } 
        : w
    ));
  };

  const handleDelete = (id) => {
    if(window.confirm("Permanent removal from vault?")) {
      setWatches(watches.filter(w => w.id !== id));
    }
  };

  // --- 4. CART LOGIC ---
  const addToCart = (watch) => {
    const existing = cart.find(item => item.id === watch.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === watch.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...watch, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // --- 5. CALCULATIONS ---
  const filteredWatches = watches.filter(w => 
    w.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalValue = watches.reduce((acc, w) => acc + (w.price * w.stock), 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const serviceFee = cart.length > 0 ? 150 : 0;
  const cartTotal = cartSubtotal + serviceFee;

  // --- 6. RENDER: LOGIN PAGE ---
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans">
        <div className="bg-slate-900 border border-slate-800 p-10 rounded-[3.5rem] w-full max-w-md shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl"></div>
          
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center font-black text-slate-950 text-2xl mb-4 shadow-lg shadow-amber-500/20">W</div>
            <h1 className="text-3xl font-black text-white tracking-tighter">Vault<span className="text-amber-500 font-medium">Pro</span></h1>
            <p className="text-slate-500 text-sm mt-2 font-medium">Identity verification required</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 relative z-10">
            {loginError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold p-3 rounded-xl mb-4 text-center uppercase tracking-widest italic">
                {loginError}
              </div>
            )}
            <input 
              type="email" placeholder="Email Address" required
              className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder:text-slate-600"
              onChange={(e) => setAuthData({...authData, email: e.target.value})}
            />
            <input 
              type="password" placeholder="Password" required
              className="w-full bg-slate-800/50 border border-slate-700 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder:text-slate-600"
              onChange={(e) => setAuthData({...authData, password: e.target.value})}
            />
            <button className="w-full py-4 bg-amber-500 text-slate-950 font-black rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-widest text-xs mt-4 shadow-xl shadow-amber-500/10">
              Enter the Vault
            </button>
          </form>
          
          <div className="mt-8 flex justify-center gap-4 grayscale opacity-30">
            <div className="text-[10px] font-black text-white uppercase tracking-widest">Admin Access</div>
            <div className="text-[10px] font-black text-white uppercase tracking-widest">Client Portal</div>
          </div>
        </div>
      </div>
    );
  }

  // --- 7. RENDER: MAIN DASHBOARD ---
  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-500/30">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-slate-900 p-8 flex flex-col gap-10 hidden lg:flex">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center font-black text-slate-950 italic">W</div>
          <span className="font-black text-xl tracking-tighter">Vault<span className="text-amber-500 font-light">Pro</span></span>
        </div>
        
        <nav className="flex flex-col gap-2">
          <NavItem icon={<LayoutGrid size={20}/>} label="Showroom" active />
          {user === 'admin' && <NavItem icon={<ShieldCheck size={20}/>} label="Admin Panel" />}
          <NavItem icon={<Clock size={20}/>} label="History" />
          <NavItem icon={<Settings size={20}/>} label="Profile" />
        </nav>

        <div className="mt-auto bg-slate-900/50 border border-slate-800 p-5 rounded-3xl">
          <div className="flex items-center gap-3 mb-4 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-amber-500 flex-shrink-0 flex items-center justify-center text-slate-900 font-bold uppercase">{user[0]}</div>
            <div className="min-w-0">
              <p className="text-[10px] font-black text-white uppercase truncate">{user === 'admin' ? 'U-Dev' : 'Umer J.'}</p>
              <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Online</p>
            </div>
          </div>
          <button onClick={() => {setUser(null); setCart([]);}} className="w-full flex items-center justify-center gap-2 py-2.5 text-[10px] font-black text-red-500 hover:bg-red-500/10 rounded-xl transition-all uppercase tracking-widest">
            <LogOut size={14}/> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h2 className="text-4xl font-black tracking-tight text-white mb-2 italic">
              {user === 'admin' ? 'Warehouse Manager' : 'Premium Collection'}
            </h2>
            <p className="text-slate-500 font-medium text-sm">
              {user === 'admin' ? `Inventory Valuation: $${totalValue.toLocaleString()}` : 'Select items to begin the inquiry process.'}
            </p>
          </div>

          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-72 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text" placeholder="Search Brand..." 
                className="bg-slate-900 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500/50 outline-none w-full text-white text-sm placeholder:text-slate-700"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {user === 'admin' && (
              <button onClick={() => setIsModalOpen(true)} className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-xl shadow-amber-500/10 transition-all">
                <Plus size={20}/> New Asset
              </button>
            )}
          </div>
        </header>

        {/* CONTENT SPLIT: GRID & CHECKOUT */}
        <div className="flex flex-col xl:flex-row gap-10">
          
          <div className="flex-1">
            {filteredWatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-8">
                {filteredWatches.map(watch => (
                  <div key={watch.id} className="bg-slate-900/40 border border-slate-800/60 rounded-[2.5rem] overflow-hidden group backdrop-blur-sm transition-all hover:border-amber-500/30">
                    <div className="h-56 relative overflow-hidden bg-slate-800">
                      <img src={watch.image} alt={watch.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-90" />
                      <div className="absolute top-4 right-4">
                        <span className="text-[9px] px-3 py-1 rounded-full font-black uppercase bg-slate-950/80 text-amber-500 border border-amber-500/20">
                          {watch.stock} Units
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-8">
                      <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em] mb-2">{watch.brand}</p>
                      <h3 className="font-bold text-xl text-white mb-6 line-clamp-1">{watch.name}</h3>
                      <div className="text-3xl font-black text-white mb-8">${watch.price.toLocaleString()}</div>

                      <div className="flex gap-2">
                        {user === 'admin' ? (
                          <>
                            <button onClick={() => handleSell(watch.id)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3.5 rounded-2xl text-[10px] uppercase tracking-widest transition-all">Sell Unit</button>
                            <button onClick={() => handleDelete(watch.id)} className="px-5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-2xl transition-all"><Trash2 size={18}/></button>
                          </>
                        ) : (
                          <button 
                            onClick={() => addToCart(watch)}
                            disabled={watch.stock === 0}
                            className="w-full py-4 bg-white text-slate-950 font-black rounded-2xl hover:bg-amber-500 transition-all uppercase tracking-widest text-[10px] active:scale-95 disabled:opacity-50"
                          >
                            {watch.stock > 0 ? 'Inquire Now' : 'Out of Stock'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-40 border-2 border-dashed border-slate-900 rounded-[3rem]">
                <AlertCircle size={48} className="text-slate-800 mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest">No matching assets</p>
              </div>
            )}
          </div>

          {/* CHECKOUT SIDEBAR */}
          {user === 'client' && (
            <div className="w-full xl:w-[400px] space-y-6 h-fit sticky top-12">
              <div className="bg-slate-900/60 border border-slate-800 rounded-[3rem] p-8 backdrop-blur-md shadow-2xl shadow-black/50">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <Receipt className="text-amber-500" size={20} />
                    <h2 className="text-xl font-black text-white italic">Your Selection</h2>
                  </div>
                </div>

                <div className="space-y-6 mb-10 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {cart.length === 0 ? (
                    <div className="py-10 text-center">
                      <ShoppingCart size={40} className="mx-auto text-slate-800 mb-3" />
                      <p className="text-slate-600 text-xs font-bold uppercase tracking-widest leading-relaxed">No selection.</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.id} className="flex justify-between items-center animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="flex-1">
                          <p className="text-white font-bold text-sm truncate w-44">{item.name}</p>
                          <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">{item.quantity}x — ${item.price.toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-amber-500 font-black text-sm">${(item.price * item.quantity).toLocaleString()}</span>
                          <button onClick={() => removeFromCart(item.id)} className="text-slate-700 hover:text-red-500 transition-colors"><X size={16}/></button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-slate-800 pt-8 space-y-4">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                    <span>Subtotal</span>
                    <span>${cartSubtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-end pt-4 border-t border-slate-800/50">
                    <span className="text-xs font-black text-white uppercase tracking-widest">Est. Total</span>
                    <span className="text-3xl font-black text-amber-500 leading-none">${cartTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button 
                  disabled={cart.length === 0}
                  className="w-full mt-10 py-5 bg-amber-500 text-slate-950 font-black rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-amber-500/10 active:scale-95 disabled:opacity-20"
                >
                  Finalize Inquiry
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ADMIN MODAL */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center z-50 p-6">
            <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[3.5rem] p-12 shadow-2xl relative">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white bg-slate-800 p-2.5 rounded-full"><X size={20}/></button>
              <h2 className="text-3xl font-black text-white mb-10 italic">Asset Registration</h2>
              <form onSubmit={handleAddWatch} className="space-y-6">
                <input type="text" placeholder="Model Name" required className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500" onChange={(e) => setFormData({...formData, name: e.target.value})} />
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Brand" required className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white outline-none" onChange={(e) => setFormData({...formData, brand: e.target.value})} />
                  <select className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-slate-300 outline-none" onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    <option>Mechanical</option><option>Automatic</option><option>Smart</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="number" placeholder="Price ($)" required className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white outline-none" onChange={(e) => setFormData({...formData, price: e.target.value})} />
                  <input type="number" placeholder="Stock Quantity" required className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 text-white outline-none" onChange={(e) => setFormData({...formData, stock: e.target.value})} />
                </div>
                <button type="submit" className="w-full py-5 bg-amber-500 text-slate-950 font-black rounded-2xl hover:bg-amber-400 transition-all uppercase tracking-widest text-[10px] mt-4">Commit to Database</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false }) {
  return (
    <div className={`flex items-center gap-4 px-6 py-4 rounded-2xl cursor-pointer transition-all ${active ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20' : 'text-slate-500 hover:bg-slate-900 hover:text-white'}`}>
      {icon} <span className="text-[11px] uppercase font-black tracking-[0.2em]">{label}</span>
    </div>
  );
}

export default App;