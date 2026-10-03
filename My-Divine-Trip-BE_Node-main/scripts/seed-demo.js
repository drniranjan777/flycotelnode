/* eslint-disable no-console */
/**
 * Seeds a complete, realistic demo catalog: categories, inclusions, cities
 * (with airport codes used by flight search), airports, hotels with room
 * rates, cabs and Tirupati packages — plus generated cover images.
 *
 * Safe to run repeatedly: records are matched by name and updated in place.
 *
 *   npm run seed:demo
 */
const fs = require('fs');
const path = require('path');
const db = require('../src/db/models');

const PUBLIC_URL = (process.env.PUBLIC_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const IMAGE_DIR = path.join(__dirname, '../uploads/demo');

// ---------------------------------------------------------------- images ---

const PALETTES = [
	['#7C2D12', '#F59E0B'],
	['#1C4E80', '#0091D5'],
	['#14532D', '#22C55E'],
	['#4C1D95', '#A855F7'],
	['#7F1D1D', '#F97316'],
	['#0F172A', '#38BDF8'],
	['#713F12', '#FACC15'],
	['#134E4A', '#2DD4BF'],
];

const escapeXml = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]);

function wrap(text, max) {
	const words = String(text).split(' ');
	const lines = [];
	let line = '';
	words.forEach((w) => {
		if ((line + ' ' + w).trim().length > max && line) {
			lines.push(line);
			line = w;
		} else {
			line = (line + ' ' + w).trim();
		}
	});
	if (line) lines.push(line);
	return lines.slice(0, 3);
}

