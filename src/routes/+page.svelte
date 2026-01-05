<script lang="ts">
	import { trips, stats, appColors, appNames, type GigApp, type Trip } from '$lib/stores';
	import { formatCurrency, formatTime, formatDate, calculateDuration, getTodayDate, getCurrentTime } from '$lib/utils';
	import { fly, fade, scale } from 'svelte/transition';
	import { flip } from 'svelte/animate';

	let showForm = false;
	let activeTab: 'trips' | 'stats' = 'trips';
	let filterApp: GigApp | 'all' = 'all';

	// Form data
	let formData = {
		date: getTodayDate(),
		startTime: '',
		endTime: '',
		payment: '',
		mileage: '',
		app: 'doordash' as GigApp
	};

	function resetForm() {
		formData = {
			date: getTodayDate(),
			startTime: '',
			endTime: '',
			payment: '',
			mileage: '',
			app: 'doordash'
		};
	}

	function handleSubmit() {
		if (!formData.startTime || !formData.endTime || !formData.payment || !formData.mileage) {
			return;
		}

		trips.addTrip({
			date: formData.date,
			startTime: formData.startTime,
			endTime: formData.endTime,
			payment: parseFloat(formData.payment),
			mileage: parseFloat(formData.mileage),
			app: formData.app
		});

		resetForm();
		showForm = false;
	}

	function setCurrentStartTime() {
		formData.startTime = getCurrentTime();
	}

	function setCurrentEndTime() {
		formData.endTime = getCurrentTime();
	}

	$: filteredTrips = filterApp === 'all' 
		? [...$trips].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
		: [...$trips].filter(t => t.app === filterApp).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

	const gigApps: GigApp[] = ['doordash', 'uber', 'walmart_spark', 'roadie'];
</script>

<svelte:head>
	<title>MileTrack — Gig Driver Mileage Manager</title>
</svelte:head>

