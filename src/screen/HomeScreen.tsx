'use client';

import React, { useState, useEffect } from 'react';
import styles from './HomeScreen.module.css';
import {
  LayoutDashboard, Users, Calendar, CreditCard,
  UserSquare2, Scissors, ShoppingBag, Clock,
  Percent, Star, UserCircle, ShieldCheck,
  Settings, HelpCircle, LogOut, Search,
  Bell, ChevronDown, ChevronUp, MoreHorizontal, Filter,
  ArrowUpDown, Download, TrendingUp, TrendingDown,
  RefreshCcw, Wallet, MousePointer2, CornerDownLeft, X,
  ShoppingBasket, Landmark, ChevronLeft, BarChart3,
  CheckCircle2, Info, AlertTriangle, Plus, FileDown, Trash2, Check
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const HomeScreen = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [isCreateServiceModalOpen, setIsCreateServiceModalOpen] = useState(false);
  const [isBookingDetailsModalOpen, setIsBookingDetailsModalOpen] = useState(false);
  const [isAddBookingModalOpen, setIsAddBookingModalOpen] = useState(false);
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [isStaffDetailsModalOpen, setIsStaffDetailsModalOpen] = useState(false);
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('General');
  const [staffViewType, setStaffViewType] = useState('Grid');
  const [bookingsViewType, setBookingsViewType] = useState('Table');
  const [staff, setStaff] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);

  // Booking Form State
  const [newBooking, setNewBooking] = useState({
    customer_name: '',
    staff_id: '',
    service_name: '',
    booking_date: '',
    booking_time: '',
    notes: ''
  });

  // Other Form States
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', status: 'Active' });
  const [newStaff, setNewStaff] = useState({ name: '', role: '', phone: '', email: '', address: '', rating: 5, status: 'Available' });
  const [newService, setNewService] = useState({ name: '', description: '', duration: '', price: '', status: 'Active' });
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', stock: '', category: '', status: 'Available' });
  const [newPayment, setNewPayment] = useState({ customer_name: '', amount: '', method: 'Cash', status: 'Success' });
  const [newUser, setNewUser] = useState({ full_name: '', email: '', role: '', permission: '' });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        // Fetch User Profile with error handling
        try {
          const { data: authData, error: authError } = await supabase.auth.getUser();
          if (authError) throw authError;
          
          if (authData?.user) {
            const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', authData.user.id).single();
            if (!profileError && profile) {
              setUserProfile({
                full_name: profile.full_name || 'User',
                role: profile.role || 'Member',
                email: authData.user.email || ''
              });
            } else {
              setUserProfile({
                full_name: authData.user.email?.split('@')[0] || 'User',
                role: 'Member',
                email: authData.user.email || ''
              });
            }
          }
        } catch (authErr) {
          console.warn('Auth check failed:', authErr);
        }

        // Fetch All Modules Data - handle individual failures
        const fetchTable = async (table: string) => {
          try {
            // Some tables don't have 'created_at', so we adjust the order column
            let orderCol = 'created_at';
            if (table === 'profiles') orderCol = 'updated_at';
            
            const { data, error } = await supabase.from(table).select('*').order(orderCol, { ascending: false });
            if (error) {
              // Fallback: try without ordering if the column doesn't exist
              const { data: fallbackData, error: fallbackError } = await supabase.from(table).select('*');
              if (fallbackError) {
                console.error(`Error fetching ${table}:`, fallbackError);
                return [];
              }
              return fallbackData || [];
            }
            return data || [];
          } catch (err) {
            console.error(`Exception fetching ${table}:`, err);
            return [];
          }
        };

        const [
          staffData,
          servicesData,
          productsData,
          bookingsData,
          customersData,
          profilesData,
          paymentsData
        ] = await Promise.all([
          fetchTable('staff'),
          fetchTable('services'),
          fetchTable('products'),
          fetchTable('bookings'),
          fetchTable('customers'),
          fetchTable('profiles'),
          fetchTable('payments')
        ]);

        setStaff(staffData);
        setServices(servicesData);
        setProducts(productsData);
        setBookings(bookingsData);
        setCustomers(customersData);
        setAllUsers(profilesData);
        setPayments(paymentsData);

      } catch (error) {
        console.error('General error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();

    return () => window.removeEventListener('keydown', handleKeyDown);

  }, []);

  const handleCreateBooking = async () => {
    if (!newBooking.customer_name || !newBooking.booking_date) {
      alert('Please fill in required fields');
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .insert([{
          customer_name: newBooking.customer_name,
          staff_id: null,
          staff_name: newBooking.staff_id,
          service_name: newBooking.service_name || 'Haircut',
          booking_date: newBooking.booking_date,
          booking_time: newBooking.booking_time,
          status: 'Pending'
        }]);

      if (error) throw error;

      // Reset & Close
      setNewBooking({ customer_name: '', staff_id: '', service_name: '', booking_date: '', booking_time: '', notes: '' });
      setIsAddBookingModalOpen(false);
      
      // Refresh Data
      const { data: updatedBookings } = await supabase.from('bookings').select('*');
      if (updatedBookings) setBookings(updatedBookings);

    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Failed to create booking');
    }
  };

  const handleCreateCustomer = async () => {
    if (!newCustomer.name) {
      alert('Please enter a customer name');
      return;
    }

    try {
      const trimmedEmail = newCustomer.email.trim();
      const { error } = await supabase.from('customers').insert([{
        name: newCustomer.name,
        email: trimmedEmail === '' ? null : trimmedEmail,
        phone: newCustomer.phone || null,
        status: newCustomer.status || 'Active'
      }]);

      if (error) throw error;

      setNewCustomer({ name: '', email: '', phone: '', status: 'Active' });
      setIsAddCustomerModalOpen(false);
      
      const { data } = await supabase.from('customers').select('*');
      if (data) setCustomers(data);
      alert('Customer added successfully!');
    } catch (error: any) {
      console.error('Error creating customer:', error);
      if (error.code === '23505') {
        alert('Cilad: Email-kan hore ayaa loo isticmaalay. Fadlan isticmaal email kale.\n(Error: This email is already registered. Please use a different one.)');
      } else {
        alert('Failed to create customer: ' + (error.message || error.details || 'Unknown error'));
      }
    }
  };

  const handleCreateStaff = async () => {
    if (!newStaff.name || !newStaff.role) {
      alert('Please fill in the required fields (Name and Role)');
      return;
    }

    try {
      // Included 'address' in insert
      const { error } = await supabase.from('staff').insert([{
        name: newStaff.name,
        role: newStaff.role,
        phone: newStaff.phone || null,
        email: newStaff.email || null,
        address: newStaff.address || null
      }]);
      
      if (error) throw error;

      setNewStaff({ name: '', role: '', phone: '', email: '', address: '', rating: 5, status: 'Available' });
      setIsAddStaffModalOpen(false);
      const { data } = await supabase.from('staff').select('*');
      if (data) setStaff(data);
      alert('Staff member added successfully!');
    } catch (err: any) { 
      console.error('Error adding staff:', err);
      alert('Error adding staff: ' + (err.message || err.details || 'Unknown error')); 
    }
  };




  const handleCreateService = async () => {
    try {
      const numericPrice = parseFloat(newService.price.replace(/[^0-9.]/g, '')) || 0;
      const numericDuration = parseInt(newService.duration.replace(/[^0-9]/g, ''), 10) || 0;

      const { error } = await supabase.from('services').insert([{
        name: newService.name,
        price: numericPrice,
        duration_minutes: numericDuration
      }]);
      if (error) throw error;
      setNewService({ name: '', description: '', duration: '', price: '', status: 'Active' });
      setIsCreateServiceModalOpen(false);
      const { data } = await supabase.from('services').select('*');
      if (data) setServices(data);
    } catch (err: any) { 
      console.error('Error adding service:', err);
      alert('Error adding service: ' + (err.message || err.details || JSON.stringify(err))); 
    }
  };

  const handleCreateProduct = async () => {
    try {
      const numericPrice = parseFloat(newProduct.price.replace(/[^0-9.]/g, '')) || 0;
      const numericStock = parseInt(newProduct.stock.toString().replace(/[^0-9]/g, ''), 10) || 0;

      const { error } = await supabase.from('products').insert([{
        name: newProduct.name,
        category: newProduct.category,
        price: numericPrice,
        stock: numericStock,
        status: newProduct.status
      }]);
      if (error) throw error;
      setNewProduct({ name: '', description: '', price: '', stock: '', category: '', status: 'Available' });
      setIsAddProductModalOpen(false);
      const { data } = await supabase.from('products').select('*');
      if (data) setProducts(data);
    } catch (err: any) { 
      console.error('Error adding product:', err);
      alert('Error adding product: ' + (err.message || err.details || JSON.stringify(err))); 
    }
  };

  const handleCreatePayment = async () => {
    try {
      const numericAmount = parseFloat(newPayment.amount.replace(/[^0-9.]/g, '')) || 0;

      const { error } = await supabase.from('payments').insert([{
        amount: numericAmount,
        method: newPayment.method,
        status: newPayment.status
      }]);
      if (error) throw error;
      setNewPayment({ customer_name: '', amount: '', method: 'Cash', status: 'Success' });
      setIsAddPaymentModalOpen(false);
      const { data } = await supabase.from('payments').select('*');
      if (data) setPayments(data);
    } catch (err: any) { 
      console.error('Error adding payment:', err);
      alert('Error adding payment: ' + (err.message || err.details || JSON.stringify(err))); 
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.full_name || !newUser.email) {
      alert('Please enter a name and email.');
      return;
    }
    
    try {
      // In a real app, you'd use a Supabase Edge Function or Admin API to create auth user.
      // For now, we'll insert into the profiles table to manage it in the dashboard.
      const { error } = await supabase.from('profiles').insert([{
        full_name: newUser.full_name,
        email: newUser.email,
        role: newUser.role || 'Staff'
      }]);
      
      if (error) throw error;
      
      const { data } = await supabase.from('profiles').select('*');
      if (data) setAllUsers(data);
      
      setNewUser({ full_name: '', email: '', role: '', permission: '' });
      setIsEditModalOpen(false);
      alert('User profile successfully created!');
    } catch (err: any) { 
      console.error('Error adding user:', err);
      alert('Error adding user: ' + (err.message || err.details || JSON.stringify(err))); 
    }
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      const { error } = await supabase.from('products').delete().eq('id', productToDelete);
      if (error) throw error;
      
      setProducts(products.filter(p => p.id !== productToDelete));
      setIsDeleteConfirmModalOpen(false);
      setProductToDelete(null);
    } catch (err: any) {
      console.error('Error deleting product:', err);
      alert('Error deleting product: ' + (err.message || JSON.stringify(err)));
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
      if (error) throw error;
      setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
    } catch (err: any) {
      console.error('Error updating booking:', err);
      alert('Error updating booking: ' + (err.message || JSON.stringify(err)));
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete/cancel this booking?')) return;
    try {
      const { error } = await supabase.from('bookings').delete().eq('id', id);
      if (error) throw error;
      setBookings(bookings.filter(b => b.id !== id));
    } catch (err: any) {
      console.error('Error deleting booking:', err);
      alert('Error deleting booking: ' + (err.message || JSON.stringify(err)));
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customerToDelete) return;
    try {
      const { error } = await supabase.from('customers').delete().eq('id', customerToDelete);
      if (error) throw error;
      
      setCustomers(customers.filter(c => c.id !== customerToDelete));
      setIsDeleteConfirmModalOpen(false);
      setCustomerToDelete(null);
    } catch (err: any) {
      console.error('Error deleting customer:', err);
      alert('Error deleting customer: ' + (err.message || JSON.stringify(err)));
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (!window.confirm('Ma hubtaa inaad tirtirto xubintan shaqaalaha ah? (Are you sure you want to delete this staff member?)')) return;
    try {
      const { error } = await supabase.from('staff').delete().eq('id', id);
      if (error) throw error;
      setStaff(staff.filter(s => s.id !== id));
    } catch (err: any) {
      console.error('Error deleting staff:', err);
      alert('Cillad ayaa dhacday xilliga tirtiridda.');
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!window.confirm('Ma hubtaa inaad tirtirto adeeggan? (Are you sure you want to delete this service?)')) return;
    try {
      const { error, data } = await supabase.from('services').delete().eq('id', id).select();
      
      if (error) throw error;
      
      if (!data || data.length === 0) {
        alert('Cillad: Database-ka ma ogolaan in adeeggan la tirtiro. Fadlan hubi "RLS Policies" ee Supabase.');
        return;
      }

      setServices(services.filter(s => s.id !== id));
    } catch (err: any) {
      console.error('Error deleting service:', err);
      alert('Cillad: ' + err.message);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Ma hubtaa inaad tirtirto isticmaalahan? (Are you sure you want to delete this user?)')) return;
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) throw error;
      setAllUsers(allUsers.filter(u => u.id !== id));
    } catch (err: any) {
      console.error('Error deleting user:', err);
      alert('Cillad ayaa dhacday xilliga tirtiridda.');
    }
  };

  const handleDeletePayment = async (id: string) => {
    if (!window.confirm('Ma hubtaa inaad tirtirto bixintan? (Are you sure you want to delete this payment?)')) return;
    try {
      const { error } = await supabase.from('payments').delete().eq('id', id);
      if (error) throw error;
      setPayments(payments.filter(p => p.id !== id));
    } catch (err: any) {
      console.error('Error deleting payment:', err);
      alert('Cillad ayaa dhacday xilliga tirtiridda.');
    }
  };

  const sidebarItems = [
    {
      group: 'Home', items: [
        { name: 'Overview', icon: <LayoutDashboard size={20} />, active: true },
        { name: 'Customers', icon: <Users size={20} /> },
        { name: 'Bookings', icon: <Calendar size={20} /> },
        { name: 'Payments', icon: <CreditCard size={20} /> },
      ]
    },
    {
      group: 'Management', items: [
        { name: 'Staff', icon: <UserSquare2 size={20} /> },
        { name: 'Services', icon: <Scissors size={20} /> },
        { name: 'Products', icon: <ShoppingBag size={20} /> },
      ]
    },
    {
      group: 'User', items: [
        { name: 'Users', icon: <UserCircle size={20} /> },
      ]
    }
  ];

  const totalRevenue = payments.reduce((acc, curr) => acc + (parseFloat(String(curr.amount || '0').replace('$', '')) || 0), 0);

  const stats = [
    { title: "Total revenue", value: `$${totalRevenue.toLocaleString()}`, change: '10.5%', trend: 'up', icon: <Wallet size={20} /> },
    { title: "Total bookings", value: bookings.length.toString(), change: '10.5%', trend: 'up', icon: <ShoppingBag size={20} /> },
    { title: 'Total Services', value: services.length.toString(), change: '10.5%', trend: 'up', icon: <Scissors size={20} /> },
  ];

  const chartData = [
    { day: 'Sun', value: payments.filter(p => new Date(p.created_at).getDay() === 0).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 14000 },
    { day: 'Mon', value: payments.filter(p => new Date(p.created_at).getDay() === 1).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 18000 },
    { day: 'Tue', value: payments.filter(p => new Date(p.created_at).getDay() === 2).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 16000 },
    { day: 'Wed', value: payments.filter(p => new Date(p.created_at).getDay() === 3).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 15000 },
    { day: 'Thu', value: payments.filter(p => new Date(p.created_at).getDay() === 4).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 25000 },
    { day: 'Fri', value: payments.filter(p => new Date(p.created_at).getDay() === 5).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 18000 },
    { day: 'Sat', value: payments.filter(p => new Date(p.created_at).getDay() === 6).reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0), value2: 15000 },
  ];

  const bookingStats = [
    { title: 'Booking Completed', value: bookings.filter(b => b.status === 'Completed').length.toString(), trend: '+8.5%', type: 'up', icon: <CheckCircle2 size={20} /> },
    { title: 'Booking Confirmed', value: bookings.filter(b => b.status === 'Confirmed').length.toString(), trend: '-5.5%', type: 'down', icon: <Info size={20} /> },
    { title: 'Booking Pending', value: bookings.filter(b => b.status === 'Pending').length.toString(), trend: '+5.57%', type: 'up', icon: <Clock size={20} /> },
    { title: 'Booking Cancelled', value: bookings.filter(b => b.status === 'Cancelled').length.toString(), trend: '-9.15%', type: 'down', icon: <X size={20} /> },
  ];

  const customerStats = [
    { title: 'Total Customers', value: customers.length.toString(), trend: '+12%', type: 'up', icon: <Users size={20} /> },
    { title: 'New Customers', value: customers.filter(c => new Date(c.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length.toString(), trend: '+5%', type: 'up', icon: <UserSquare2 size={20} /> },
    { title: 'Active Customers', value: customers.filter(c => (c.status || '').toLowerCase() === 'active').length.toString(), trend: '+2%', type: 'up', icon: <CheckCircle2 size={20} /> },
  ];

  const productStats = [
    { title: 'Total Products', value: products.length.toString(), trend: '+5.4%', type: 'up', icon: <ShoppingBag size={20} /> },
    { title: 'Out of Stock', value: products.filter(p => p.stock <= 0).length.toString(), trend: '-2.1%', type: 'down', icon: <AlertTriangle size={20} /> },
    { title: 'Top Category', value: 'Hair Care', trend: '+12%', type: 'up', icon: <TrendingUp size={20} /> },
  ];

  const paymentStatsData = [
    { title: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, trend: '+12.5%', type: 'up', icon: <Wallet size={20} /> },
    { title: 'Successful', value: payments.filter(p => (p.status || '').toLowerCase() === 'success').length.toString(), trend: '+8.2%', type: 'up', icon: <CheckCircle2 size={20} /> },
    { title: 'Pending', value: payments.filter(p => (p.status || '').toLowerCase() === 'pending').length.toString(), trend: '-2.4%', type: 'down', icon: <Clock size={20} /> },
  ];

  return (
    <div className={styles.container}>
      {/* Search Modal */}
      {isSearchOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsSearchOpen(false)}>
          <div className={styles.searchModal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalSearch}>
              <Search size={22} color="#94a3b8" />
              <input type="text" placeholder="Search" autoFocus />
            </div>
            <div className={styles.modalContent}>
              <p className={styles.jumpTo}>Jump to</p>
              <div className={styles.searchResult}>
                <div className={styles.resultIcon}><Calendar size={20} /></div>
                <span>My Bookings</span>
              </div>
              <div className={styles.searchResult}>
                <div className={styles.resultIcon}><ShoppingBasket size={20} /></div>
                <span>My Product</span>
              </div>
              <div className={styles.searchResult}>
                <div className={styles.resultIcon}><Landmark size={20} /></div>
                <span>My Balance</span>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <div className={styles.hint}>
                <span className={styles.key}>↑</span>
                <span className={styles.key}>↓</span>
                <span>Navigate</span>
              </div>
              <div className={styles.hint}>
                <span className={styles.key}><CornerDownLeft size={12} /></span>
                <span>Select</span>
              </div>
              <div className={styles.hint}>
                <span className={styles.key}>Esc</span>
                <span>Quit</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.logoSection}>
          <div className={styles.logoIcon}>
            <Scissors size={20} color="#000" fill="#000" />
          </div>
          <span className={styles.logoText}>Maqas</span>
          <div className={styles.collapseIcon}>
            <ChevronLeft size={16} color="#94a3b8" />
          </div>
        </div>



        <nav className={styles.nav}>
          {sidebarItems.map((group, idx) => (
            <div key={idx} className={styles.navGroup}>
              <p className={styles.groupTitle}>{group.group}</p>
              {group.items.map((item, i) => (
                <div 
                  key={i} 
                  className={`${styles.navItem} ${activeTab === item.name ? styles.navItemActive : ''}`}
                  onClick={() => setActiveTab(item.name)}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.navItem}>
            <HelpCircle size={20} />
            <span>Help Center</span>
          </div>
          <div className={`${styles.navItem} ${styles.logout}`} onClick={() => setIsLogoutModalOpen(true)}>
            <LogOut size={20} />
            <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerTitle}>
            <h2>{activeTab}</h2>
          </div>
          <div className={styles.headerActions}>
            <div className={styles.headerIcons}>
              <RefreshCcw size={18} className={styles.headerIcon} />
              <button 
                className={styles.notificationBtn}
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              >
                <Bell size={18} />
                <span className={styles.notifBadge}></span>
              </button>
            </div>
            <div className={styles.profile}>
              <div className={styles.avatar}>
                <img src={`https://ui-avatars.com/api/?name=${(userProfile?.full_name || 'User').split(' ').join('+')}&background=fef3c7&color=d97706`} alt="User" />
              </div>
              <div className={styles.profileInfo}>
                <p className={styles.profileName}>{userProfile?.full_name || 'Loading...'}</p>
                <p className={styles.profileRole}>{userProfile?.role || 'Member'}</p>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.breadcrumb}>
          <span className={styles.crumbGroup}>{['Staff', 'Services', 'Payments', 'Products'].includes(activeTab) ? 'Management' : (activeTab === 'Users' ? 'User' : 'Home')}</span>
          <span className={styles.separator}>/</span>
          <span className={styles.activePage}>{activeTab}</span>
        </div>

        {activeTab === 'Overview' && (
          <>
            {/* Stats Cards */}
            <section className={styles.statsGrid}>
              {stats.map((stat, idx) => (
                <div key={idx} className={styles.statCard}>
                  <div className={styles.statIcon}>{stat.icon}</div>
                  <div className={styles.statInfo}>
                    <p className={styles.statTitle}>{stat.title}</p>
                    <h3 className={styles.statValue}>{stat.value}</h3>
                  </div>
                  <span className={`${styles.statChange} ${stat.trend === 'up' ? styles.up : styles.down}`}>
                    {stat.trend === 'up' ? '↑' : '↓'} {stat.change}
                  </span>
                </div>
              ))}
            </section>

            {/* Weekly Revenue Section */}
            <div className={styles.revenueCard}>
              <div className={styles.cardHeader}>
                <div className={styles.headerLeft}>
                  <h3>Weekly Revenue</h3>
                </div>
                <div className={styles.cardHeaderActions}>
                  <button>Bar Chart <ChevronDown size={14} /></button>
                  <button><RefreshCcw size={14} /></button>
                </div>
              </div>

              <div className={styles.chartSubHeader}>
                <div className={styles.chartValue}>
                  <h3>324</h3>
                  <span className={styles.up}>↑ 4,5%</span>
                  <p>Last updated: Jun 16, 2025</p>
                </div>
              </div>

              <div className={styles.barChartContainer}>
                <div className={styles.yAxis}>
                  <span>25k</span>
                  <span>20k</span>
                  <span>15k</span>
                  <span>10k</span>
                  <span>5k</span>
                  <span>0</span>
                </div>
                <div className={styles.chartMain}>
                  <div className={styles.gridLines}>
                    {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className={styles.gridLine}></div>)}
                  </div>
                  <div className={styles.barsArea}>
                    {chartData.map((data, idx) => (
                      <div key={idx} className={styles.barGroup}>
                        <div className={styles.barStack}>
                          <div className={`${styles.bar} ${styles.barValue2}`} style={{ height: `${(data.value2 / 25000) * 100}%` }}></div>
                          <div className={`${styles.bar} ${styles.barValue}`} style={{ height: `${(data.value / 25000) * 100}%` }}>
                            {idx === 3 && (
                              <div className={styles.chartTooltip}>
                                <p className={styles.tooltipValue}>15,647</p>
                                <p className={styles.tooltipDate}>May 12, 2025</p>
                              </div>
                            )}
                          </div>
                        </div>
                        <span className={styles.dayLabel}>{data.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Bookings Table */}
            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Recent Bookings</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search" />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th><input type="checkbox" /></th>
                      <th>No</th>
                      <th>Customer Name</th>
                      <th>Services</th>
                      <th>Booking Date</th>
                      <th>Staff Name</th>
                      <th>Status</th>
                      </tr>
                  </thead>
                  <tbody>
                    {bookings.filter(b => 
                      (b.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (b.service_name || '').toLowerCase().includes(searchTerm.toLowerCase())
                    ).slice(0, 5).map((b, idx) => (
                      <tr key={b.id || idx}>
                        <td><input type="checkbox" /></td>
                        <td>{idx + 1}</td>
                        <td>{b.customer_name}</td>
                        <td>{b.service_name}</td>
                        <td>{b.booking_date} - {b.booking_time}</td>
                        <td>{b.staff_name || b.staff_id}</td>
                        <td>
                          <span className={`${styles.status} ${styles[(b.status || 'pending').toLowerCase()]}`}>
                            {b.status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No recent bookings found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
        {activeTab === 'Customers' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button className={styles.exportBtn}><Download size={18} /> Export CSV</button>
              <button className={styles.addUserBtn} onClick={() => setIsAddCustomerModalOpen(true)}><Plus size={18} /> Add New Customer</button>
            </div>

            <section className={styles.statsGrid} style={{ marginBottom: '2rem' }}>
              {customerStats.map((stat, idx) => (
                <div key={idx} className={styles.statCard}>
                  <div className={styles.statHeader}>
                    <div className={styles.statIcon}>{stat.icon}</div>
                  </div>
                  <div className={styles.statInfo}>
                    <p className={styles.statTitle}>{stat.title}</p>
                    <div className={styles.statMain}>
                      <h3 className={styles.statValue}>{stat.value}</h3>
                      <span className={`${styles.trend} ${styles[stat.type]}`}>
                        {stat.type === 'up' ? '↑' : '↓'} {stat.trend}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Customers Table</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search customer..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th><input type="checkbox" /></th>
                      <th>No</th>
                      <th>Customer</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Join Date</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.filter(c => 
                      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (c.phone || '').includes(searchTerm)
                    ).map((c, idx) => (
                      <tr key={c.id || idx}>
                        <td><input type="checkbox" /></td>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td style={{ color: '#64748b' }}>{c.email}</td>
                        <td>{c.phone}</td>
                        <td style={{ color: '#64748b' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                        <td>
                          <span className={`${styles.status} ${styles[(c.status || 'active').toLowerCase()]}`}>
                            <span className={styles.dot}></span> {c.status || 'Active'}
                          </span>
                        </td>
                        <td><MoreHorizontal size={16} onClick={() => { setCustomerToDelete(c.id); setIsDeleteConfirmModalOpen(true); }} style={{ cursor: 'pointer' }} /></td>
                      </tr>
                    ))}
                    {customers.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No customers found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </section>
          </>
        )}



        {activeTab === 'Payments' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button className={styles.exportBtn}><Download size={18} /> Export CSV</button>
              <button className={styles.addUserBtn} onClick={() => setIsAddPaymentModalOpen(true)}><Plus size={18} /> Add Payment</button>
            </div>

            <section className={styles.statsGrid} style={{ marginBottom: '2rem' }}>
              {paymentStatsData.map((stat, idx) => (
                <div key={idx} className={styles.statCard}>
                  <div className={styles.statHeader}>
                    <div className={styles.statIcon}>
                      {stat.icon}
                    </div>
                  </div>
                  <div className={styles.statInfo}>
                    <p className={styles.statTitle}>{stat.title}</p>
                    <div className={styles.statMain}>
                      <h3 className={styles.statValue}>{stat.value}</h3>
                      <span className={`${styles.trend} ${styles[stat.type]}`}>
                        {stat.type === 'up' ? '↑' : '↓'} {stat.trend}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Payments Table</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search payments..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th><input type="checkbox" /></th>
                      <th>No</th>
                      <th>Name</th>
                      <th>Amount</th>
                      <th>Payment Method</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.filter(p => 
                      (p.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (p.method || '').toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((p, idx) => (
                      <tr key={p.id || idx}>
                        <td><input type="checkbox" /></td>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{p.customer_name}</td>
                        <td style={{ fontWeight: 700 }}>{p.amount}</td>
                        <td style={{ color: '#64748b' }}>{p.method}</td>
                        <td>
                          <span className={`${styles.status} ${styles[(p.status || 'success').toLowerCase()]}`}>
                            <span className={styles.dot}></span> {p.status || 'Success'}
                          </span>
                        </td>
                         <td><Trash2 size={16} color="#ef4444" onClick={() => handleDeletePayment(p.id)} style={{ cursor: 'pointer' }} /></td>
                      </tr>
                    ))}
                    {payments.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No payments found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </section>
          </>
        )}

        {activeTab === 'Services' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button className={styles.addUserBtn} onClick={() => setIsCreateServiceModalOpen(true)}><Plus size={18} /> Create Service</button>
            </div>

            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Services Table</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search services..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th><input type="checkbox" /></th>
                      <th>No</th>
                      <th>Service Name</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.filter(s => 
                      (s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (s.description || '').toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((s, idx) => (
                      <tr key={s.id || idx}>
                        <td><input type="checkbox" /></td>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                        <td style={{ fontWeight: 700 }}>{s.price}</td>
                        <td>
                          <span className={`${styles.status} ${styles[(s.status || 'active').toLowerCase()]}`}>
                            <span className={styles.dot}></span> {s.status || 'Active'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <Trash2 size={16} color="#ef4444" onClick={() => handleDeleteService(s.id)} style={{ cursor: 'pointer' }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                    {services.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No services found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </section>
          </>
        )}

        {activeTab === 'Staff' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button 
                className={styles.exportBtn}
                onClick={() => setStaffViewType(staffViewType === 'Table' ? 'Grid' : 'Table')}
              >
                {staffViewType === 'Table' ? 'Table View' : 'Grid View'} <ChevronDown size={14} />
              </button>
              <button className={styles.addUserBtn} onClick={() => setIsAddStaffModalOpen(true)}><Plus size={18} /> Add Staff</button>
            </div>

            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Staff {staffViewType === 'Table' ? 'Table' : 'Grid'}</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search staff..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>

              {staffViewType === 'Table' ? (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th><input type="checkbox" /></th>
                        <th>No</th>
                        <th>Name</th>
                        <th>Phone Number</th>
                        <th>Email</th>
                        <th>Address</th>
                        <th>Rating</th>
                        <th>Status</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {staff.filter(s => 
                        (s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (s.role || '').toLowerCase().includes(searchTerm.toLowerCase())
                      ).map((s, idx) => (
                        <tr key={s.id || idx}>
                          <td><input type="checkbox" /></td>
                          <td>{idx + 1}</td>
                          <td>
                            <div className={styles.staffProfile}>
                              <div className={styles.staffAvatar}>
                                <img src={`https://ui-avatars.com/api/?name=${(s.name || '').split(' ').join('+')}&background=random`} alt="" />
                              </div>
                              <div className={styles.staffInfo}>
                                <span className={styles.staffName} style={{ fontWeight: 600, display: 'block' }}>{s.name}</span>
                                <span className={styles.staffRole} style={{ fontSize: '0.75rem', color: '#64748b' }}>{s.role || 'Hair Stylist'}</span>
                              </div>
                            </div>
                          </td>
                          <td>{s.phone}</td>
                          <td>{s.email}</td>
                          <td>{s.address}</td>
                          <td>
                            <div className={styles.rating}>
                              {[1, 2, 3, 4, 5].map(i => (
                                <Star key={i} size={14} fill={i <= (s.rating || 0) ? "#fbb300" : "none"} color={i <= (s.rating || 0) ? "#fbb300" : "#e2e8f0"} />
                              ))}
                            </div>
                          </td>
                          <td>
                            <span className={`${styles.status} ${styles[(s.status || 'available').toLowerCase()]}`}>
                              <span className={styles.dot}></span> {s.status || 'Available'}
                            </span>
                          </td>
                          <td><MoreHorizontal size={16} onClick={() => { setSelectedStaff(s); setIsStaffDetailsModalOpen(true); }} style={{ cursor: 'pointer' }} /></td>
                          <td><Trash2 size={16} color="#ef4444" onClick={() => handleDeleteStaff(s.id)} style={{ cursor: 'pointer' }} /></td>
                        </tr>
                      ))}
                      {staff.length === 0 && (
                        <tr>
                          <td colSpan={10} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No staff members found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={styles.staffGrid}>
                  {staff.filter(s => 
                    (s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (s.role || '').toLowerCase().includes(searchTerm.toLowerCase())
                  ).map((s) => (
                    <div key={s.id} className={styles.staffCardV2} onClick={() => { setSelectedStaff(s); setIsStaffDetailsModalOpen(true); }} style={{ cursor: 'pointer' }}>
                      <div className={styles.cardV2Header}>
                        <div className={styles.cardV2Profile}>
                          <div className={styles.cardV2Avatar}>
                            <img src={`https://ui-avatars.com/api/?name=${(s.name || 'Staff').split(' ').join('+')}&background=random`} alt="" />
                          </div>
                          <span className={styles.cardV2Name}>{s.name}</span>
                        </div>
                        <Trash2 size={16} color="#ef4444" onClick={(e) => { e.stopPropagation(); handleDeleteStaff(s.id); }} style={{ cursor: 'pointer' }} />
                      </div>
                      
                      <div className={styles.cardV2Status}>
                        <TrendingUp size={14} />
                        <span>{s.status}</span>
                      </div>

                      <div className={styles.cardV2Body}>
                        <div className={styles.cardV2Item}>
                          <Bell size={14} />
                          <span>{s.email}</span>
                        </div>
                        <div className={styles.cardV2Item}>
                          <RefreshCcw size={14} />
                          <span>{s.phone}</span>
                        </div>
                        <div className={styles.cardV2Item}>
                          <Landmark size={14} />
                          <span>{s.address}</span>
                        </div>
                      </div>

                      <div className={styles.cardV2Footer}>
                        <button className={styles.cardActionBtn}><RefreshCcw size={14} /> Phone</button>
                        <button className={styles.cardActionBtn}><Bell size={14} /> Email</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              

            </section>
          </>
        )}

        {activeTab === 'Users' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button className={styles.exportBtn}><FileDown size={18} /> Export CSV</button>
              <button className={styles.addUserBtn} onClick={() => setIsEditModalOpen(true)}><Plus size={18} /> Add New User</button>
            </div>

            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Users Table</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search users..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th><input type="checkbox" /></th>
                      <th>No</th>
                      <th>Full Name</th>
                      <th>Email Address</th>
                      <th>Phone Number</th>
                      <th>Role</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.filter(u => 
                      (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((u, idx) => (
                      <tr key={u.id || idx}>
                        <td><input type="checkbox" /></td>
                        <td>{idx + 1}</td>
                        <td>{u.full_name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone_number}</td>
                        <td>
                          <span className={`${styles.status} ${styles[(u.role || 'staff').toLowerCase()]}`}>
                            {u.role || 'Staff'}
                          </span>
                        </td>
                        <td><Trash2 size={16} color="#ef4444" onClick={() => handleDeleteUser(u.id)} style={{ cursor: 'pointer' }} /></td>
                      </tr>
                    ))}
                    {allUsers.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No users found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </section>
          </>
        )}

        {/* Notifications Popover */}
        {isNotificationsOpen && (
          <div className={styles.notificationsPopover}>
            {/* ... existing notifications code ... */}
          </div>
        )}

        {/* Booking Details Modal */}
        {isBookingDetailsModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsBookingDetailsModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Booking Details</h3>
                <button onClick={() => setIsBookingDetailsModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Customer <span>*</span></label>
                  <input type="text" defaultValue="Lucas Lee" />
                </div>
                <div className={styles.formGroup}>
                  <label>Staff <span>*</span></label>
                  <div className={styles.selectField}>
                    <span>Amelia Harris</span>
                    <ChevronDown size={18} />
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>Services <span>*</span></label>
                  <div className={styles.multiSelectField}>
                    <div className={styles.tag}>Haircut <X size={12} /></div>
                    <div className={styles.tag}>Coloring <X size={12} /></div>
                    <ChevronDown size={18} style={{ marginLeft: 'auto', color: '#94a3b8' }} />
                  </div>
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Date <span>*</span></label>
                    <input type="text" defaultValue="May 23, 2025" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Time <span>*</span></label>
                    <div className={styles.selectField}>
                      <span>5.00 PM</span>
                      <ChevronDown size={18} />
                    </div>
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>Notes (optional)</label>
                  <div className={styles.textareaWrapper}>
                    <textarea placeholder="Add notes here..." rows={4}></textarea>
                    <span className={styles.charCount}>50/200</span>
                  </div>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsBookingDetailsModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn}>Confirmed</button>
              </div>
            </div>
          </div>
        )}

        {/* Create New Service Modal */}
        {isCreateServiceModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsCreateServiceModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Create New Services</h3>
                <button onClick={() => setIsCreateServiceModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Service Name <span>*</span></label>
                  <input type="text" placeholder="Service name" value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Description <span>*</span></label>
                  <div className={styles.textareaWrapper}>
                    <textarea placeholder="Service description" rows={5} value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})}></textarea>
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>Price <span>*</span></label>
                  <input type="text" placeholder="$45.00" value={newService.price} onChange={e => setNewService({...newService, price: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Duration <span>*</span></label>
                  <input type="text" placeholder="45 minutes" value={newService.duration} onChange={e => setNewService({...newService, duration: e.target.value})} />
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsCreateServiceModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreateService}>Submit</button>
              </div>
            </div>
          </div>
        )}

        {/* Add New Staff Modal */}
        {isAddStaffModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsAddStaffModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Add New Staff</h3>
                <button onClick={() => setIsAddStaffModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Name <span>*</span></label>
                  <input type="text" placeholder="Full name" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Role <span>*</span></label>
                  <input type="text" placeholder="Barber, Manager, etc." value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Phone <span>*</span></label>
                  <input type="text" placeholder="Phone number" value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Email <span>*</span></label>
                  <input type="email" placeholder="Email address" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Address</label>
                  <input type="text" placeholder="Address" value={newStaff.address} onChange={e => setNewStaff({...newStaff, address: e.target.value})} />
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsAddStaffModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreateStaff}>Submit</button>
              </div>
            </div>
          </div>
        )}

        {/* Update User Modal */}
        {isEditModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsEditModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Update User</h3>
                <button onClick={() => setIsEditModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Name <span>*</span></label>
                  <input type="text" placeholder="Enter full name" value={newUser.full_name} onChange={e => setNewUser({...newUser, full_name: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Email Address <span>*</span></label>
                  <input type="email" placeholder="Enter email address" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Role <span>*</span></label>
                  <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                    <option value="">Select Role</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Staff">Staff</option>
                    <option value="Customer">Customer</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Permission <span>*</span></label>
                  <select value={newUser.permission} onChange={e => setNewUser({...newUser, permission: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                    <option value="">Select Permission</option>
                    <option value="View Bookings">View Bookings</option>
                    <option value="View Payments">View Payments</option>
                  </select>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreateUser}>Submit</button>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'Bookings' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button 
                className={styles.exportBtn}
                onClick={() => setBookingsViewType(bookingsViewType === 'Table' ? 'Calendar' : 'Table')}
              >
                {bookingsViewType === 'Table' ? 'Table View' : 'Calendar View'} <ChevronDown size={14} />
              </button>
              <button className={styles.exportBtn} style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0' }}><Download size={18} /> Export CSV</button>
              <button className={styles.addUserBtn} onClick={() => setIsAddBookingModalOpen(true)}><Plus size={18} /> Add Booking</button>
            </div>

            {bookingsViewType === 'Table' ? (
              <>
                <section className={styles.statsGrid} style={{ marginBottom: '2rem' }}>
                  {bookingStats.map((stat, idx) => (
                    <div key={idx} className={styles.statCard}>
                      <div className={styles.statHeader}>
                        <div className={styles.statIcon}>
                          {stat.icon}
                        </div>
                      </div>
                      <div className={styles.statInfo}>
                        <p className={styles.statTitle}>{stat.title}</p>
                        <div className={styles.statMain}>
                          <h3 className={styles.statValue}>{stat.value}</h3>
                          <span className={`${styles.trend} ${styles[stat.type]}`}>
                            {stat.type === 'up' ? '↑' : '↓'} {stat.trend}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </section>

                <section className={styles.bookingsTableCard}>
                  <div className={styles.tableHeader}>
                    <h3>Bookings Table</h3>
                    <div className={styles.tableActions}>
                      <div className={styles.tableSearch}>
                        <Search size={16} />
                        <input type="text" placeholder="Search recent bookings..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                      </div>
                      <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                      <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                    </div>
                  </div>
                  <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th><input type="checkbox" /></th>
                          <th>No</th>
                          <th>Customer Name</th>
                          <th>Services</th>
                          <th>Booking Date</th>
                          <th>Staff Name</th>
                          <th>Status</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.filter(b => 
                          (b.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (b.service_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (b.staff_name || '').toLowerCase().includes(searchTerm.toLowerCase())
                        ).map((b, idx) => (
                          <tr key={b.id || idx}>
                            <td><input type="checkbox" /></td>
                            <td>{idx + 1}</td>
                            <td style={{ fontWeight: 600 }}>{b.customer_name}</td>
                            <td>{b.service_name}</td>
                            <td style={{ color: '#64748b' }}>{b.booking_date} - {b.booking_time}</td>
                            <td>{b.staff_name || b.staff_id}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span className={`${styles.status} ${styles[(b.status || 'pending').toLowerCase()]}`}>
                                  <span className={styles.dot}></span> {b.status || 'Pending'}
                                </span>
                                {(b.status || 'Pending').toLowerCase() === 'pending' && (
                                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                                    <button onClick={() => handleUpdateBookingStatus(b.id, 'Confirmed')} className={styles.actionBtnSuccess} title="Confirm"><Check size={14} /></button>
                                    <button onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled')} className={styles.actionBtnDanger} title="Cancel"><X size={14} /></button>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td><Trash2 size={16} color="#ef4444" onClick={() => handleDeleteBooking(b.id)} style={{ cursor: 'pointer' }} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                </section>
              </>
            ) : (
              <section className={styles.dayCalendarCard}>
                <div className={styles.dayCalendarHeader}>
                  <span className={styles.allDayLabel}>All day</span>
                  <span className={styles.currentDateLabel}>Friday, May 23, 2025</span>
                </div>
                <div className={styles.timeline}>
                  {[9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((hour, idx) => {
                    const ampm = idx < 3 ? 'AM' : 'PM';
                    const displayHour = hour;
                    const timeString = `${displayHour}:00 ${ampm}`;
                    
                    // Filter bookings for this hour
                    const hourBookings = bookings.filter(b => {
                      const bTime = b.booking_time || '';
                      return bTime.startsWith(`${displayHour}:`) && bTime.includes(ampm);
                    });

                    return (
                      <div key={idx} className={styles.timeRow}>
                        <div className={styles.timeLabel}>{displayHour} {ampm}</div>
                        <div className={styles.timeSlot}>
                          {hourBookings.map((b, bIdx) => (
                            <div key={b.id || bIdx} className={`${styles.timelineEvent} ${bIdx % 2 === 0 ? styles.eventYellow : styles.eventTeal}`}>
                              <span className={styles.eventTitle}>{b.service_name || 'Haircut'}</span>
                              <span className={styles.eventTime}>{b.customer_name}</span>
                            </div>
                          ))}
                          {displayHour === 2 && ampm === 'PM' && idx === 5 && (
                            <div className={styles.currentTimeIndicator}>
                              <div className={styles.indicatorLine}></div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
        {/* Add New Customer Modal */}
        {isAddCustomerModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsAddCustomerModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Add New Customer</h3>
                <button onClick={() => setIsAddCustomerModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Name <span>*</span></label>
                  <input type="text" placeholder="Full name" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input type="email" placeholder="Email address" value={newCustomer.email} onChange={e => setNewCustomer({...newCustomer, email: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Phone</label>
                  <input type="text" placeholder="Phone number" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Status</label>
                  <select value={newCustomer.status} onChange={e => setNewCustomer({...newCustomer, status: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsAddCustomerModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreateCustomer}>Submit</button>
              </div>
            </div>
          </div>
        )}

        {/* Add New Booking Modal */}
        {isAddBookingModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsAddBookingModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Add New Booking</h3>
                <button onClick={() => setIsAddBookingModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Customer Name <span>*</span></label>
                  <input 
                    type="text" 
                    placeholder="Enter customer name" 
                    value={newBooking.customer_name}
                    onChange={(e) => setNewBooking({...newBooking, customer_name: e.target.value})}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Assign Staff <span>*</span></label>
                  <select 
                    className={styles.selectInput}
                    value={newBooking.staff_id}
                    onChange={(e) => {
                      if (e.target.value === 'ADD_NEW') {
                        setIsAddStaffModalOpen(true);
                        setNewBooking({...newBooking, staff_id: ''});
                      } else {
                        setNewBooking({...newBooking, staff_id: e.target.value});
                      }
                    }}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0', appearance: 'none', background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748b\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E") no-repeat right 0.75rem center/1rem' }}
                  >
                    <option value="">Select a barber</option>
                    {staff.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                    <option value="ADD_NEW" style={{ fontWeight: 'bold', color: '#000' }}>+ Add New Staff</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Services <span>*</span></label>
                  <select 
                    className={styles.selectInput}
                    value={newBooking.service_name}
                    onChange={(e) => setNewBooking({...newBooking, service_name: e.target.value})}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}
                  >
                    <option value="">Select services</option>
                    {services.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Date <span>*</span></label>
                    <input 
                      type="date" 
                      value={newBooking.booking_date}
                      onChange={(e) => setNewBooking({...newBooking, booking_date: e.target.value})}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Time <span>*</span></label>
                    <input 
                      type="time" 
                      value={newBooking.booking_time}
                      onChange={(e) => setNewBooking({...newBooking, booking_time: e.target.value})}
                    />
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>Notes (optional)</label>
                  <div className={styles.textareaWrapper}>
                    <textarea 
                      placeholder="Add any special instructions..." 
                      rows={4}
                      value={newBooking.notes}
                      onChange={(e) => setNewBooking({...newBooking, notes: e.target.value})}
                    ></textarea>
                  </div>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsAddBookingModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreateBooking}>Create Booking</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Products' && (
          <>
            <div className={styles.usersHeaderActions}>
              <button className={styles.exportBtn}><Download size={18} /> Export CSV</button>
              <button className={styles.addUserBtn} onClick={() => setIsAddProductModalOpen(true)}><Plus size={18} /> Add New Product</button>
            </div>

            <section className={styles.statsGrid} style={{ marginBottom: '2rem' }}>
              {productStats.map((stat, idx) => (
                <div key={idx} className={styles.statCard}>
                  <div className={styles.statHeader}>
                    <div className={styles.statIcon}>
                      {stat.icon}
                    </div>
                  </div>
                  <div className={styles.statInfo}>
                    <p className={styles.statTitle}>{stat.title}</p>
                    <div className={styles.statMain}>
                      <h3 className={styles.statValue}>{stat.value}</h3>
                      <span className={`${styles.trend} ${styles[stat.type]}`}>
                        {stat.type === 'up' ? '↑' : '↓'} {stat.trend}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <section className={styles.bookingsTableCard}>
              <div className={styles.tableHeader}>
                <h3>Products Table</h3>
                <div className={styles.tableActions}>
                  <div className={styles.tableSearch}>
                    <Search size={16} />
                    <input type="text" placeholder="Search" />
                  </div>
                  <button className={styles.filterBtn}><Filter size={16} /> Filter</button>
                  <button className={styles.sortBtn}><ArrowUpDown size={16} /> Sort by</button>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th><input type="checkbox" /></th>
                      <th>No</th>
                      <th>Name</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Sold</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, idx) => (
                      <tr key={p.id || idx}>
                        <td><input type="checkbox" /></td>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td style={{ fontWeight: 700 }}>{p.price}</td>
                        <td>{p.stock}</td>
                        <td>{p.sold}</td>
                        <td style={{ color: '#64748b' }}>{p.category}</td>
                        <td>
                          <span className={`${styles.status} ${styles[(p.status || 'available').toLowerCase()]}`}>
                            <span className={styles.dot}></span> {p.status || 'Available'}
                          </span>
                        </td>
                        <td><MoreHorizontal size={16} onClick={() => { setProductToDelete(p.id); setIsDeleteConfirmModalOpen(true); }} style={{ cursor: 'pointer' }} /></td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr>
                        <td colSpan={10} style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No products found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </section>
          </>
        )}
        {/* Add New Product Modal */}
        {isAddProductModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsAddProductModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Add New Product</h3>
                <button onClick={() => setIsAddProductModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Name <span>*</span></label>
                  <input type="text" placeholder="Product name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                </div>
                <div className={styles.formGroup}>
                  <label>Description <span>*</span></label>
                  <textarea placeholder="Description" rows={4} value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})}></textarea>
                </div>
                <div className={styles.formGroup}>
                  <label>Price <span>*</span></label>
                  <input type="text" placeholder="$0.00" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Stock <span>*</span></label>
                    <input type="number" placeholder="0" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Category <span>*</span></label>
                    <input type="text" placeholder="Category" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} />
                  </div>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsAddProductModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreateProduct}>Submit</button>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Delete Modal */}
        {isDeleteConfirmModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsDeleteConfirmModalOpen(false)}>
            <div className={styles.confirmModal} onClick={e => e.stopPropagation()}>
              <div className={styles.logoutIconWrapper}>
                <Trash2 size={32} color="#ef4444" />
              </div>
              <h3>Confirm Delete</h3>
              <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '2rem' }}>Are you sure you want to delete this {productToDelete ? 'Product' : 'Customer'}?</p>
              <div className={styles.confirmActions}>
                <button className={styles.cancelBtn} onClick={() => { setIsDeleteConfirmModalOpen(false); setProductToDelete(null); setCustomerToDelete(null); }}>Cancel</button>
                <button className={styles.logoutConfirmBtn} onClick={productToDelete ? handleDeleteProduct : handleDeleteCustomer}>Delete</button>
              </div>
            </div>
          </div>
        )}



        {/* Add New Payment Modal */}
        {isAddPaymentModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsAddPaymentModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Add New Payment</h3>
                <button onClick={() => setIsAddPaymentModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody}>
                <div className={styles.formGroup}>
                  <label>Customer Name <span>*</span></label>
                  <input 
                    type="text" 
                    placeholder="Enter customer name" 
                    value={newPayment.customer_name}
                    onChange={e => setNewPayment({...newPayment, customer_name: e.target.value})}
                  />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Amount <span>*</span></label>
                    <input 
                      type="text" 
                      placeholder="$0.00" 
                      value={newPayment.amount}
                      onChange={e => setNewPayment({...newPayment, amount: e.target.value})}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Payment Method <span>*</span></label>
                    <select 
                      style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}
                      value={newPayment.method}
                      onChange={e => setNewPayment({...newPayment, method: e.target.value})}
                    >
                      <option value="Cash">Cash</option>
                      <option value="Card">Card</option>
                      <option value="Transfer">Transfer</option>
                    </select>
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label>Status <span>*</span></label>
                  <select 
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}
                    value={newPayment.status}
                    onChange={e => setNewPayment({...newPayment, status: e.target.value})}
                  >
                    <option value="Success">Success</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsAddPaymentModalOpen(false)}>Cancel</button>
                <button className={styles.submitBtn} onClick={handleCreatePayment}>Submit Payment</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Settings' && (
          <div className={styles.settingsContainer}>
            <div className={styles.settingsHeader}>
              <div className={styles.breadcrumb}>
                <span className={styles.crumbGroup}>User</span>
                <span className={styles.separator}>/</span>
                <span className={styles.activePage}>Settings</span>
              </div>
              <button className={styles.saveBtn}>Save Change</button>
            </div>

            <div className={styles.settingsLayout}>
              <aside className={styles.settingsSidebar}>
                <nav>
                  <ul>
                    <li className={settingsTab === 'General' ? styles.activeSetting : ''} onClick={() => setSettingsTab('General')}>General</li>
                    <li className={settingsTab === 'Plan & Pricing' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Plan & Pricing')}>Plan & Pricing</li>
                    <li className={settingsTab === 'My Account' ? styles.activeSetting : ''} onClick={() => setSettingsTab('My Account')}>My Account</li>
                    <li className={settingsTab === 'Payment & Billing' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Payment & Billing')}>Payment & Billing</li>
                    <li className={settingsTab === 'Tax & Duties' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Tax & Duties')}>Tax & Duties</li>
                    <li className={settingsTab === 'Link Account' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Link Account')}>Link Account</li>
                    <li className={settingsTab === 'Time & Language' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Time & Language')}>Time & Language</li>
                    <li className={settingsTab === 'Password' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Password')}>Password</li>
                    <li className={settingsTab === 'Notifications' ? styles.activeSetting : ''} onClick={() => setSettingsTab('Notifications')}>Notifications</li>
                  </ul>
                </nav>
              </aside>

              <main className={styles.settingsContent}>
                {settingsTab === 'General' && (
                  <>
                    <section className={styles.settingsSection}>
                      <div className={styles.sectionHeader}>
                        <h4>Account Details</h4>
                        <p>Your users will use this information to contact you.</p>
                      </div>
                      <div className={styles.sectionBody}>
                        <div className={styles.formGroup}>
                          <label>Company Name <span>*</span></label>
                          <input type="text" defaultValue="Maqas" />
                        </div>
                        <div className={styles.formRow}>
                          <div className={styles.formGroup}>
                            <label>Industry <span>*</span></label>
                            <div className={styles.selectField}>
                              <span>Haircuts</span>
                              <ChevronDown size={18} />
                            </div>
                          </div>
                        </div>
                        <div className={styles.formRow}>
                          <div className={styles.formGroup}>
                            <label>Currency <span>*</span></label>
                            <div className={styles.selectField}>
                              <span>US Dollar</span>
                              <ChevronDown size={18} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className={styles.settingsSection}>
                      <div className={styles.sectionHeader}>
                        <h4>Address</h4>
                        <p>This address will appear on your invoice.</p>
                      </div>
                      <div className={styles.sectionBody}>
                        <div className={styles.formGroup}>
                          <label>Address Name <span>*</span></label>
                          <input type="text" defaultValue="In House" />
                        </div>
                        <div className={styles.formGroup}>
                          <label>Country or Region <span>*</span></label>
                          <div className={styles.selectField}>
                            <span>United States</span>
                            <ChevronDown size={18} />
                          </div>
                        </div>
                        <div className={styles.formGroup}>
                          <label>City <span>*</span></label>
                          <input type="text" defaultValue="Los Angeles" />
                        </div>
                        <div className={styles.formRow}>
                          <div className={styles.formGroup} style={{ flex: 3 }}>
                            <label>Address <span>*</span></label>
                            <input type="text" defaultValue="123 Sunset Boulevard, Los Angeles, CA" />
                          </div>
                          <div className={styles.formGroup} style={{ flex: 1 }}>
                            <label>Postal Code <span>*</span></label>
                            <input type="text" defaultValue="90028" />
                          </div>
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {settingsTab === 'My Account' && (
                  <section className={styles.settingsSection}>
                    <div className={styles.sectionHeader}>
                      <h4>Account Setting</h4>
                      <p>View and update your account details, profile, and more.</p>
                    </div>
                    <div className={styles.sectionBody}>
                      <div className={styles.formGroup}>
                        <label>Full Name <span>*</span></label>
                        <input type="text" defaultValue="John Doe" />
                      </div>
                      <div className={styles.formGroup}>
                        <label>Email Address <span>*</span></label>
                        <input type="email" defaultValue="johndoe@gmail.com" />
                      </div>
                      <div className={styles.formGroup}>
                        <label>Phone Number (optional)</label>
                        <input type="text" defaultValue="+1 (212) 555 4567" />
                      </div>
                    </div>
                  </section>
                )}

                {settingsTab === 'Link Account' && (
                  <section className={styles.settingsSection}>
                    <div className={styles.sectionHeader}>
                      <h4>Link Account</h4>
                      <p>Your customers will use this information to contact you.</p>
                    </div>
                    <div className={styles.sectionBody}>
                      <div className={styles.formGroup}>
                        <label>Instagram</label>
                        <input type="text" defaultValue="https://www.instagram.com/captain" />
                      </div>
                      <div className={styles.formGroup}>
                        <label>Facebook</label>
                        <input type="text" defaultValue="https://www.facebook.com/captain" />
                      </div>
                      <div className={styles.formGroup}>
                        <label>Twitter</label>
                        <input type="text" defaultValue="https://www.twitter.com/captain" />
                      </div>
                      <div className={styles.formGroup}>
                        <label>YouTube</label>
                        <input type="text" defaultValue="https://www.youtube.com/captain" />
                      </div>
                    </div>
                  </section>
                )}
              </main>
            </div>
          </div>
        )}


        {/* Logout Confirmation Modal */}
        {isLogoutModalOpen && (
          <div className={styles.modalOverlay} onClick={() => setIsLogoutModalOpen(false)}>
            <div className={styles.confirmModal} onClick={e => e.stopPropagation()}>
              <div className={styles.logoutIconWrapper}>
                <LogOut size={32} color="#ef4444" />
              </div>
              <h3>Logout</h3>
              <p>Are you sure want to Logout, {(userProfile?.full_name || 'Captain').split(' ')[0]}?</p>
              <div className={styles.confirmActions}>
                <button className={styles.cancelBtn} onClick={() => setIsLogoutModalOpen(false)}>Cancel</button>
                <button className={styles.logoutConfirmBtn} onClick={async () => {
                  await supabase.auth.signOut();
                  setIsLogoutModalOpen(false);
                }}>Yes, Logout</button>
              </div>
            </div>
          </div>
        )}
        {/* Staff Details Modal */}
        {isStaffDetailsModalOpen && selectedStaff && (
          <div className={styles.modalOverlay} onClick={() => setIsStaffDetailsModalOpen(false)}>
            <div className={styles.editModal} onClick={e => e.stopPropagation()}>
              <div className={styles.editModalHeader}>
                <h3>Staff Profile</h3>
                <button onClick={() => setIsStaffDetailsModalOpen(false)} className={styles.closeModal}>
                  <X size={20} />
                </button>
              </div>
              <div className={styles.editModalBody} style={{ textAlign: 'center' }}>
                <div className={styles.staffAvatar} style={{ width: '100px', height: '100px', margin: '0 auto 1.5rem' }}>
                  <img src={`https://ui-avatars.com/api/?name=${(selectedStaff.name || '').split(' ').join('+')}&background=random&size=200`} alt="" />
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>{selectedStaff.name}</h2>
                <p style={{ color: '#fbb300', fontWeight: 600, marginBottom: '1.5rem' }}>{selectedStaff.role || 'Staff'}</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', textAlign: 'left', marginTop: '2rem' }}>
                  <div className={styles.formGroup}>
                    <label>Email</label>
                    <p style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.8125rem' }}>{selectedStaff.email}</p>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Phone</label>
                    <p style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.8125rem' }}>{selectedStaff.phone}</p>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Address</label>
                    <p style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.8125rem' }}>{selectedStaff.address}</p>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Status</label>
                    <p style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.8125rem' }}>{selectedStaff.status}</p>
                  </div>
                </div>
              </div>
              <div className={styles.editModalFooter}>
                <button className={styles.cancelBtn} onClick={() => setIsStaffDetailsModalOpen(false)}>Close</button>
                <button className={styles.addUserBtn} onClick={() => setIsStaffDetailsModalOpen(false)}>Edit Profile</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HomeScreen;
