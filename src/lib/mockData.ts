export const mockUserProfile = {
  full_name: 'Admin User',
  role: 'Owner',
  email: 'admin@maqas.com'
};

export const mockStaff = [
  { id: '1', name: 'Jamaal Abdi', role: 'Master Barber', phone: '252615551234', email: 'jamaal@maqas.com', address: 'Mogadishu', status: 'Available', rating: 4.9 },
  { id: '2', name: 'Sahra Cali', role: 'Hair Stylist', phone: '252615555678', email: 'sahra@maqas.com', address: 'Mogadishu', status: 'Available', rating: 4.8 },
  { id: '3', name: 'Omar Deeq', role: 'Barber', phone: '252615559012', email: 'omar@maqas.com', address: 'Mogadishu', status: 'Busy', rating: 4.7 }
];

export const mockServices = [
  { id: '1', name: 'Classic Haircut', duration_minutes: 30, price: 10 },
  { id: '2', name: 'Beard Trim', duration_minutes: 20, price: 5 },
  { id: '3', name: 'VIP Treatment', duration_minutes: 60, price: 25 }
];

export const mockProducts = [
  { id: '1', name: 'Hair Wax', category: 'Styling', price: 15, stock: 25, status: 'Available' },
  { id: '2', name: 'Beard Oil', category: 'Grooming', price: 12, stock: 10, status: 'Available' },
  { id: '3', name: 'Aftershave', category: 'Grooming', price: 8, stock: 0, status: 'Out of Stock' }
];

export const mockBookings = [
  { id: '1', customer_name: 'Ahmed Bile', service_name: 'Classic Haircut', booking_date: '2024-05-12', booking_time: '10:00 AM', staff_name: 'Jamaal Abdi', status: 'Completed', created_at: new Date().toISOString() },
  { id: '2', customer_name: 'Leyla Farax', service_name: 'Hair Stylist', booking_date: '2024-05-12', booking_time: '11:30 AM', staff_name: 'Sahra Cali', status: 'Confirmed', created_at: new Date().toISOString() },
  { id: '3', customer_name: 'Musa Hassan', service_name: 'Classic Haircut', booking_date: '2024-05-13', booking_time: '02:00 PM', staff_name: 'Omar Deeq', status: 'Pending', created_at: new Date().toISOString() }
];

export const mockCustomers = [
  { id: '1', name: 'Ahmed Bile', email: 'ahmed@example.com', phone: '252612345678', status: 'Active', created_at: new Date().toISOString() },
  { id: '2', name: 'Leyla Farax', email: 'leyla@example.com', phone: '252612345679', status: 'Active', created_at: new Date().toISOString() },
  { id: '3', name: 'Musa Hassan', email: 'musa@example.com', phone: '252612345680', status: 'Inactive', created_at: new Date().toISOString() }
];

export const mockPayments = [
  { id: '1', amount: 10, method: 'EVC Plus', status: 'Success', created_at: new Date().toISOString() },
  { id: '2', amount: 25, method: 'Cash', status: 'Success', created_at: new Date().toISOString() },
  { id: '3', amount: 5, method: 'EVC Plus', status: 'Success', created_at: new Date().toISOString() }
];

export const mockPromotions = [
  { id: '1', name: 'Eid Special', status: 'Active' },
  { id: '2', name: 'New Year 20', status: 'Upcoming' }
];

export const mockReviews = [
  { id: '1', rating: 5, comment: 'Excellent service!', created_at: new Date().toISOString() },
  { id: '2', rating: 4, comment: 'Good haircut.', created_at: new Date().toISOString() }
];