<main class="container">
	<header class="header">
		<div class="brand">
			<div class="logo">
				<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
					<circle cx="16" cy="16" r="14" stroke="currentColor" stroke-width="2"/>
					<path d="M16 6v10l7 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
				</svg>
			</div>
			<h1 class="title">Mile<span class="accent">Track</span></h1>
		</div>
		<p class="tagline">Your gig driving companion</p>
	</header>

	<!-- Quick Stats Cards -->
	<section class="quick-stats">
		<div class="stat-card earnings">
			<span class="stat-label">Total Earnings</span>
			<span class="stat-value">{formatCurrency($stats.totalEarnings)}</span>
		</div>
		<div class="stat-card mileage">
			<span class="stat-label">Total Miles</span>
			<span class="stat-value">{$stats.totalMileage.toFixed(1)}</span>
		</div>
		<div class="stat-card rate">
			<span class="stat-label">Avg $/Mile</span>
			<span class="stat-value">{formatCurrency($stats.avgPerMile)}</span>
		</div>
		<div class="stat-card trips-count">
			<span class="stat-label">Total Trips</span>
			<span class="stat-value">{$stats.totalTrips}</span>
		</div>
	</section>

	<!-- Add Trip Button -->
	<button class="add-trip-btn" on:click={() => showForm = !showForm}>
		<span class="btn-icon" class:rotated={showForm}>+</span>
		<span>{showForm ? 'Cancel' : 'Log New Trip'}</span>
	</button>

	<!-- Trip Form -->
	{#if showForm}
		<form class="trip-form" on:submit|preventDefault={handleSubmit} transition:fly={{ y: -20, duration: 300 }}>
			<h2 class="form-title">New Trip</h2>

			<div class="form-row">
				<div class="form-group">
					<label for="date">Date</label>
					<input type="date" id="date" bind:value={formData.date} required />
				</div>
				<div class="form-group">
					<label for="app">App Used</label>
					<select id="app" bind:value={formData.app}>
						{#each gigApps as app}
							<option value={app}>{appNames[app]}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="form-row">
				<div class="form-group">
					<label for="startTime">Start Time</label>
					<div class="time-input-wrap">
						<input type="time" id="startTime" bind:value={formData.startTime} required />
						<button type="button" class="now-btn" on:click={setCurrentStartTime}>Now</button>
					</div>
				</div>
				<div class="form-group">
					<label for="endTime">End Time</label>
					<div class="time-input-wrap">
						<input type="time" id="endTime" bind:value={formData.endTime} required />
						<button type="button" class="now-btn" on:click={setCurrentEndTime}>Now</button>
					</div>
				</div>
			</div>

			<div class="form-row">
				<div class="form-group">
					<label for="payment">Payment ($)</label>
					<input 
						type="number" 
						id="payment" 
						bind:value={formData.payment} 
						placeholder="0.00"
						step="0.01"
						min="0"
						required 
					/>
				</div>
				<div class="form-group">
					<label for="mileage">Miles Driven</label>
					<input 
						type="number" 
						id="mileage" 
						bind:value={formData.mileage}
						placeholder="0.0"
						step="0.1"
						min="0"
						required 
					/>
				</div>
			</div>

			<button type="submit" class="submit-btn">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M5 12h14M12 5l7 7-7 7"/>
				</svg>
				Save Trip
			</button>
		</form>
	{/if}

	<!-- Tabs -->
	<nav class="tabs">
		<button 
			class="tab" 
			class:active={activeTab === 'trips'}
			on:click={() => activeTab = 'trips'}
		>
			Trip History
		</button>
		<button 
			class="tab" 
			class:active={activeTab === 'stats'}
			on:click={() => activeTab = 'stats'}
		>
			Analytics
		</button>
	</nav>

	<!-- Tab Content -->
	{#if activeTab === 'trips'}
		<section class="trips-section" transition:fade={{ duration: 200 }}>
			<!-- Filter Pills -->
			<div class="filter-pills">
				<button 
					class="pill" 
					class:active={filterApp === 'all'}
					on:click={() => filterApp = 'all'}
				>
					All
				</button>
				{#each gigApps as app}
					<button 
						class="pill" 
						class:active={filterApp === app}
						style="--app-color: {appColors[app]}"
						on:click={() => filterApp = app}
					>
						{appNames[app]}
					</button>
				{/each}
			</div>

			<!-- Trip List -->
			{#if filteredTrips.length === 0}
				<div class="empty-state">
					<div class="empty-icon">🚗</div>
					<p>No trips logged yet</p>
					<span>Start tracking your gig driving income!</span>
				</div>
			{:else}
				<ul class="trip-list">
					{#each filteredTrips as trip (trip.id)}
						<li 
							class="trip-card" 
							animate:flip={{ duration: 300 }}
							transition:scale={{ duration: 200 }}
							style="--app-color: {appColors[trip.app]}"
						>
							<div class="trip-header">
								<span class="app-badge">{appNames[trip.app]}</span>
								<span class="trip-date">{formatDate(trip.date)}</span>
							</div>
							<div class="trip-body">
								<div class="trip-main">
									<span class="trip-payment">{formatCurrency(trip.payment)}</span>
									<span class="trip-time">
										{formatTime(trip.startTime)} — {formatTime(trip.endTime)}
										<span class="duration">({calculateDuration(trip.startTime, trip.endTime)})</span>
									</span>
								</div>
								<div class="trip-stats">
									<div class="trip-stat">
										<span class="stat-num">{trip.mileage}</span>
										<span class="stat-unit">mi</span>
									</div>
									<div class="trip-stat rate">
										<span class="stat-num">{formatCurrency(trip.payment / trip.mileage)}</span>
										<span class="stat-unit">/mi</span>
									</div>
								</div>
							</div>
							<button class="delete-btn" on:click={() => trips.deleteTrip(trip.id)} aria-label="Delete trip">
								<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"/>
								</svg>
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{:else}
		<section class="stats-section" transition:fade={{ duration: 200 }}>
			<h2 class="section-title">Performance by App</h2>
			
			{#if Object.keys($stats.byApp).length === 0}
				<div class="empty-state">
					<div class="empty-icon">📊</div>
					<p>No data yet</p>
					<span>Log some trips to see your analytics!</span>
				</div>
			{:else}
				<div class="app-stats-grid">
					{#each Object.entries($stats.byApp) as [app, data]}
						<div class="app-stat-card" style="--app-color: {appColors[app as GigApp]}">
							<div class="app-stat-header">
								<span class="app-name">{appNames[app as GigApp]}</span>
								<span class="app-trips">{data.trips} trips</span>
							</div>
							<div class="app-stat-body">
								<div class="app-metric">
									<span class="metric-value">{formatCurrency(data.earnings)}</span>
									<span class="metric-label">earned</span>
								</div>
								<div class="app-metric">
									<span class="metric-value">{data.mileage.toFixed(1)}</span>
									<span class="metric-label">miles</span>
								</div>
								<div class="app-metric highlight">
									<span class="metric-value">{formatCurrency(data.mileage > 0 ? data.earnings / data.mileage : 0)}</span>
									<span class="metric-label">per mile</span>
								</div>
							</div>
							<div class="app-bar">
								<div 
									class="app-bar-fill" 
									style="width: {(data.earnings / $stats.totalEarnings) * 100}%"
								></div>
							</div>
						</div>
					{/each}
				</div>

				<!-- IRS Mileage Deduction -->
				<div class="deduction-card">
					<h3>Estimated Tax Deduction</h3>
					<p class="deduction-note">Based on 2024 IRS standard mileage rate of $0.67/mile</p>
					<div class="deduction-amount">
						{formatCurrency($stats.totalMileage * 0.67)}
					</div>
					<span class="deduction-breakdown">
						{$stats.totalMileage.toFixed(1)} miles × $0.67 = {formatCurrency($stats.totalMileage * 0.67)}
					</span>
				</div>
			{/if}
		</section>
	{/if}
</main>

<style>
	.container {
		max-width: 600px;
		margin: 0 auto;
		padding: 24px 16px 100px;
	}

	/* Header */
	.header {
		text-align: center;
		margin-bottom: 32px;
		padding-top: 16px;
	}

	.brand {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		margin-bottom: 8px;
	}

	.logo {
		color: var(--accent-green);
		animation: pulse 3s ease-in-out infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.6; }
	}

	.title {
		font-family: var(--font-display);
		font-size: 2.5rem;
		font-weight: 900;
		letter-spacing: -0.02em;
		color: var(--text-primary);
	}

	.accent {
		color: var(--accent-green);
	}

	.tagline {
		color: var(--text-muted);
		font-size: 0.9rem;
	}

	/* Quick Stats */
	.quick-stats {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 12px;
		margin-bottom: 24px;
	}

	.stat-card {
		background: var(--bg-secondary);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-lg);
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.stat-card.earnings {
		background: linear-gradient(135deg, var(--bg-secondary) 0%, rgba(34, 197, 94, 0.1) 100%);
		border-color: rgba(34, 197, 94, 0.3);
	}

	.stat-label {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--text-muted);
	}

	.stat-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text-primary);
	}

	.stat-card.earnings .stat-value {
		color: var(--accent-green);
	}

	/* Add Trip Button */
	.add-trip-btn {
		width: 100%;
		padding: 16px 24px;
		background: var(--accent-green);
		color: var(--bg-primary);
		border-radius: var(--radius-lg);
		font-size: 1rem;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		margin-bottom: 24px;
		transition: all 0.2s ease;
		box-shadow: 0 4px 20px rgba(34, 197, 94, 0.3);
	}

	.add-trip-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 30px rgba(34, 197, 94, 0.4);
	}

	.btn-icon {
		font-size: 1.5rem;
		font-weight: 300;
		transition: transform 0.3s ease;
	}

	.btn-icon.rotated {
		transform: rotate(45deg);
	}

	/* Form */
	.trip-form {
		background: var(--bg-secondary);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-xl);
		padding: 24px;
		margin-bottom: 24px;
	}

	.form-title {
		font-family: var(--font-display);
		font-size: 1.5rem;
		margin-bottom: 20px;
		color: var(--text-primary);
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
		margin-bottom: 16px;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.form-group label {
		font-size: 0.8rem;
		color: var(--text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.form-group input,
	.form-group select {
		padding: 12px 14px;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-md);
		color: var(--text-primary);
		font-size: 1rem;
		transition: all 0.2s ease;
	}

	.form-group input:focus,
	.form-group select:focus {
		border-color: var(--accent-green);
		background: var(--bg-elevated);
	}

	.time-input-wrap {
		display: flex;
		gap: 8px;
	}

	.time-input-wrap input {
		flex: 1;
	}

	.now-btn {
		padding: 8px 12px;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-md);
		color: var(--accent-green);
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		transition: all 0.2s ease;
	}

	.now-btn:hover {
		background: var(--accent-green-dim);
		border-color: var(--accent-green);
	}

	.submit-btn {
		width: 100%;
		padding: 14px 24px;
		background: var(--accent-green);
		color: var(--bg-primary);
		border-radius: var(--radius-md);
		font-size: 1rem;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		margin-top: 8px;
		transition: all 0.2s ease;
	}

	.submit-btn:hover {
		opacity: 0.9;
	}

	/* Tabs */
	.tabs {
		display: flex;
		gap: 4px;
		background: var(--bg-secondary);
		padding: 4px;
		border-radius: var(--radius-lg);
		margin-bottom: 20px;
	}

	.tab {
		flex: 1;
		padding: 12px 16px;
		background: transparent;
		color: var(--text-secondary);
		border-radius: var(--radius-md);
		font-size: 0.9rem;
		font-weight: 500;
		transition: all 0.2s ease;
	}

	.tab:hover {
		color: var(--text-primary);
	}

	.tab.active {
		background: var(--bg-elevated);
		color: var(--text-primary);
	}

	/* Filter Pills */
	.filter-pills {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
		margin-bottom: 16px;
	}

	.pill {
		padding: 8px 14px;
		background: var(--bg-secondary);
		border: 1px solid var(--border-color);
		border-radius: 50px;
		color: var(--text-secondary);
		font-size: 0.8rem;
		font-weight: 500;
		transition: all 0.2s ease;
	}

	.pill:hover {
		border-color: var(--app-color, var(--text-muted));
		color: var(--app-color, var(--text-primary));
	}

	.pill.active {
		background: var(--app-color, var(--accent-green));
		border-color: var(--app-color, var(--accent-green));
		color: white;
	}

	/* Empty State */
	.empty-state {
		text-align: center;
		padding: 48px 24px;
		color: var(--text-muted);
	}

	.empty-icon {
		font-size: 3rem;
		margin-bottom: 16px;
	}

	.empty-state p {
		font-size: 1.1rem;
		color: var(--text-secondary);
		margin-bottom: 4px;
	}

	/* Trip List */
	.trip-list {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.trip-card {
		background: var(--bg-secondary);
		border: 1px solid var(--border-color);
		border-left: 3px solid var(--app-color);
		border-radius: var(--radius-lg);
		padding: 16px;
		position: relative;
		transition: all 0.2s ease;
	}

	.trip-card:hover {
		background: var(--bg-tertiary);
	}

	.trip-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 12px;
	}

	.app-badge {
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--app-color);
		background: color-mix(in srgb, var(--app-color) 15%, transparent);
		padding: 4px 10px;
		border-radius: 50px;
	}

	.trip-date {
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.trip-body {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
	}

	.trip-main {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.trip-payment {
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text-primary);
	}

	.trip-time {
		font-size: 0.85rem;
		color: var(--text-secondary);
	}

	.duration {
		color: var(--text-muted);
	}

	.trip-stats {
		display: flex;
		gap: 16px;
		text-align: right;
	}

	.trip-stat {
		display: flex;
		flex-direction: column;
	}

	.stat-num {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--text-primary);
	}

	.stat-unit {
		font-size: 0.7rem;
		color: var(--text-muted);
		text-transform: uppercase;
	}

	.trip-stat.rate .stat-num {
		color: var(--accent-green);
	}

	.delete-btn {
		position: absolute;
		top: 12px;
		right: 12px;
		padding: 6px;
		background: transparent;
		color: var(--text-muted);
		border-radius: var(--radius-sm);
		opacity: 0;
		transition: all 0.2s ease;
	}

	.trip-card:hover .delete-btn {
		opacity: 1;
	}

	.delete-btn:hover {
		background: rgba(239, 68, 68, 0.1);
		color: #ef4444;
	}

	/* Stats Section */
	.section-title {
		font-family: var(--font-display);
		font-size: 1.3rem;
		margin-bottom: 16px;
		color: var(--text-primary);
	}

	.app-stats-grid {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-bottom: 24px;
	}

	.app-stat-card {
		background: var(--bg-secondary);
		border: 1px solid var(--border-color);
		border-radius: var(--radius-lg);
		padding: 16px;
		overflow: hidden;
	}

	.app-stat-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 12px;
	}

	.app-name {
		font-weight: 600;
		color: var(--app-color);
	}

	.app-trips {
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.app-stat-body {
		display: flex;
		gap: 24px;
		margin-bottom: 12px;
	}

	.app-metric {
		display: flex;
		flex-direction: column;
	}

	.metric-value {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--text-primary);
	}

	.metric-label {
		font-size: 0.7rem;
		color: var(--text-muted);
		text-transform: uppercase;
	}

	.app-metric.highlight .metric-value {
		color: var(--accent-green);
	}

	.app-bar {
		height: 4px;
		background: var(--bg-tertiary);
		border-radius: 2px;
		overflow: hidden;
	}

	.app-bar-fill {
		height: 100%;
		background: var(--app-color);
		border-radius: 2px;
		transition: width 0.5s ease;
	}

	/* Deduction Card */
	.deduction-card {
		background: linear-gradient(135deg, var(--bg-secondary) 0%, rgba(34, 197, 94, 0.1) 100%);
		border: 1px solid rgba(34, 197, 94, 0.3);
		border-radius: var(--radius-xl);
		padding: 24px;
		text-align: center;
	}

	.deduction-card h3 {
		font-family: var(--font-display);
		font-size: 1.1rem;
		color: var(--text-primary);
		margin-bottom: 4px;
	}

	.deduction-note {
		font-size: 0.8rem;
		color: var(--text-muted);
		margin-bottom: 16px;
	}

	.deduction-amount {
		font-size: 2.5rem;
		font-weight: 700;
		color: var(--accent-green);
		margin-bottom: 8px;
	}

	.deduction-breakdown {
		font-size: 0.85rem;
		color: var(--text-secondary);
	}

	/* Mobile responsiveness */
	@media (max-width: 480px) {
		.title {
			font-size: 2rem;
		}

		.form-row {
			grid-template-columns: 1fr;
		}

		.trip-body {
			flex-direction: column;
			align-items: flex-start;
			gap: 12px;
		}

		.trip-stats {
			width: 100%;
			justify-content: flex-start;
		}

		.app-stat-body {
			flex-wrap: wrap;
			gap: 16px;
		}
	}
</style>
