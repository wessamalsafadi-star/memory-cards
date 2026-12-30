// Sample data shown at /?demo so the recap can be previewed without signing in.
export const sampleRecap = {
  name: 'Alex Morgan',
  data: {
    first_name: 'Alex',
    enquiries: { total: 412, buyers: 168, tenants: 141, sellers: 61, landlords: 42 },
    viewings: { total: 148, busiest_day: 'Tuesday' },
    listings: { total: 37, sale: 14, rent: 23 },
    deals: { total: 32, sales: 9, lettings: 23, months: [2, 3, 1, 2, 3, 4, 2, 3, 6, 2, 3, 1] },
    top_communities: [
      { name: 'Dubai Marina', deals: 11 },
      { name: 'Downtown Dubai', deals: 7 },
      { name: 'Jumeirah Lake Towers', deals: 5 },
    ],
    standout_month: { index: 8, name: 'September', deals: 6 },
    first_deal: { date: '2019-03-12T08:00:00.000000Z', all_time_deals: 214 },
    next: { open_enquiries: 18, upcoming_viewings: 6, reserved_deals: 3 },
  },
};
