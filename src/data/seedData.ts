import { EventItem, MenuItem, MenuItemDoc, Promoter, Reservation, Store, UserProfile } from '../types';

export const INITIAL_USER: UserProfile = {
  id: 'guest_user',
  name: 'Guest',
  fullName: 'Guest',
  idNumber: '',
  age: 0,
  email: '',
  phone: '',
  role: 'Customer',
  assignedStoreId: '',
  assignedStoreName: '',
  walletBalance: 0,
  isRegistered: false,
};

export const INITIAL_PROMOTERS: Promoter[] = [];

export const INITIAL_FOOD: MenuItem[] = [];

export const INITIAL_ALCOHOL: MenuItem[] = [];

export const INITIAL_SOFTDRINKS: MenuItem[] = [];

export const INITIAL_STORES: Store[] = [];

export const INITIAL_EVENTS: EventItem[] = [];

export const INITIAL_RESERVATIONS: Reservation[] = [];

export const INITIAL_MENU_ITEMS: MenuItemDoc[] = [];

export const INITIAL_ITEMS = INITIAL_MENU_ITEMS;