// Writes a 1200x800 SVG cover and returns its public URL.
function makeImage(slug, title, subtitle, paletteIndex, motif = 'temple') {
	const [dark, light] = PALETTES[paletteIndex % PALETTES.length];
	const lines = wrap(title, 22);
	const motifs = {
		temple:
			'<g fill="#fff" opacity="0.16"><path d="M780 620 L880 360 L980 620 Z"/><path d="M840 380 L880 250 L920 380 Z"/><rect x="760" y="600" width="240" height="40"/><path d="M640 640 L700 480 L760 640 Z"/><path d="M1000 640 L1060 480 L1120 640 Z"/></g>',
		city:
			'<g fill="#fff" opacity="0.15"><rect x="760" y="380" width="70" height="260"/><rect x="850" y="300" width="90" height="340"/><rect x="960" y="420" width="60" height="220"/><rect x="1040" y="340" width="80" height="300"/></g>',
		hotel:
			'<g fill="#fff" opacity="0.16"><rect x="780" y="300" width="300" height="340" rx="8"/></g><g fill="' +
			dark +
			'" opacity="0.35">' +
			[0, 1, 2, 3, 4]
				.map((r) => [0, 1, 2, 3].map((c) => `<rect x="${805 + c * 70}" y="${325 + r * 60}" width="40" height="36" rx="4"/>`).join(''))
				.join('') +
			'</g>',
		car:
			'<g fill="#fff" opacity="0.18"><rect x="720" y="470" width="420" height="110" rx="40"/><path d="M800 470 Q860 380 960 380 Q1040 380 1080 470 Z"/><circle cx="820" cy="590" r="45"/><circle cx="1040" cy="590" r="45"/></g>',
	};
	const text = lines
		.map((l, i) => `<text x="80" y="${330 + i * 78}" font-size="66" font-weight="700">${escapeXml(l)}</text>`)
		.join('');
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
<rect width="1200" height="800" fill="url(#g)"/>
<circle cx="1050" cy="140" r="90" fill="#fff" opacity="0.18"/>
<circle cx="120" cy="720" r="220" fill="#fff" opacity="0.06"/>
${motifs[motif] || ''}
<g font-family="Segoe UI, Roboto, Arial, sans-serif" fill="#fff">
<text x="80" y="200" font-size="30" letter-spacing="6" opacity="0.85">MY DIVINE TRIP</text>
${text}
<text x="80" y="${330 + lines.length * 78 + 20}" font-size="34" opacity="0.9">${escapeXml(subtitle || '')}</text>
</g></svg>`;
	fs.writeFileSync(path.join(IMAGE_DIR, `${slug}.svg`), svg);
	return `${PUBLIC_URL}/uploads/demo/${slug}.svg`;
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// --------------------------------------------------------------- helpers ---

async function upsert(model, where, values) {
	const existing = await model.findOne({ where });
	if (existing) {
		await existing.update(values);
		return existing;
	}
	return model.create({ ...where, ...values });
}

// ------------------------------------------------------------------ data ---

const CATEGORIES = ['Pilgrimage', 'Family', 'Spiritual', 'Weekend Getaway', 'Senior Citizen Friendly'];

const INCLUSIONS = [
	'Breakfast',
	'Darshan ticket',
	'AC room',
	'Wi-Fi',
	'Lunch & dinner',
	'Airport transfers',
	'Tour guide',
	'Travel insurance',
];

// code = airport code; the website searches flights by city code.
const CITIES = [
	{ name: 'Tirupati', code: 'TIR', popular: true, sub: 'Abode of Lord Venkateswara' },
	{ name: 'Chennai', code: 'MAA', popular: true, sub: 'Gateway to South India' },
	{ name: 'Hyderabad', code: 'HYD', popular: true, sub: 'City of Pearls' },
	{ name: 'Bengaluru', code: 'BLR', popular: true, sub: 'Garden City' },
	{ name: 'Mumbai', code: 'BOM', popular: false, sub: 'City of Dreams' },
	{ name: 'Delhi', code: 'DEL', popular: false, sub: 'The Capital' },
	{ name: 'Kolkata', code: 'CCU', popular: false, sub: 'City of Joy' },
	{ name: 'Visakhapatnam', code: 'VTZ', popular: false, sub: 'City of Destiny' },
];

const AIRPORTS = [
	{ name: 'Tirupati International Airport', address: 'Renigunta, Tirupati, Andhra Pradesh 517520', city: 'Tirupati' },
	{ name: 'Chennai International Airport', address: 'Meenambakkam, Chennai, Tamil Nadu 600027', city: 'Chennai' },
	{ name: 'Rajiv Gandhi International Airport', address: 'Shamshabad, Hyderabad, Telangana 500409', city: 'Hyderabad' },
	{ name: 'Kempegowda International Airport', address: 'Devanahalli, Bengaluru, Karnataka 560300', city: 'Bengaluru' },
	{ name: 'Chhatrapati Shivaji Maharaj International Airport', address: 'Andheri East, Mumbai, Maharashtra 400099', city: 'Mumbai' },
	{ name: 'Indira Gandhi International Airport', address: 'New Delhi, Delhi 110037', city: 'Delhi' },
	{ name: 'Netaji Subhas Chandra Bose International Airport', address: 'Dum Dum, Kolkata, West Bengal 700052', city: 'Kolkata' },
	{ name: 'Visakhapatnam International Airport', address: 'NAD Kotha Road, Visakhapatnam, Andhra Pradesh 530009', city: 'Visakhapatnam' },
];

// Fictional demo hotels. rooms = [guests per room, price per night].
const HOTELS = [
	{
		name: 'Srinivasa Grand',
		city: 'Tirupati',
		stars: 4,
		roomType: 'Deluxe AC Room',
		address: 'Near Alipiri, Tirupati 517501',
		rating: 4,
		ta: 4,
		reviews: '2,140 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 2800], [2, 3400], [3, 4200]],
	},
	{
		name: 'Seven Hills Residency',
		city: 'Tirupati',
		stars: 3,
		roomType: 'Standard AC Room',
		address: 'Tilak Road, Tirupati 517501',
		rating: 4,
		ta: 4,
		reviews: '1,380 reviews',
		included: ['Breakfast', 'AC room'],
		rooms: [[1, 1800], [2, 2200], [3, 2900]],
	},
	{
		name: 'Govinda Comforts',
		city: 'Tirupati',
		stars: 3,
		roomType: 'Family Room',
		address: 'Railway Station Road, Tirupati 517501',
		rating: 3,
		ta: 3,
		reviews: '860 reviews',
		included: ['AC room', 'Wi-Fi'],
		rooms: [[1, 1500], [2, 1900], [4, 3200]],
	},
	{
		name: 'Tirumala Heritage Suites',
		city: 'Tirupati',
		stars: 5,
		roomType: 'Heritage Suite',
		address: 'Karakambadi Road, Tirupati 517520',
		rating: 5,
		ta: 5,
		reviews: '3,020 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi', 'Airport transfers'],
		rooms: [[1, 5200], [2, 6100], [3, 7400]],
	},
	{
		name: 'Marina Bay Residency',
		city: 'Chennai',
		stars: 4,
		roomType: 'Sea View Room',
		address: 'Kamarajar Salai, Chennai 600004',
		rating: 4,
		ta: 4,
		reviews: '1,940 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 3200], [2, 3900], [3, 4800]],
		// The earlier test hotel is renamed into this one instead of duplicating it.
		previousNames: ['Fortune Select Grand Ridge'],
	},
	{
		name: 'Kapaleeshwar Inn',
		city: 'Chennai',
		stars: 3,
		roomType: 'Standard AC Room',
		address: 'Mylapore, Chennai 600004',
		rating: 3,
		ta: 4,
		reviews: '740 reviews',
		included: ['AC room', 'Wi-Fi'],
		rooms: [[1, 1900], [2, 2400], [3, 3100]],
	},
];

const CABS = [
	{ name: 'Swift Dzire', type: 'sedan', seats: 4 },
	{ name: 'Toyota Innova Crysta', type: 'suv', seats: 7 },
	{ name: 'Tempo Traveller', type: 'tempo', seats: 12 },
];

const note = (title, description) => ({ title, description });
const DEMO_NOTES = [
	note('Dress code', 'Traditional attire is mandatory for darshan: dhoti/kurta-pyjama for men, saree or churidar with dupatta for women.'),
	note('Darshan timing', 'Special Entry Darshan slots are allotted by TTD. Your slot is confirmed 48 hours before travel.'),
	note('Cancellation', 'Free cancellation up to 7 days before travel. 50% charge within 7 days. Flight fares follow airline rules.'),
];

const day = (lines) => ({ itineraries: lines, image: null });

// type: 1 = Deluxe, 2 = Super Deluxe, 3 = Premium (as on the website)
const PACKAGES = [
	{
		name: 'Tirupati Balaji Darshan – 1 Night / 2 Days',
		previousNames: ['Tirupati Balaji Darshan - 2D/1N', 'Tirupati Balaji Darshan - 2 Days'],
		type: 1,
		flight: true,
		categories: ['Pilgrimage', 'Spiritual'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Airport transfers'],
		cities: [['Tirupati', 2, 1]],
		hotels: ['Seven Hills Residency', 'Govinda Comforts'],
		cabs: [['Swift Dzire', 2500], ['Toyota Innova Crysta', 3500], ['Tempo Traveller', 5500]],
		fee: { adult: 999, child: 699, infants: 0 },
		misc: 300,
		pickup: 'Tirupati Airport',
		drop: 'Tirupati Airport',
		highlight: '₹300 Special Entry Darshan included',
		overview:
			'Our most popular short trip: fly in, check in to a comfortable AC hotel, and enjoy a confirmed ₹300 Special Entry Darshan at Tirumala with an AC cab throughout.',
		days: [
			day(['Arrive at Tirupati Airport and meet your driver', 'Check in to the hotel', 'Evening visit to Sri Padmavathi Ammavari Temple, Tiruchanur']),
			day(['Early morning drive up the ghat road to Tirumala', 'Special Entry Darshan of Lord Venkateswara', 'Drop at Tirupati Airport for your return flight']),
		],
		palette: 0,
	},
	{
		name: 'Tirupati & Srikalahasti Darshan – 2 Nights / 3 Days',
		type: 3,
		flight: true,
		categories: ['Pilgrimage', 'Family'],
		included: ['Darshan ticket', 'Breakfast', 'Lunch & dinner', 'AC room', 'Airport transfers'],
		cities: [['Tirupati', 3, 2]],
		hotels: ['Srinivasa Grand', 'Seven Hills Residency'],
		cabs: [['Swift Dzire', 2500], ['Toyota Innova Crysta', 3500], ['Tempo Traveller', 5500]],
		fee: { adult: 1299, child: 899, infants: 0 },
		misc: 500,
		pickup: 'Tirupati Airport',
		drop: 'Tirupati Airport',
		highlight: 'Includes Srikalahasti & Kanipakam temples',
		overview:
			'A relaxed three-day pilgrimage covering Tirumala darshan plus the ancient Srikalahasti and Kanipakam Vinayaka temples, with meals and a 4-star stay.',
		days: [
			day(['Arrive at Tirupati and check in', 'Visit Sri Govindaraja Swamy Temple', 'Evening at leisure']),
			day(['Early morning Special Entry Darshan at Tirumala', 'Visit Akasa Ganga and Papavinasanam', 'Return to hotel']),
			day(['Morning visit to Srikalahasti Temple', 'Visit Kanipakam Vinayaka Temple', 'Drop at Tirupati Airport']),
		],
		palette: 4,
	},
	{
		name: 'Tirupati VIP Darshan with Luxury Stay – 2 Nights / 3 Days',
		type: 2,
		flight: true,
		categories: ['Pilgrimage', 'Senior Citizen Friendly'],
		included: ['Darshan ticket', 'Breakfast', 'Lunch & dinner', 'AC room', 'Airport transfers', 'Tour guide', 'Travel insurance'],
		cities: [['Tirupati', 3, 2]],
		hotels: ['Tirumala Heritage Suites', 'Srinivasa Grand'],
		cabs: [['Toyota Innova Crysta', 3800], ['Tempo Traveller', 5900]],
		fee: { adult: 2499, child: 1499, infants: 0 },
		misc: 1000,
		pickup: 'Tirupati Airport',
		drop: 'Tirupati Airport',
		highlight: 'Assisted darshan, 5-star stay and private guide',
		overview:
			'Our premium experience with assisted darshan, a heritage 5-star suite, a private guide and an Innova at your disposal — ideal for senior citizens and families.',
		days: [
			day(['Private airport pickup and welcome', 'Check in to your suite', 'Evening aarti at Tiruchanur Temple']),
			day(['Assisted Special Entry Darshan at Tirumala', 'Lunch at the hotel', 'Guided visit to the TTD Museum']),
			day(['Morning at leisure', 'Shopping for Tirupati laddu and souvenirs', 'Private drop to the airport']),
		],
		palette: 3,
	},
	{
		name: 'Chennai & Tirupati Temple Tour – 3 Nights / 4 Days',
		type: 3,
		flight: true,
		categories: ['Spiritual', 'Family'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Airport transfers', 'Tour guide'],
		cities: [['Chennai', 2, 1], ['Tirupati', 2, 2]],
		hotels: ['Marina Bay Residency', 'Kapaleeshwar Inn', 'Srinivasa Grand'],
		cabs: [['Swift Dzire', 2800], ['Toyota Innova Crysta', 3900], ['Tempo Traveller', 6200]],
		fee: { adult: 1499, child: 999, infants: 0 },
		misc: 600,
		pickup: 'Chennai Airport',
		drop: 'Tirupati Airport',
		highlight: 'Kapaleeshwarar, Mahabalipuram and Tirumala',
		overview:
			'Start in Chennai with the Kapaleeshwarar Temple and Mahabalipuram shore temples, then drive to Tirupati for darshan at Tirumala.',
		days: [
			day(['Arrive in Chennai and check in', 'Evening at Marina Beach']),
			day(['Visit Kapaleeshwarar Temple, Mylapore', 'Day trip to Mahabalipuram shore temples', 'Drive to Tirupati (3.5 hrs)']),
			day(['Special Entry Darshan at Tirumala', 'Visit Sri Padmavathi Ammavari Temple']),
			day(['Morning at leisure', 'Drop at Tirupati Airport']),
		],
		palette: 7,
	},
	{
		name: 'Tirupati Darshan by Road from Chennai – 1 Night / 2 Days',
		type: 1,
		flight: false,
		categories: ['Pilgrimage', 'Weekend Getaway'],
		included: ['Darshan ticket', 'Breakfast', 'AC room'],
		cities: [['Tirupati', 2, 1]],
		hotels: ['Seven Hills Residency', 'Govinda Comforts'],
		cabs: [['Swift Dzire', 3200], ['Toyota Innova Crysta', 4200], ['Tempo Traveller', 6500]],
		fee: { adult: 799, child: 499, infants: 0 },
		misc: 200,
		pickup: 'Chennai (any location)',
		drop: 'Chennai (any location)',
		highlight: 'Door-to-door AC cab from Chennai',
		overview:
			'A budget-friendly weekend trip: we pick you up from home in Chennai, drive you to Tirupati for darshan and bring you back the next day.',
		days: [
			day(['Pickup from your home in Chennai at 5 AM', 'Drive to Tirupati and check in', 'Visit Sri Govindaraja Swamy Temple']),
			day(['Early morning darshan at Tirumala', 'Drive back to Chennai and drop at home']),
		],
		palette: 1,
	},
	{
		name: 'Tirupati Family Weekend – 2 Nights / 3 Days',
		type: 1,
		flight: false,
		categories: ['Family', 'Weekend Getaway'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Wi-Fi'],
		cities: [['Tirupati', 3, 2]],
		hotels: ['Govinda Comforts', 'Srinivasa Grand'],
		cabs: [['Toyota Innova Crysta', 3300], ['Tempo Traveller', 5200]],
		fee: { adult: 899, child: 599, infants: 0 },
		misc: 300,
		pickup: 'Tirupati Railway Station',
		drop: 'Tirupati Railway Station',
		highlight: 'Family rooms and kid-friendly sightseeing',
		overview:
			'Designed for families arriving by train: roomy family rooms, darshan at Tirumala and a relaxed day at the Sri Venkateswara Zoological Park.',
		days: [
			day(['Pickup from Tirupati Railway Station', 'Check in to family rooms', 'Evening at ISKCON Tirupati']),
			day(['Special Entry Darshan at Tirumala', 'Visit Silathoranam and Srivari Padalu']),
			day(['Sri Venkateswara Zoological Park', 'Drop at Tirupati Railway Station']),
		],
		palette: 2,
	},
];

// ------------------------------------------------------------------- run ---

async function run() {
	fs.mkdirSync(IMAGE_DIR, { recursive: true });
	await db.sequelize.authenticate();
	await db.sequelize.sync();

	const categoryIds = {};
	for (const name of CATEGORIES) {
		const row = await upsert(db.category, { name }, { action: 'Active' });
		categoryIds[name] = row.id;
	}
	console.log(`✓ ${CATEGORIES.length} categories`);

	const inclusionIds = {};
	for (const name of INCLUSIONS) {
		const row = await upsert(db.include, { name }, { action: 'Active' });
		inclusionIds[name] = row.id;
	}
	console.log(`✓ ${INCLUSIONS.length} inclusions`);

	const cityIds = {};
	for (const [i, c] of CITIES.entries()) {
		const image = makeImage(`city-${slugify(c.name)}`, c.name, c.sub, i + 1, 'city');
		const row = await upsert(db.city, { name: c.name }, { code: c.code, image, isPopularDestinations: c.popular, action: 'Active' });
		cityIds[c.name] = row.id;
	}
	console.log(`✓ ${CITIES.length} cities`);

	for (const a of AIRPORTS) {
		const row = await upsert(db.airport, { name: a.name }, { address: a.address, action: 'Active' });
		await row.setCities([cityIds[a.city]]);
	}
	console.log(`✓ ${AIRPORTS.length} airports`);

	const hotelRows = {};
	for (const [i, h] of HOTELS.entries()) {
		let existing = await db.hotel.findOne({ where: { name: h.name } });
		for (const old of h.previousNames || []) {
			existing = existing || (await db.hotel.findOne({ where: { name: old } }));
		}
		const values = {
			name: h.name,
			address: h.address,
			images: makeImage(`hotel-${slugify(h.name)}`, h.name, `${'★'.repeat(h.stars)}  ${h.city}`, i + 2, 'hotel'),
			included: h.included.map((n) => inclusionIds[n]),
			starts: h.stars,
			trip_advisor_rating: h.ta,
			trip_advisor_reviews: h.reviews,
			rating: h.rating,
			max_persons_per_room: h.rooms.map(([guests, price]) => ({ max_persons_per_room: guests, price })),
			roomType: h.roomType,
			city_id: cityIds[h.city],
			action: 'Active',
		};
		hotelRows[h.name] = existing ? await existing.update(values) : await db.hotel.create(values);
	}
	console.log(`✓ ${HOTELS.length} hotels`);

	const cabRows = {};
	for (const [i, c] of CABS.entries()) {
		const image = makeImage(`cab-${slugify(c.name)}`, c.name, `${c.seats} seats · AC`, i + 5, 'car');
		cabRows[c.name] = await upsert(db.cab, { name: c.name }, { type: c.type, seats: c.seats, image, action: 'Active' });
	}
	console.log(`✓ ${CABS.length} cabs`);

	for (const p of PACKAGES) {
		let existing = await db.package.findOne({ where: { name: p.name } });
		for (const old of p.previousNames || []) {
			existing = existing || (await db.package.findOne({ where: { name: old } }));
		}
		const [dayCount, nightCount] = p.cities.reduce((acc, [, d, n]) => [acc[0] + d, acc[1] + n], [0, 0]);
		const hotelGroups = Object.values(
			p.hotels.reduce((acc, name) => {
				const hotel = hotelRows[name];
				acc[hotel.city_id] = acc[hotel.city_id] || { cityId: hotel.city_id, hotal: [] };
				acc[hotel.city_id].hotal.push(hotel.id);
				return acc;
			}, {})
		);
		const values = {
			name: p.name,
			images: makeImage(`package-${slugify(p.name)}`, p.name.split(' – ')[0], p.name.split(' – ')[1] || '', p.palette, 'temple'),
			flightIncluded: p.flight,
			packageType: p.type,
			miscellaneousFees: p.misc,
			included: p.included.map((n) => inclusionIds[n]),
			action: 'Active',
			metaData: DEMO_NOTES,
			categoryId: p.categories.map((n) => categoryIds[n]),
			flightStops: 0,
			night: nightCount,
			day: dayCount,
			travelConvenienceFee: p.fee,
			hotel: hotelGroups,
			cities: p.cities.map(([name, d, n]) => ({ cityId: cityIds[name], day: d, night: n })),
			cab: p.cabs.map(([name, price]) => ({ cabId: cabRows[name].id, name, price })),
			basePrice: 0,
			itenarary: p.days.map((d, i) => ({ day: i + 1, ...d })),
			overview: p.overview,
			departureFlightTime: '08:00:00',
			arrivalFlightTime: '14:00:00',
			pickup_point: p.pickup,
			drop_point: p.drop,
			bullet_points: p.highlight,
		};
		if (existing) await existing.update(values);
		else await db.package.create(values);
	}
	console.log(`✓ ${PACKAGES.length} packages`);
	console.log(`Images written to ${IMAGE_DIR}`);
}

run()
	.then(() => db.sequelize.close())
	.catch(async (error) => {
		console.error('Demo seed failed:', error);
		await db.sequelize.close();
		process.exit(1);
	});
