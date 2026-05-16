import { useState, useEffect, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingCart,
  ChefHat,
  User,
  Clock,
  CheckCircle2,
  Trash2,
  Plus,
  Minus,
  UtensilsCrossed,
  ArrowRight,
  LogOut,
  Coffee,
  Store
} from 'lucide-react';
import { MenuItem, Order, OrderItem, OrderStatus, STATUS_MAP } from './types.ts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

let socket: Socket;

export default function App() {
  const [role, setRole] = useState<'student' | 'owner' | null>(null);
  const [studentId, setStudentId] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [view, setView] = useState<'menu' | 'orders'>('menu');

  useEffect(() => {
    socket = io();

    socket.on('order_created', (newOrder: Order) => {
      setOrders(prev => [newOrder, ...prev]);
    });

    socket.on('order_updated', ({ id, status }: { id: number; status: OrderStatus }) => {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    fetch('/api/menu').then(res => res.json()).then(setMenu);
    fetch('/api/orders').then(res => res.json()).then(setOrders);
  }, []);

  const studentOrders = useMemo(() =>
    orders.filter(o => o.student_id === studentId),
    [orders, studentId]
  );

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId: number, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === itemId) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId,
        items: cart,
        total: cartTotal
      })
    });
    if (res.ok) {
      setCart([]);
      setView('orders');
    }
  };

  const updateOrderStatus = async (id: number, status: OrderStatus) => {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
  };

  if (!role) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold text-gray-900 font-serif mb-2">AASTU Café</h1>
            <p className="text-gray-600">Select your interface to continue</p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={() => setRole('student')}
              className="flex items-center justify-between p-6 bg-white rounded-2xl border-2 border-transparent hover:border-gray-900 transition-all shadow-sm group"
            >
              <div className="flex items-center gap-4 text-left">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <User className="text-blue-600" />
                </div>
                <div>
                  <h2 className="font-bold text-lg">Student Login</h2>
                  <p className="text-sm text-gray-500">Order your favorite food</p>
                </div>
              </div>
              <ArrowRight className="text-gray-400 group-hover:text-gray-900 transition-colors" />
            </button>
            <button
              onClick={() => setRole('owner')}
              className="flex items-center justify-between p-6 bg-white rounded-2xl border-2 border-transparent hover:border-gray-900 transition-all shadow-sm group"
            >
              <div className="flex items-center gap-4 text-left">
                <div className="p-3 bg-orange-100 rounded-xl">
                  <Store className="text-orange-600" />
                </div>
                <div>
                  <h2 className="font-bold text-lg">Café Owner</h2>
                  <p className="text-sm text-gray-500">Manage orders in real-time</p>
                </div>
              </div>
              <ArrowRight className="text-gray-400 group-hover:text-gray-900 transition-colors" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Student Login View
  if (role === 'student' && !isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] flex items-center justify-center p-6">
        <form
          onSubmit={(e) => { e.preventDefault(); if (studentId) setIsLoggedIn(true); }}
          className="w-full max-w-sm bg-white p-8 rounded-3xl shadow-lg space-y-6"
        >
          <div className="text-center">
            <UtensilsCrossed className="mx-auto h-12 w-12 text-gray-900 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900">Sign In</h2>
            <p className="text-gray-500">Enter your AASTU Student ID</p>
          </div>
          <input
            type="text"
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="ETR/1234/12"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-900 focus:outline-none transition-all"
          />
          <button
            type="submit"
            className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors"
          >
            Start Ordering
          </button>
          <button
            onClick={() => setRole(null)}
            className="w-full py-2 text-gray-500 text-sm hover:text-gray-900"
          >
            Back to Selection
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F0] pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-bottom border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {role === 'owner' ? <ChefHat className="text-orange-600" /> : <Coffee className="text-blue-600" />}
          <h1 className="font-bold text-xl">{role === 'owner' ? 'Kitchen Dashboard' : 'AASTU Café'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {role === 'student' && isLoggedIn && (
            <div className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-xs font-bold text-gray-600 uppercase tracking-tighter">
              <User size={14} />
              {studentId}
            </div>
          )}
          <button
            onClick={() => { setRole(null); setIsLoggedIn(false); setStudentId(''); }}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <LogOut size={20} className="text-gray-400 hover:text-red-500" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto p-4 md:p-6">
        {role === 'student' ? (
          <>
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setView('menu')}
                className={cn(
                  "flex-1 py-3 rounded-2xl font-bold transition-all",
                  view === 'menu' ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-500"
                )}
              >
                Menu
              </button>
              <button
                onClick={() => setView('orders')}
                className={cn(
                  "flex-1 py-3 rounded-2xl font-bold transition-all relative",
                  view === 'orders' ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-500"
                )}
              >
                My Orders
                {studentOrders.some(o => o.status !== 'finished') && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full ring-2 ring-white" />
                )}
              </button>
            </div>

            {view === 'menu' ? (
              <div className="space-y-4">
                {menu.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    className="bg-white p-4 rounded-3xl flex gap-4 items-center shadow-sm"
                  >
                    <div className="w-24 h-24 rounded-2xl bg-gray-100 overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col">
                        <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{item.category}</span>
                        <h3 className="font-bold text-lg">{item.name}</h3>
                        <p className="text-gray-500 text-sm font-medium Amharic">{item.amharic_name}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-bold text-gray-900">{item.price} <span className="text-xs">Br</span></span>
                        <button
                          onClick={() => addToCart(item)}
                          className="bg-gray-900 text-white p-2 rounded-xl active:scale-95 transition-transform"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {studentOrders.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <Clock className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="text-gray-500">No active orders found.</p>
                  </div>
                ) : (
                  studentOrders.map((order) => {
                    const status = STATUS_MAP[order.status];
                    return (
                      <motion.div
                        layout
                        key={order.id}
                        className="bg-white p-6 rounded-3xl shadow-sm space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-gray-400">Order #{order.id}</span>
                            <div className="flex items-center gap-2">
                              <span className={cn("w-2 h-2 rounded-full", status.color.replace('bg-', 'bg-'))} />
                              <h3 className="font-bold text-gray-900">{status.am}</h3>
                            </div>
                            <p className="text-xs text-gray-500">{status.en}</p>
                          </div>
                          {order.status === 'finished' && <CheckCircle2 className="text-green-500" />}
                        </div>
                        <div className="border-t border-dashed border-gray-100 pt-4">
                          <p className="text-sm font-medium text-gray-700">
                            {JSON.parse(order.items).map((i: any) => `${i.quantity}x ${i.name}`).join(', ')}
                          </p>
                        </div>
                        {order.status === 'finished' && (
                          <div className="bg-green-50 p-4 rounded-2xl">
                            <p className="text-green-700 text-sm font-bold">ምግቡ ደርሷል፣ መውሰድ ይችላሉ!</p>
                            <p className="text-green-600 text-xs">Food is ready for pickup.</p>
                          </div>
                        )}
                        {order.status === 'preparing' && (
                          <div className="bg-orange-50 p-4 rounded-2xl">
                            <p className="text-orange-700 text-sm font-bold">ምግቡ እየተዘጋጀ ነው...</p>
                            <p className="text-orange-600 text-xs">Chef is preparing your meal.</p>
                          </div>
                        )}
                      </motion.div>
                    );
                  })
                )}
              </div>
            )}
          </>
        ) : (
          /* Owner View */
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              Pending Orders
              <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full">
                {orders.filter(o => o.status !== 'finished').length}
              </span>
            </h2>
            <div className="space-y-4">
              {orders.map((order) => {
                const items = JSON.parse(order.items) as OrderItem[];
                return (
                  <motion.div
                    layout
                    key={order.id}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-orange-600">#{order.id}</span>
                          <span className="text-sm font-bold">{order.student_id}</span>
                        </div>
                        <p className="text-xs text-gray-400">
                          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className={cn("px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider", STATUS_MAP[order.status].color)}>
                        {order.status}
                      </div>
                    </div>

                    <div className="space-y-2 mb-6">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                          <span className="font-medium">{item.quantity}x {item.name}</span>
                          <span className="text-gray-400">{item.price * item.quantity} Br</span>
                        </div>
                      ))}
                      <div className="border-t pt-2 flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>{order.total} Br</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {order.status === 'placed' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'read')}
                          className="col-span-2 py-3 bg-yellow-400 text-yellow-900 rounded-xl font-bold hover:bg-yellow-500 transition-colors"
                        >
                          Mark as Read (ተነቧል)
                        </button>
                      )}
                      {order.status === 'read' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'preparing')}
                          className="col-span-2 py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors"
                        >
                          Start Preparing (እየተሰራ ነው)
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'finished')}
                          className="col-span-2 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors"
                        >
                          Finish / Ready (ምግቡ ደርሷል)
                        </button>
                      )}
                      {order.status === 'finished' && (
                        <div className="col-span-2 py-3 bg-gray-100 text-gray-400 rounded-xl font-bold text-center">
                          Completed
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Student View Sidebar/Cart (Mobile Friendly Floating Button) */}
      {role === 'student' && view === 'menu' && cart.length > 0 && (
        <AnimatePresence>
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-6 inset-x-6 z-40"
          >
            <div className="bg-gray-900 text-white p-4 rounded-3xl shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-gray-800 p-2 rounded-xl relative">
                    <ShoppingCart size={20} />
                    <span className="absolute -top-1 -right-1 bg-blue-500 text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                      {cart.reduce((a, c) => a + c.quantity, 0)}
                    </span>
                  </div>
                  <span className="font-bold text-lg">{cartTotal} Br</span>
                </div>
                <button
                  onClick={placeOrder}
                  className="bg-white text-gray-900 px-6 py-2 rounded-2xl font-bold active:scale-95 transition-transform"
                >
                  Confirm Order
                </button>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-2 thin-scrollbar">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center justify-between text-xs bg-gray-800 p-2 rounded-xl">
                    <div className="flex items-center gap-2">
                      <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 bg-gray-700 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.id, -1)}><Minus size={12} /></button>
                        <span className="w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)}><Plus size={12} /></button>
                      </div>
                      <span className="font-bold">{item.price * item.quantity} Br</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
