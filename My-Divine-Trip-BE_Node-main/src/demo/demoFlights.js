/**
 * Demo flight provider.
 *
 * Produces responses in the same shape as the TBO (tektravels) Air API so the
 * rest of flight.service.js and the website work unchanged. Results are
 * deterministic: the same route/date/passengers always return the same flights,
 * and a ResultIndex can be turned back into its flight for FareQuote/Ticket.
 */
const crypto = require('crypto');

const AIRPORTS = {
	DEL: { name: 'Indira Gandhi International Airport', city: 'Delhi', terminal: '3', lat: 28.56, lon: 77.1 },
	BOM: { name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', terminal: '2', lat: 19.09, lon: 72.87 },
	BLR: { name: 'Kempegowda International Airport', city: 'Bengaluru', terminal: '1', lat: 13.2, lon: 77.71 },
	HYD: { name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', terminal: '1', lat: 17.24, lon: 78.43 },
	MAA: { name: 'Chennai International Airport', city: 'Chennai', terminal: '1', lat: 12.99, lon: 80.17 },
	TIR: { name: 'Tirupati International Airport', city: 'Tirupati', terminal: '1', lat: 13.63, lon: 79.54 },
	CCU: { name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata', terminal: '2', lat: 22.65, lon: 88.45 },
	VTZ: { name: 'Visakhapatnam International Airport', city: 'Visakhapatnam', terminal: '1', lat: 17.72, lon: 83.22 },
	COK: { name: 'Cochin International Airport', city: 'Kochi', terminal: '1', lat: 10.15, lon: 76.4 },
	PNQ: { name: 'Pune Airport', city: 'Pune', terminal: '1', lat: 18.58, lon: 73.92 },
	AMD: { name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad', terminal: '1', lat: 23.07, lon: 72.63 },
	GOI: { name: 'Dabolim Airport', city: 'Goa', terminal: '1', lat: 15.38, lon: 73.83 },
	JAI: { name: 'Jaipur International Airport', city: 'Jaipur', terminal: '2', lat: 26.82, lon: 75.81 },
	IXM: { name: 'Madurai Airport', city: 'Madurai', terminal: '1', lat: 9.83, lon: 78.09 },
	TRZ: { name: 'Tiruchirappalli International Airport', city: 'Tiruchirappalli', terminal: '1', lat: 10.77, lon: 78.71 },
	TRV: { name: 'Thiruvananthapuram International Airport', city: 'Thiruvananthapuram', terminal: '2', lat: 8.48, lon: 76.92 },
	VGA: { name: 'Vijayawada International Airport', city: 'Vijayawada', terminal: '1', lat: 16.53, lon: 80.8 },
	LKO: { name: 'Chaudhary Charan Singh International Airport', city: 'Lucknow', terminal: '3', lat: 26.76, lon: 80.89 },
	VNS: { name: 'Lal Bahadur Shastri International Airport', city: 'Varanasi', terminal: '1', lat: 25.45, lon: 82.86 },
};

const AIRLINES = [
	{ code: '6E', name: 'IndiGo', lcc: true, craft: '320', fareClass: 'R' },
	{ code: 'AI', name: 'Air India', lcc: false, craft: '32N', fareClass: 'T' },
	{ code: 'QP', name: 'Akasa Air', lcc: true, craft: '7M8', fareClass: 'O' },
	{ code: 'IX', name: 'Air India Express', lcc: true, craft: '7M8', fareClass: 'KC' },
	{ code: 'SG', name: 'SpiceJet', lcc: true, craft: '737', fareClass: 'S' },
];

// Departure slots (minutes after midnight) and a fare multiplier for each option.
const OPTIONS = [
	{ dep: 6 * 60 + 10, airline: 0, factor: 1.0 },
	{ dep: 8 * 60 + 45, airline: 1, factor: 1.18 },
	{ dep: 11 * 60 + 30, airline: 2, factor: 0.92 },
	{ dep: 14 * 60 + 20, airline: 3, factor: 0.87 },
	{ dep: 17 * 60 + 55, airline: 0, factor: 1.09 },
	{ dep: 20 * 60 + 40, airline: 4, factor: 0.95 },
	{ dep: 7 * 60 + 35, airline: 1, factor: 1.05, viaHub: true },
];

const HUBS = ['HYD', 'BLR', 'MAA', 'BOM', 'DEL'];

const pad = (n) => String(n).padStart(2, '0');

function airportInfo(code) {
	const known = AIRPORTS[code];
	return known || { name: `${code} Airport`, city: code, terminal: '1', lat: null, lon: null };
}

function distanceKm(a, b) {
	const A = airportInfo(a);
	const B = airportInfo(b);
	if (A.lat == null || B.lat == null) {
		// Unknown airport: stable pseudo-distance from the codes.
		const h = crypto.createHash('md5').update(`${a}${b}`).digest()[0];
		return 500 + h * 5;
	}
	const toRad = (d) => (d * Math.PI) / 180;
	const dLat = toRad(B.lat - A.lat);
	const dLon = toRad(B.lon - A.lon);
	const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(A.lat)) * Math.cos(toRad(B.lat)) * Math.sin(dLon / 2) ** 2;
	return Math.max(120, 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
}

// Block time in minutes for a direct hop.
const flightMinutes = (from, to) => Math.round((distanceKm(from, to) / 780) * 60 + 30);

function toIsoLocal(date, minutes) {
	const d = new Date(`${date}T00:00:00Z`);
	d.setUTCMinutes(d.getUTCMinutes() + minutes);
	return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(
		d.getUTCMinutes()
	)}:00`;
}

function flightNumber(airline, from, to, option, legIndex) {
	const h = crypto.createHash('md5').update(`${airline.code}${from}${to}${option}${legIndex}`).digest();
	return String(100 + ((h[0] * 256 + h[1]) % 8800));
}

function buildSegment({ airline, from, to, depIso, arrIso, duration, tripIndicator, segmentIndicator, number, cabinClass }) {
	const origin = airportInfo(from);
	const destination = airportInfo(to);
	return {
		Baggage: '15 KG',
		CabinBaggage: '7 KG',
		CabinClass: cabinClass,
		SupplierFareClass: 'Publish',
		TripIndicator: tripIndicator,
		SegmentIndicator: segmentIndicator,
		Airline: {
			AirlineCode: airline.code,
			AirlineName: airline.name,
			FlightNumber: number,
			FareClass: airline.fareClass,
			OperatingCarrier: '',
		},
		NoOfSeatAvailable: 9,
		Origin: {
			Airport: {
				AirportCode: from,
				AirportName: origin.name,
				Terminal: origin.terminal,
				CityCode: from,
				CityName: origin.city,
				CountryCode: 'IN',
				CountryName: 'India',
			},
			DepTime: depIso,
		},
		Destination: {
			Airport: {
				AirportCode: to,
				AirportName: destination.name,
				Terminal: destination.terminal,
				CityCode: to,
				CityName: destination.city,
				CountryCode: 'IN',
				CountryName: 'India',
			},
			ArrTime: arrIso,
		},
		Duration: duration,
		GroundTime: 0,
		Mile: 0,
		StopOver: false,
		FlightInfoIndex: String(segmentIndicator),
		StopPoint: '',
		StopPointArrivalTime: '0001-01-01T00:00:00',
		StopPointDepartureTime: '0001-01-01T00:00:00',
		Craft: airline.craft,
		Remark: null,
		IsETicketEligible: true,
		FlightStatus: 'Confirmed',
		Status: '',
		FareClassification: { Color: 'rgb(255,213,128)', Type: 'Regular' },
	};
}

function fareFor({ from, to, factor, adult, child, infant, cabin }) {
	const cabinFactor = Number(cabin) === 4 || Number(cabin) === 6 ? 2.8 : 1;
	const adultBase = Math.round((1800 + distanceKm(from, to) * 2.6) * factor * cabinFactor);
	const adultTax = Math.round(adultBase * 0.16 + 420);
	const childBase = Math.round(adultBase * 0.75);
	const childTax = Math.round(childBase * 0.16 + 420);
	const infantBase = 1250;
	const infantTax = 250;

	const breakdown = [];
	const add = (type, count, base, tax) => {
		if (count > 0) {
			breakdown.push({
				Currency: 'INR',
				PassengerType: type,
				PassengerCount: count,
				BaseFare: base * count,
				Tax: tax * count,
				TransactionFee: 0,
				YQTax: Math.round(base * 0.05) * count,
				AdditionalTxnFeeOfrd: 0,
				AdditionalTxnFeePub: 0,
				PGCharge: 0,
				SupplierReissueCharges: 0,
			});
		}
	};
	add(1, adult, adultBase, adultTax);
	add(2, child, childBase, childTax);
	add(3, infant, infantBase, infantTax);

	const baseFare = breakdown.reduce((s, b) => s + b.BaseFare, 0);
	const tax = breakdown.reduce((s, b) => s + b.Tax, 0);
	const yqTax = breakdown.reduce((s, b) => s + b.YQTax, 0);
	const fare = {
		Currency: 'INR',
		BaseFare: baseFare,
		Tax: tax,
		TaxBreakup: [
			{ key: 'K3', value: Math.round(tax * 0.3) },
			{ key: 'YQTax', value: yqTax },
			{ key: 'OtherTaxes', value: tax - Math.round(tax * 0.3) - yqTax },
		],
		YQTax: yqTax,
		AdditionalTxnFeeOfrd: 0,
		AdditionalTxnFeePub: 0,
		PGCharge: 0,
		OtherCharges: 0,
		ChargeBU: [],
		Discount: 0,
		PublishedFare: baseFare + tax,
		CommissionEarned: 0,
		PLBEarned: 0,
		IncentiveEarned: 0,
		OfferedFare: baseFare + tax,
		TdsOnCommission: 0,
		TdsOnPLB: 0,
		TdsOnIncentive: 0,
		ServiceFee: 0,
		TotalBaggageCharges: 0,
		TotalMealCharges: 0,
		TotalSeatCharges: 0,
		TotalSpecialServiceCharges: 0,
	};
	return { fare, breakdown };
}

function encodeIndex(parts) {
	return `DEMO~${Buffer.from(JSON.stringify(parts)).toString('base64')}`;
}

function decodeIndex(resultIndex) {
	if (typeof resultIndex !== 'string' || !resultIndex.startsWith('DEMO~')) return null;
	try {
		return JSON.parse(Buffer.from(resultIndex.slice(5), 'base64').toString('utf8'));
	} catch {
		return null;
	}
}

// Builds one TBO-style result (a priced itinerary) for a leg + option.
function buildResult({ leg, option, from, to, date, adult, child, infant, cabin }) {
	const opt = OPTIONS[option];
	const airline = AIRLINES[opt.airline];
	const cabinClass = Number(cabin) === 4 || Number(cabin) === 6 ? 4 : 2;
	const tripIndicator = leg + 1;

	const hub = opt.viaHub ? HUBS.find((h) => h !== from && h !== to) : null;
	const hops = hub ? [[from, hub], [hub, to]] : [[from, to]];

	let clock = opt.dep;
	const segments = hops.map(([a, b], i) => {
		const duration = flightMinutes(a, b);
		const depIso = toIsoLocal(date, clock);
		const arrIso = toIsoLocal(date, clock + duration);
		clock += duration + 85; // layover before the next hop
		return buildSegment({
			airline,
			from: a,
			to: b,
			depIso,
			arrIso,
			duration,
			tripIndicator,
			segmentIndicator: i + 1,
			number: flightNumber(airline, a, b, option, leg),
			cabinClass,
		});
	});

	const { fare, breakdown } = fareFor({ from, to, factor: opt.factor * (hub ? 0.9 : 1), adult, child, infant, cabin });
	const resultIndex = encodeIndex({ leg, option, from, to, date, adult, child, infant, cabin });

	return {
		ResultIndex: resultIndex,
		Source: 6,
		IsLCC: airline.lcc,
		IsRefundable: true,
		IsPanRequiredAtBook: false,
		IsPanRequiredAtTicket: false,
		IsPassportRequiredAtBook: false,
		IsPassportRequiredAtTicket: false,
		GSTAllowed: true,
		IsCouponAppilcable: true,
		IsGSTMandatory: false,
		AirlineRemark: 'Demo fare — no real booking is made.',
		IsPassportFullDetailRequiredAtBook: false,
		ResultFareType: 'RegularFare',
		Fare: fare,
		FareBreakdown: breakdown,
		Segments: [segments],
		LastTicketDate: '',
		TicketAdvisory: null,
		FareRules: [
			{
				Origin: from,
				Destination: to,
				Airline: airline.code,
				FareBasisCode: `${airline.fareClass}DEMO${option}`,
				FareRuleDetail: '',
				FareRestriction: '',
			},
		],
		AirlineCode: airline.code,
		ValidatingAirline: airline.code,
		FareClassification: { Color: 'rgb(255,213,128)', Type: 'Regular' },
		MiniFareRules: [
			[
				{ JourneyPoints: `${from}-${to}`, Type: 'Reissue', From: '4', To: '', Unit: 'HOURS', Details: 'INR 2999' },
				{ JourneyPoints: `${from}-${to}`, Type: 'Cancellation', From: '4', To: '', Unit: 'HOURS', Details: 'INR 3499' },
			],
		],
	};
}

function resultFromIndex(resultIndex) {
	const parts = decodeIndex(resultIndex);
	if (!parts || !OPTIONS[parts.option]) return null;
	return buildResult(parts);
}

const newTraceId = () => `DEMO-${crypto.randomUUID()}`;

function search(payload) {
	const adult = Number(payload.AdultCount) || 1;
	const child = Number(payload.ChildCount) || 0;
	const infant = Number(payload.InfantCount) || 0;
	const legs = (payload.Segments || []).slice(0, payload.JourneyType === 2 ? 2 : 1);
	const results = legs.map((segment, leg) => {
		const from = String(segment.Origin || '').toUpperCase();
		const to = String(segment.Destination || '').toUpperCase();
		const date = String(segment.PreferredDepartureTime || '').slice(0, 10);
		if (!from || !to || from === to || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
		return OPTIONS.map((opt, option) => ({ opt, option }))
			.filter(({ opt }) => !(payload.DirectFlight && opt.viaHub))
			.map(({ option }) =>
				buildResult({ leg, option, from, to, date, adult, child, infant, cabin: segment.FlightCabinClass })
			);
	});

	if (results.every((r) => r.length === 0)) {
		return {
			Response: {
				ResponseStatus: 2,
				Error: { ErrorCode: 25, ErrorMessage: 'No Result Found' },
				TraceId: newTraceId(),
				Results: [],
			},
		};
	}
	return {
		Response: {
			ResponseStatus: 1,
			Error: { ErrorCode: 0, ErrorMessage: '' },
			TraceId: newTraceId(),
			Origin: legs[0]?.Origin,
			Destination: legs[0]?.Destination,
			Results: results,
		},
	};
}

const notFound = (traceId) => ({
	Response: {
		ResponseStatus: 3,
		Error: { ErrorCode: 6, ErrorMessage: 'This fare is no longer available. Please search again.' },
		TraceId: traceId,
	},
});

function fareRuleText() {
	// Laid out so the website's fare-rule parser (Review.jsx) can read it.
	return [
		'Regular Fare',
		'<br/>Seats, Meals & More',
		'<br/>- Seat Selection: Free standard seat selection',
		'<br/>- Chargeable Seats: Extra legroom seats from ₹ 499.',
		'<br/>- Meal Service: Complimentary snack and water on board.',
		'<br/>- Priority check-in available at the airport.',
		// "Baggage Conditions" must be followed directly by whitespace and the check-in line.
		'<br/>Baggage Conditions',
		'Check-in Baggage Allowance: 15 kg per passenger (1 piece).',
		'<br/>Hand Baggage Allowance: 7 Kg per passenger.',
		'<br/>Change Fee',
		'<br/>Domestic Change Fee: 2999 INR per passenger per sector, plus any fare difference.',
		'<br/>Domestic Cancellation Fee: 3499 INR per passenger per sector.',
		'<br/>Cancel Fee: charged up to 4 hours before departure; no refund after that.',
		'<br/>Date Change fee starts at ₹ 2,999 and Cancellation fee starts at ₹ 3,499.',
		'<br/><b>Note:</b> This is a demo fare. No real ticket is issued.',
	].join('\r\n');
}

function fareRule(payload) {
	const result = resultFromIndex(payload.ResultIndex);
	if (!result) return notFound(payload.TraceId);
	const segments = result.Segments[0];
	return {
		Response: {
			ResponseStatus: 1,
			Error: { ErrorCode: 0, ErrorMessage: '' },
			TraceId: payload.TraceId,
			FareRules: [
				{
					Airline: result.AirlineCode,
					DepartureTime: segments[0].Origin.DepTime,
					Origin: segments[0].Origin.Airport.AirportCode,
					Destination: segments[segments.length - 1].Destination.Airport.AirportCode,
					FareBasisCode: result.FareRules[0].FareBasisCode,
					FareInclusions: ['Cabin Baggage Included', 'Check-In baggage Included', 'Cancellation fees apply'],
					FareRestriction: null,
					FareRuleDetail: fareRuleText(),
				},
			],
		},
	};
}

function fareQuote(payload) {
	const result = resultFromIndex(payload.ResultIndex);
	if (!result) return notFound(payload.TraceId);
	return {
		Response: {
			Error: { ErrorCode: 0, ErrorMessage: '' },
			FlightDetailChangeInfo: null,
			IsPriceChanged: false,
			ItineraryChangeList: [],
			ResponseStatus: 1,
			Results: { ...result, FareInclusions: [], IsBookableIfSeatNotAvailable: false, IsFreeMealAvailable: false },
			TraceId: payload.TraceId,
		},
	};
}

const pnrFrom = (seed) =>
	crypto.createHash('md5').update(String(seed)).digest('hex').replace(/[^A-Z0-9]/gi, '').slice(0, 6).toUpperCase();

function itinerary(payload, result, bookingId, pnr) {
	const now = new Date().toISOString().slice(0, 19);
	const passengers = (payload.Passengers || []).map((pax, i) => {
		const paxFare = pax.Fare || {};
		const total = (paxFare.BaseFare || 0) + (paxFare.Tax || 0) + (paxFare.YQTax || 0);
		return {
			...pax,
			PaxId: bookingId * 10 + i + 1,
			Ticket: {
				TicketId: bookingId * 10 + i + 1,
				TicketNumber: `DEMO${String(bookingId).slice(-6)}${i + 1}`,
				IssueDate: now,
				Status: 'OK',
			},
			Fare: { ...paxFare, PublishedFare: total, OfferedFare: total },
			SegmentAdditionalInfo: [{ FareBasis: result.FareRules[0].FareBasisCode, Baggage: '15 KG', Meal: '', Seat: '' }],
		};
	});
	const invoiceAmount = passengers.reduce((s, p) => s + (p.Fare.PublishedFare || 0), 0) || result.Fare.PublishedFare;
	return {
		IsLCC: result.IsLCC,
		PNR: pnr,
		BookingId: bookingId,
		Origin: result.FareRules[0].Origin,
		Destination: result.FareRules[0].Destination,
		AirlineCode: result.AirlineCode,
		ValidatingAirlineCode: result.AirlineCode,
		Fare: result.Fare,
		Invoice: [{ InvoiceId: bookingId, InvoiceNo: `DEMO/${bookingId}`, InvoiceAmount: invoiceAmount, InvoiceCreatedOn: now }],
		Segments: result.Segments[0],
		Passenger: passengers,
	};
}

let bookingCounter = 0;

function ticketResponse(payload) {
	const result = resultFromIndex(payload.ResultIndex);
	if (!result) return notFound(payload.TraceId);
	bookingCounter = (bookingCounter + 1) % 100;
	// Unique per booking, even for onward + return tickets issued together.
	const bookingId = Number(String(Date.now()).slice(-7)) * 100 + bookingCounter;
	const pnr = pnrFrom(`${payload.TraceId}${payload.ResultIndex}${bookingId}`);
	return {
		Response: {
			ResponseStatus: 1,
			Error: { ErrorCode: 0, ErrorMessage: '' },
			TraceId: payload.TraceId,
			Response: {
				BookingId: bookingId,
				PNR: pnr,
				SSRDenied: false,
				IsPriceChanged: false,
				IsTimeChanged: false,
				TicketStatus: 1,
				Message: 'Demo booking confirmed',
				FlightItinerary: itinerary(payload, result, bookingId, pnr),
			},
		},
	};
}

// Held (non-LCC) bookings remember their itinerary so the later Ticket call can use it.
const heldBookings = new Map();

function book(payload) {
	const response = ticketResponse(payload);
	if (response.Response.ResponseStatus === 1) {
		heldBookings.set(response.Response.Response.BookingId, payload);
	}
	return response;
}

function ticket(payload) {
	if (payload.BookingId) {
		const held = heldBookings.get(Number(payload.BookingId));
		if (!held) return notFound(payload.TraceId);
		const response = ticketResponse(held);
		response.Response.Response.BookingId = Number(payload.BookingId);
		response.Response.Response.PNR = payload.PNR || response.Response.Response.PNR;
		return response;
	}
	return ticketResponse(payload);
}

function bookingDetails(payload) {
	return {
		Response: {
			ResponseStatus: 1,
			Error: { ErrorCode: 0, ErrorMessage: '' },
			TraceId: payload.TraceId || newTraceId(),
			Results: {
				BookingStatus: 'Ticketed',
				PNR: payload.PNR || pnrFrom(payload.BookingId || Date.now()),
				Passengers: [],
				Segments: [],
			},
		},
	};
}

// Routes a TBO API URL + payload to the matching demo handler.
function handle(url, payload) {
	const endpoint = String(url).split('/').pop();
	switch (endpoint) {
		case 'Search':
			return search(payload);
		case 'FareRule':
			return fareRule(payload);
		case 'FareQuote':
			return fareQuote(payload);
		case 'Book':
			return book(payload);
		case 'Ticket':
			return ticket(payload);
		case 'GetBookingDetails':
			return bookingDetails(payload);
		default:
			return { Response: { ResponseStatus: 2, Error: { ErrorCode: 1, ErrorMessage: `Demo mode: ${endpoint} is not supported` } } };
	}
}

module.exports = { handle, AIRPORTS };
