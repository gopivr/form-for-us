export const roles = ['customer', 'farm_owner', 'hub_owner']
export const roleNames = {
  customer: 'Customer',
  farm_owner: 'Farm Owner',
  hub_owner: 'Produce Hub Owner',
  vendor: 'Farm Owner',
  rider: 'Delivery Partner',
  delivery_person: 'Delivery Partner',
  admin: 'Admin',
}
export const businessTypes = ['Individual Farmer', 'Farm Business', 'Produce Hub / Store', 'Agricultural Supplier']
export const vehicleTypes = ['Motorcycle', 'Bicycle', 'Tricycle', 'Mini Truck', 'Van', 'Other']
export const states = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]
export function indiaPhone(value) {
  const number = value.trim().replace(/[\s()-]/g, '').replace(/^(?:\+?91|0)/, '')
  return /^[6-9]\d{9}$/.test(number) ? `+91${number}` : null
}
export const areas = [
  'Bengaluru, Karnataka',
  'Coorg, Karnataka',
  'Wayanad, Kerala',
  'Munnar, Kerala',
  'Kochi, Kerala',
  'Pune, Maharashtra',
  'Nashik, Maharashtra',
  'Ooty, Tamil Nadu',
  'Coimbatore, Tamil Nadu',
  'Hyderabad, Telangana',
  'Anantapur, Andhra Pradesh',
  'Dehradun, Uttarakhand',
  'Jaipur, Rajasthan',
]
export const categories = ['Vegetables', 'Fruits', 'Eggs & Dairy', 'Meat & Fish', 'Grains & Staples', 'Herbs & Spices']
export const fulfillment = ['Order Placed', 'Confirmed', 'Packing', 'Ready for Pickup', 'Out for Delivery', 'Delivered']
export const money = (value) => `₹${new Intl.NumberFormat('en-IN').format(Number(value) || 0)}`
export const isOwnerRole = (role) => role === 'farm_owner' || role === 'hub_owner' || role === 'vendor'
