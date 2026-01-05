export function formatCurrency(amount: number): string {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD'
	}).format(amount);
}

export function formatTime(timeString: string): string {
	const [hours, minutes] = timeString.split(':');
	const hour = parseInt(hours);
	const ampm = hour >= 12 ? 'PM' : 'AM';
	const displayHour = hour % 12 || 12;
	return `${displayHour}:${minutes} ${ampm}`;
}

export function formatDate(dateString: string): string {
	return new Date(dateString).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric'
	});
}

export function calculateDuration(startTime: string, endTime: string): string {
	const [startHours, startMinutes] = startTime.split(':').map(Number);
	const [endHours, endMinutes] = endTime.split(':').map(Number);
	
	let totalMinutes = (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);
	if (totalMinutes < 0) totalMinutes += 24 * 60; // Handle overnight trips
	
	const hours = Math.floor(totalMinutes / 60);
	const minutes = totalMinutes % 60;
	
	if (hours === 0) return `${minutes}m`;
	if (minutes === 0) return `${hours}h`;
	return `${hours}h ${minutes}m`;
}

export function getTodayDate(): string {
	return new Date().toISOString().split('T')[0];
}

export function getCurrentTime(): string {
	const now = new Date();
	return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
