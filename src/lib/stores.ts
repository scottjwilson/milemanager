import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';

export type GigApp = 'doordash' | 'uber' | 'walmart_spark' | 'roadie';

export interface Trip {
	id: string;
	startTime: string;
	endTime: string;
	payment: number;
	mileage: number;
	app: GigApp;
	date: string;
}

const STORAGE_KEY = 'mileage_manager_trips';

function createTripStore() {
	const initial: Trip[] = browser 
		? JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') 
		: [];
	
	const { subscribe, set, update } = writable<Trip[]>(initial);

	return {
		subscribe,
		addTrip: (trip: Omit<Trip, 'id'>) => {
			update(trips => {
				const newTrips = [...trips, { ...trip, id: crypto.randomUUID() }];
				if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(newTrips));
				return newTrips;
			});
		},
		deleteTrip: (id: string) => {
			update(trips => {
				const newTrips = trips.filter(t => t.id !== id);
				if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(newTrips));
				return newTrips;
			});
		},
		updateTrip: (id: string, data: Partial<Trip>) => {
			update(trips => {
				const newTrips = trips.map(t => t.id === id ? { ...t, ...data } : t);
				if (browser) localStorage.setItem(STORAGE_KEY, JSON.stringify(newTrips));
				return newTrips;
			});
		},
		clearAll: () => {
			set([]);
			if (browser) localStorage.removeItem(STORAGE_KEY);
		}
	};
}

export const trips = createTripStore();

export const stats = derived(trips, ($trips) => {
	const totalMileage = $trips.reduce((sum, t) => sum + t.mileage, 0);
	const totalEarnings = $trips.reduce((sum, t) => sum + t.payment, 0);
	const totalTrips = $trips.length;
	const avgPerMile = totalMileage > 0 ? totalEarnings / totalMileage : 0;
	
	const byApp = $trips.reduce((acc, t) => {
		if (!acc[t.app]) {
			acc[t.app] = { trips: 0, earnings: 0, mileage: 0 };
		}
		acc[t.app].trips++;
		acc[t.app].earnings += t.payment;
		acc[t.app].mileage += t.mileage;
		return acc;
	}, {} as Record<GigApp, { trips: number; earnings: number; mileage: number }>);

	return { totalMileage, totalEarnings, totalTrips, avgPerMile, byApp };
});

export const appColors: Record<GigApp, string> = {
	doordash: '#FF3008',
	uber: '#000000',
	walmart_spark: '#0071CE',
	roadie: '#00B140'
};

export const appNames: Record<GigApp, string> = {
	doordash: 'DoorDash',
	uber: 'Uber',
	walmart_spark: 'Walmart Spark',
	roadie: 'Roadie'
};
