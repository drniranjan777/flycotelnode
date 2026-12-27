/* eslint-disable no-console */
/**
 * Seeds a complete, realistic demo catalog: categories, inclusions, cities
 * (with airport codes used by flight search), airports, hotels with room
 * rates, cabs and temple-tour packages — with real, freely licensed photos of the
 * places (scripts/demo-images, credits in credits.json).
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

const PHOTO_DIR = path.join(__dirname, 'demo-images');

// Publishes a photo from scripts/demo-images and returns its public URL.
function photo(name) {
	fs.copyFileSync(path.join(PHOTO_DIR, `${name}.jpg`), path.join(IMAGE_DIR, `${name}.jpg`));
	return `${PUBLIC_URL}/uploads/demo/${name}.jpg`;
}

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
	{ name: 'Tirupati', code: 'TIR', popular: true, photo: 'tirumala-temple' },
	{ name: 'Chennai', code: 'MAA', popular: true, photo: 'marina-beach' },
	{ name: 'Hyderabad', code: 'HYD', popular: true, photo: 'charminar' },
	{ name: 'Bengaluru', code: 'BLR', popular: true, photo: 'bengaluru-palace' },
	{ name: 'Mumbai', code: 'BOM', popular: false, photo: 'gateway-of-india' },
	{ name: 'Delhi', code: 'DEL', popular: false, photo: 'india-gate' },
	{ name: 'Kolkata', code: 'CCU', popular: false, photo: 'victoria-memorial' },
	{ name: 'Visakhapatnam', code: 'VTZ', popular: true, photo: 'rushikonda' },
	{ name: 'Varanasi', code: 'VNS', popular: true, photo: 'assi-ghat' },
	{ name: 'Madurai', code: 'IXM', popular: true, photo: 'meenakshi' },
	{ name: 'Tiruchirappalli', code: 'TRZ', popular: true, photo: 'srirangam' },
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
	{ name: 'Lal Bahadur Shastri International Airport', address: 'Babatpur, Varanasi, Uttar Pradesh 221006', city: 'Varanasi' },
	{ name: 'Madurai Airport', address: 'Perungudi, Madurai, Tamil Nadu 625022', city: 'Madurai' },
	{ name: 'Tiruchirappalli International Airport', address: 'Pudukkottai Road, Tiruchirappalli, Tamil Nadu 620007', city: 'Tiruchirappalli' },
];

// Fictional demo hotels with sample room photos (not photos of these hotels). rooms = [guests per room, price per night].
const HOTELS = [
	{
		name: 'Srinivasa Grand',
		photo: 'room-grt',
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
		photo: 'room-bartis',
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
		photo: 'room-zuri',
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
		photo: 'room-caravelle',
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
		photo: 'room-a',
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
		photo: 'room-b',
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
	{
		name: 'Kashi Ghat Residency',
		photo: 'room-deluxe',
		city: 'Varanasi',
		stars: 4,
		roomType: 'Heritage Room',
		address: 'Near Assi Ghat, Varanasi 221005',
		rating: 4,
		ta: 4,
		reviews: '1,240 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 2600], [2, 3200], [3, 4100]],
	},
	{
		name: 'Meenakshi Grand',
		photo: 'room-a',
		city: 'Madurai',
		stars: 4,
		roomType: 'Deluxe AC Room',
		address: 'West Masi Street, Madurai 625001',
		rating: 4,
		ta: 4,
		reviews: '980 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 2400], [2, 2900], [3, 3700]],
	},
	{
		name: 'Cauvery Comforts',
		photo: 'room-bartis',
		city: 'Tiruchirappalli',
		stars: 3,
		roomType: 'Standard AC Room',
		address: 'Srirangam, Tiruchirappalli 620006',
		rating: 4,
		ta: 4,
		reviews: '1,110 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 1900], [2, 2300], [3, 3000]],
	},
	{
		name: 'Rushikonda Bay Hotel',
		photo: 'room-grt',
		city: 'Visakhapatnam',
		stars: 4,
		roomType: 'Deluxe AC Room',
		address: 'Beach Road, Visakhapatnam 530045',
		rating: 4,
		ta: 4,
		reviews: '1,560 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 2700], [2, 3300], [3, 4200]],
	},
	{
		name: 'Charminar Heritage Stay',
		photo: 'room-deluxe',
		city: 'Hyderabad',
		stars: 4,
		roomType: 'Deluxe AC Room',
		address: 'Himayatnagar, Hyderabad 500029',
		rating: 4,
		ta: 4,
		reviews: '1,320 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 2500], [2, 3000], [3, 3900]],
	},
	{
		name: 'Garden City Suites',
		photo: 'room-caravelle',
		city: 'Bengaluru',
		stars: 4,
		roomType: 'Executive Suite',
		address: 'Vasanth Nagar, Bengaluru 560052',
		rating: 4,
		ta: 4,
		reviews: '1,870 reviews',
		included: ['Breakfast', 'AC room', 'Wi-Fi'],
		rooms: [[1, 3000], [2, 3600], [3, 4500]],
	},
];

const CABS = [
	{ name: 'Swift Dzire', photo: 'dzire', type: 'sedan', seats: 4 },
	{ name: 'Toyota Innova', previousNames: ['Toyota Innova Crysta'], photo: 'innova', type: 'suv', seats: 7 },
	{ name: 'Tempo Traveller', photo: 'traveller', type: 'tempo', seats: 12 },
];

const note = (title, description) => ({ title, description });
const DEMO_NOTES = [
	note('Dress code', 'Traditional attire is mandatory for darshan: dhoti/kurta-pyjama for men, saree or churidar with dupatta for women.'),
	note('Darshan timing', 'Special Entry Darshan slots are allotted by TTD. Your slot is confirmed 48 hours before travel.'),
	note('Cancellation', 'Free cancellation up to 7 days before travel. 50% charge within 7 days. Flight fares follow airline rules.'),
];

const day = (image, lines) => ({ itineraries: lines, image });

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
		cabs: [['Swift Dzire', 2500], ['Toyota Innova', 3500], ['Tempo Traveller', 5500]],
		fee: { adult: 999, child: 699, infants: 0 },
		misc: 300,
		pickup: 'Tirupati Airport',
		drop: 'Tirupati Airport',
		highlight: '₹300 Special Entry Darshan included',
		overview:
			'Our most popular short trip: fly in, check in to a comfortable AC hotel, and enjoy a confirmed ₹300 Special Entry Darshan at Tirumala with an AC cab throughout.',
		days: [
			day('tiruchanur', ['Arrive at Tirupati Airport and meet your driver', 'Check in to the hotel', 'Evening visit to Sri Padmavathi Ammavari Temple, Tiruchanur']),
			day('tirumala-temple', ['Early morning drive up the ghat road to Tirumala', 'Special Entry Darshan of Lord Venkateswara', 'Drop at Tirupati Airport for your return flight']),
		],
		photo: 'tirumala-temple',
	},
	{
		name: 'Tirupati & Srikalahasti Darshan – 2 Nights / 3 Days',
		type: 3,
		flight: true,
		categories: ['Pilgrimage', 'Family'],
		included: ['Darshan ticket', 'Breakfast', 'Lunch & dinner', 'AC room', 'Airport transfers'],
		cities: [['Tirupati', 3, 2]],
		hotels: ['Srinivasa Grand', 'Seven Hills Residency'],
		cabs: [['Swift Dzire', 2500], ['Toyota Innova', 3500], ['Tempo Traveller', 5500]],
		fee: { adult: 1299, child: 899, infants: 0 },
		misc: 500,
		pickup: 'Tirupati Airport',
		drop: 'Tirupati Airport',
		highlight: 'Includes Srikalahasti & Kanipakam temples',
		overview:
			'A relaxed three-day pilgrimage covering Tirumala darshan plus the ancient Srikalahasti and Kanipakam Vinayaka temples, with meals and a 4-star stay.',
		days: [
			day('govindaraja', ['Arrive at Tirupati and check in', 'Visit Sri Govindaraja Swamy Temple', 'Evening at leisure']),
			day('tirumala-temple', ['Early morning Special Entry Darshan at Tirumala', 'Visit Akasa Ganga and Papavinasanam', 'Return to hotel']),
			day('srikalahasti', ['Morning visit to Srikalahasti Temple', 'Visit Kanipakam Vinayaka Temple', 'Drop at Tirupati Airport']),
		],
		photo: 'srikalahasti',
	},
	{
		name: 'Tirupati VIP Darshan with Luxury Stay – 2 Nights / 3 Days',
		type: 2,
		flight: true,
		categories: ['Pilgrimage', 'Senior Citizen Friendly'],
		included: ['Darshan ticket', 'Breakfast', 'Lunch & dinner', 'AC room', 'Airport transfers', 'Tour guide', 'Travel insurance'],
		cities: [['Tirupati', 3, 2]],
		hotels: ['Tirumala Heritage Suites', 'Srinivasa Grand'],
		cabs: [['Toyota Innova', 3800], ['Tempo Traveller', 5900]],
		fee: { adult: 2499, child: 1499, infants: 0 },
		misc: 1000,
		pickup: 'Tirupati Airport',
		drop: 'Tirupati Airport',
		highlight: 'Assisted darshan, 5-star stay and private guide',
		overview:
			'Our premium experience with assisted darshan, a heritage 5-star suite, a private guide and an Innova at your disposal — ideal for senior citizens and families.',
		days: [
			day('tiruchanur', ['Private airport pickup and welcome', 'Check in to your suite', 'Evening aarti at Tiruchanur Temple']),
			day('tirumala-hills', ['Assisted Special Entry Darshan at Tirumala', 'Lunch at the hotel', 'Guided visit to the TTD Museum']),
			day('tirumala-side', ['Morning at leisure', 'Shopping for Tirupati laddu and souvenirs', 'Private drop to the airport']),
		],
		photo: 'tirumala-hills',
	},
	{
		name: 'Chennai & Tirupati Temple Tour – 3 Nights / 4 Days',
		type: 3,
		flight: true,
		categories: ['Spiritual', 'Family'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Airport transfers', 'Tour guide'],
		cities: [['Chennai', 2, 1], ['Tirupati', 2, 2]],
		hotels: ['Marina Bay Residency', 'Kapaleeshwar Inn', 'Srinivasa Grand', 'Tirumala Heritage Suites'],
		cabs: [['Swift Dzire', 2800], ['Toyota Innova', 3900], ['Tempo Traveller', 6200]],
		fee: { adult: 1499, child: 999, infants: 0 },
		misc: 600,
		pickup: 'Chennai Airport',
		drop: 'Tirupati Airport',
		highlight: 'Kapaleeshwarar, Mahabalipuram and Tirumala',
		overview:
			'Start in Chennai with the Kapaleeshwarar Temple and Mahabalipuram shore temples, then drive to Tirupati for darshan at Tirumala.',
		days: [
			day('marina-beach', ['Arrive in Chennai and check in', 'Evening at Marina Beach']),
			day('shore-temple', ['Visit Kapaleeshwarar Temple, Mylapore', 'Day trip to Mahabalipuram shore temples', 'Drive to Tirupati (3.5 hrs)']),
			day('tirumala-temple', ['Special Entry Darshan at Tirumala', 'Visit Sri Padmavathi Ammavari Temple']),
			day('tiruchanur', ['Morning at leisure', 'Drop at Tirupati Airport']),
		],
		photo: 'kapaleeshwarar',
	},
	{
		name: 'Tirupati Darshan by Road from Chennai – 1 Night / 2 Days',
		type: 1,
		flight: false,
		categories: ['Pilgrimage', 'Weekend Getaway'],
		included: ['Darshan ticket', 'Breakfast', 'AC room'],
		cities: [['Tirupati', 2, 1]],
		hotels: ['Seven Hills Residency', 'Govinda Comforts'],
		cabs: [['Swift Dzire', 3200], ['Toyota Innova', 4200], ['Tempo Traveller', 6500]],
		fee: { adult: 799, child: 499, infants: 0 },
		misc: 200,
		pickup: 'Chennai (any location)',
		drop: 'Chennai (any location)',
		highlight: 'Door-to-door AC cab from Chennai',
		overview:
			'A budget-friendly weekend trip: we pick you up from home in Chennai, drive you to Tirupati for darshan and bring you back the next day.',
		days: [
			day('govindaraja', ['Pickup from your home in Chennai at 5 AM', 'Drive to Tirupati and check in', 'Visit Sri Govindaraja Swamy Temple']),
			day('tirumala-temple', ['Early morning darshan at Tirumala', 'Drive back to Chennai and drop at home']),
		],
		photo: 'tirumala-side',
	},
	{
		name: 'Tirupati Family Weekend – 2 Nights / 3 Days',
		type: 1,
		flight: false,
		categories: ['Family', 'Weekend Getaway'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Wi-Fi'],
		cities: [['Tirupati', 3, 2]],
		hotels: ['Govinda Comforts', 'Srinivasa Grand'],
		cabs: [['Toyota Innova', 3300], ['Tempo Traveller', 5200]],
		fee: { adult: 899, child: 599, infants: 0 },
		misc: 300,
		pickup: 'Tirupati Railway Station',
		drop: 'Tirupati Railway Station',
		highlight: 'Family rooms and kid-friendly sightseeing',
		overview:
			'Designed for families arriving by train: roomy family rooms, darshan at Tirumala and a relaxed day at the Sri Venkateswara Zoological Park.',
		days: [
			day('kapila-theertham', ['Pickup from Tirupati Railway Station', 'Check in to family rooms', 'Evening visit to Kapila Theertham waterfall temple']),
			day('tirumala-side', ['Special Entry Darshan at Tirumala', 'Visit Silathoranam and Srivari Padalu']),
			day('sv-zoo', ['Sri Venkateswara Zoological Park', 'Drop at Tirupati Railway Station']),
		],
		photo: 'kapila-theertham',
	},
	{
		name: 'Kanchipuram & Tirupati Temple Trail – 2 Nights / 3 Days',
		type: 2,
		flight: true,
		categories: ['Spiritual', 'Family'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Airport transfers', 'Tour guide'],
		cities: [['Chennai', 1, 1], ['Tirupati', 2, 1]],
		hotels: ['Marina Bay Residency', 'Kapaleeshwar Inn', 'Srinivasa Grand', 'Tirumala Heritage Suites'],
		cabs: [['Swift Dzire', 2800], ['Toyota Innova', 3900], ['Tempo Traveller', 6200]],
		fee: { adult: 1399, child: 949, infants: 0 },
		misc: 500,
		pickup: 'Chennai Airport',
		drop: 'Tirupati Airport',
		highlight: 'Kailasanathar, Ekambareswarar and Tirumala',
		overview:
			'Walk through the Pallava-era temples of Kanchipuram, the city of a thousand temples, then continue to Tirupati for darshan at Tirumala.',
		days: [
			day('ekambareswarar', ['Arrive in Chennai and drive to Kanchipuram (75 km)', 'Visit Ekambareswarar Temple', 'Night stay in Chennai']),
			day('kailasanathar', ['Visit Kailasanathar Temple, Kanchipuram', 'Drive to Tirupati and check in']),
			day('tirumala-temple', ['Special Entry Darshan at Tirumala', 'Drop at Tirupati Airport']),
		],
		photo: 'kailasanathar',
	},
	{
		name: 'Madurai & Rameswaram Yatra – 3 Nights / 4 Days',
		type: 3,
		flight: true,
		categories: ['Pilgrimage', 'Family'],
		included: ['Breakfast', 'AC room', 'Airport transfers', 'Tour guide'],
		cities: [['Madurai', 4, 3]],
		hotels: ['Meenakshi Grand'],
		cabs: [['Swift Dzire', 3000], ['Toyota Innova', 4100], ['Tempo Traveller', 6500]],
		fee: { adult: 1499, child: 999, infants: 0 },
		misc: 700,
		pickup: 'Madurai Airport',
		drop: 'Madurai Airport',
		highlight: 'Meenakshi Temple, Ramanathaswamy and Pamban Bridge',
		overview:
			'Two of Tamil Nadu’s greatest temples in one journey: the towering gopurams of Meenakshi Amman and the sacred corridors of Ramanathaswamy.',
		days: [
			day('meenakshi', ['Arrive at Madurai Airport and check in', 'Evening visit to Meenakshi Amman Temple']),
			day('rameswaram', ['Drive to Rameswaram (170 km)', 'Visit Ramanathaswamy Temple and its 22 theerthams', 'Return to Madurai']),
			day('pamban-bridge', ['Scenic drive to the Pamban Bridge viewpoint', 'Return to Madurai by evening']),
			day('meenakshi', ['Morning darshan and local shopping', 'Drop at Madurai Airport']),
		],
		photo: 'rameswaram',
	},
	{
		name: 'Srirangam & Thanjavur Chola Temples – 2 Nights / 3 Days',
		type: 1,
		flight: true,
		categories: ['Spiritual', 'Senior Citizen Friendly'],
		included: ['Breakfast', 'AC room', 'Airport transfers'],
		cities: [['Tiruchirappalli', 3, 2]],
		hotels: ['Cauvery Comforts'],
		cabs: [['Swift Dzire', 2500], ['Toyota Innova', 3500], ['Tempo Traveller', 5600]],
		fee: { adult: 1099, child: 749, infants: 0 },
		misc: 400,
		pickup: 'Tiruchirappalli Airport',
		drop: 'Tiruchirappalli Airport',
		highlight: 'Ranganathaswamy and the Brihadisvara Temple',
		overview:
			'A gentle-paced trip to the island temple of Srirangam and the UNESCO-listed Brihadisvara Temple at Thanjavur.',
		days: [
			day('srirangam', ['Arrive in Tiruchirappalli and check in', 'Evening darshan at Ranganathaswamy Temple, Srirangam']),
			day('thanjavur', ['Day trip to Thanjavur (60 km)', 'Visit the Brihadisvara Temple', 'Return to Tiruchirappalli']),
			day('srirangam', ['Morning at leisure in Srirangam', 'Drop at Tiruchirappalli Airport']),
		],
		photo: 'thanjavur',
	},
	{
		name: 'Kashi Vishwanath & Ganga Aarti – 2 Nights / 3 Days',
		type: 2,
		flight: true,
		categories: ['Pilgrimage', 'Spiritual'],
		included: ['Breakfast', 'AC room', 'Airport transfers', 'Tour guide'],
		cities: [['Varanasi', 3, 2]],
		hotels: ['Kashi Ghat Residency'],
		cabs: [['Swift Dzire', 2600], ['Toyota Innova', 3600], ['Tempo Traveller', 5800]],
		fee: { adult: 1599, child: 1099, infants: 0 },
		misc: 600,
		pickup: 'Varanasi Airport',
		drop: 'Varanasi Airport',
		highlight: 'Ganga Aarti, Kashi Vishwanath and Sarnath',
		overview:
			'Experience Varanasi: darshan at Kashi Vishwanath, the evening Ganga Aarti, a sunrise boat ride and the Buddhist ruins at Sarnath.',
		days: [
			day('dashashwamedh', ['Arrive at Varanasi Airport and check in', 'Evening Ganga Aarti at Dashashwamedh Ghat']),
			day('assi-ghat', ['Sunrise aarti at Assi Ghat and boat ride', 'Darshan at Kashi Vishwanath Temple']),
			day('sarnath', ['Visit Sarnath and the Dhamek Stupa', 'Drop at Varanasi Airport']),
		],
		photo: 'dashashwamedh',
	},
	{
		name: 'Vizag, Simhachalam & Araku Valley – 3 Nights / 4 Days',
		type: 3,
		flight: true,
		categories: ['Family', 'Weekend Getaway'],
		included: ['Breakfast', 'AC room', 'Airport transfers', 'Tour guide'],
		cities: [['Visakhapatnam', 4, 3]],
		hotels: ['Rushikonda Bay Hotel'],
		cabs: [['Swift Dzire', 2700], ['Toyota Innova', 3700], ['Tempo Traveller', 5900]],
		fee: { adult: 1399, child: 949, infants: 0 },
		misc: 600,
		pickup: 'Visakhapatnam Airport',
		drop: 'Visakhapatnam Airport',
		highlight: 'Simhachalam Temple, Borra Caves and Araku',
		overview:
			'Temple, hills and coast in one trip: Simhachalam darshan, the million-year-old Borra Caves, Araku Valley and Vizag’s beaches.',
		days: [
			day('rushikonda', ['Arrive in Visakhapatnam and check in', 'Evening at Rushikonda Beach']),
			day('simhachalam', ['Darshan at Varaha Lakshmi Narasimha Temple, Simhachalam', 'Sunset at Kailasagiri hilltop park']),
			day('borra-caves', ['Drive to Borra Caves', 'Explore the coffee hills of Araku Valley', 'Return to Visakhapatnam']),
			day('kailasagiri', ['Morning at leisure', 'Drop at Visakhapatnam Airport']),
		],
		photo: 'simhachalam',
	},
	{
		name: 'Hyderabad & Srisailam Jyotirlinga – 2 Nights / 3 Days',
		type: 1,
		flight: true,
		categories: ['Pilgrimage', 'Weekend Getaway'],
		included: ['Breakfast', 'AC room', 'Airport transfers'],
		cities: [['Hyderabad', 3, 2]],
		hotels: ['Charminar Heritage Stay'],
		cabs: [['Swift Dzire', 2900], ['Toyota Innova', 3900], ['Tempo Traveller', 6200]],
		fee: { adult: 1199, child: 849, infants: 0 },
		misc: 500,
		pickup: 'Hyderabad Airport',
		drop: 'Hyderabad Airport',
		highlight: 'Mallikarjuna Jyotirlinga and Srisailam Dam',
		overview:
			'Darshan at the Mallikarjuna Jyotirlinga in the Nallamala hills, with Charminar, Golconda and Birla Mandir in Hyderabad.',
		days: [
			day('charminar', ['Arrive in Hyderabad and check in', 'Visit Charminar and the old city']),
			day('srisailam-dam', ['Early drive to Srisailam (215 km)', 'Darshan at Mallikarjuna Jyotirlinga Temple', 'Srisailam Dam viewpoint and return']),
			day('birla-mandir-hyderabad', ['Visit Birla Mandir and Golconda Fort', 'Drop at Hyderabad Airport']),
		],
		photo: 'srisailam-dam',
	},
	{
		name: 'Bengaluru, Lepakshi & Tirupati by Road – 2 Nights / 3 Days',
		type: 2,
		flight: false,
		categories: ['Family', 'Spiritual'],
		included: ['Darshan ticket', 'Breakfast', 'AC room', 'Tour guide'],
		cities: [['Bengaluru', 1, 1], ['Tirupati', 2, 1]],
		hotels: ['Garden City Suites', 'Srinivasa Grand', 'Seven Hills Residency'],
		cabs: [['Swift Dzire', 3300], ['Toyota Innova', 4400], ['Tempo Traveller', 6800]],
		fee: { adult: 999, child: 699, infants: 0 },
		misc: 400,
		pickup: 'Bengaluru (any location)',
		drop: 'Bengaluru (any location)',
		highlight: 'Lepakshi, Tirumala and door-to-door cab',
		overview:
			'A road trip from Bengaluru to the Vijayanagara-era Veerabhadra Temple at Lepakshi and on to Tirumala for darshan.',
		days: [
			day('lepakshi', ['Pickup in Bengaluru', 'Day trip to Veerabhadra Temple, Lepakshi (120 km)', 'Night stay in Bengaluru']),
			day('kapila-theertham', ['Drive to Tirupati (250 km) and check in', 'Evening visit to Kapila Theertham']),
			day('tirumala-temple', ['Early morning darshan at Tirumala', 'Drive back to Bengaluru']),
		],
		photo: 'lepakshi',
	},
	{
		name: 'Chennai & Mahabalipuram Heritage Weekend – 1 Night / 2 Days',
		type: 1,
		flight: false,
		categories: ['Weekend Getaway', 'Family'],
		included: ['Breakfast', 'AC room'],
		cities: [['Chennai', 2, 1]],
		hotels: ['Kapaleeshwar Inn', 'Marina Bay Residency'],
		cabs: [['Swift Dzire', 2400], ['Toyota Innova', 3400], ['Tempo Traveller', 5400]],
		fee: { adult: 699, child: 449, infants: 0 },
		misc: 200,
		pickup: 'Chennai (any location)',
		drop: 'Chennai (any location)',
		highlight: 'Shore Temple, Pancha Rathas and Mylapore',
		overview:
			'A short heritage break along the Coromandel coast, with the UNESCO-listed monuments of Mahabalipuram and Mylapore’s Kapaleeshwarar Temple.',
		days: [
			day('pancha-rathas', ['Pickup in Chennai and drive to Mahabalipuram (55 km)', 'Shore Temple, Pancha Rathas and Descent of the Ganges', 'Return to Chennai and check in']),
			day('kapaleeshwarar', ['Morning darshan at Kapaleeshwarar Temple, Mylapore', 'Marina Beach and drop at home']),
		],
		photo: 'shore-temple',
	},
];

// ------------------------------------------------------------------- run ---

async function run() {
	fs.mkdirSync(IMAGE_DIR, { recursive: true });
	await db.sequelize.authenticate();
	await db.sequelize.sync();
	// Databases created before the city/hotel link was corrected tie hotel.id to
	// city.id, which blocks having more hotels than cities.
	await db.sequelize.query('ALTER TABLE hotel DROP CONSTRAINT IF EXISTS hotel_id_fkey');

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
	for (const c of CITIES) {
		const image = photo(c.photo);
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
	for (const h of HOTELS) {
		let existing = await db.hotel.findOne({ where: { name: h.name } });
		for (const old of h.previousNames || []) {
			existing = existing || (await db.hotel.findOne({ where: { name: old } }));
		}
		const values = {
			name: h.name,
			address: h.address,
			images: photo(h.photo),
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
	for (const c of CABS) {
		const values = { name: c.name, type: c.type, seats: c.seats, image: photo(c.photo), action: 'Active' };
		let existing = await db.cab.findOne({ where: { name: c.name } });
		for (const old of c.previousNames || []) {
			existing = existing || (await db.cab.findOne({ where: { name: old } }));
		}
		cabRows[c.name] = existing ? await existing.update(values) : await db.cab.create(values);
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
			images: photo(p.photo),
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
			itenarary: p.days.map((d, i) => ({ day: i + 1, itineraries: d.itineraries, image: photo(d.image) })),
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
