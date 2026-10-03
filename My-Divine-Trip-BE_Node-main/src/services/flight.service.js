const httpStatus = require('http-status');
const axios = require('axios');
const { getOffset } = require('../utils/query.js');
const ApiError = require('../utils/ApiError.js');
const config = require('../config/config.js');
const db = require('../db/models/index.js');
const { Sequelize } = require('../db/models/index.js');
const getApiToken = require('../utils/flightApiKey.js');
const { tboPost } = require('../demo/tboClient.js');
const jwt = require('jsonwebtoken');

// The website sends its login token as "Basic <jwt>" (or "Bearer <jwt>").
// Returns the signed-in user's id, or 0 for a guest booking.
function getUserIdFromRequest(req) {
  if (req?.user?.userId) return req.user.userId;
  const token = req?.headers?.authorization?.split(' ')[1];
  if (!token) return 0;
  try {
    return jwt.verify(token, config.jwt.secret).userId || 0;
  } catch {
    return 0;
  }
}
const {
  capitalizeCity,
  formatTime,
} = require('../utils/constCustomFunction.js');
const _ = require('lodash');

const FARE_TYPES = {
  Regular: 2,
  Student: 3,
  ArmedForce: 4,
  SeniorCitizen: 5,
};
async function getFlight(req) {
  const {
    flyingFrom,
    flyingTo,
    fromCityDepartureTime,
    ArrivalAtToCity,
    oneWay,
    fromDate,
    retrunDate,
    adult,
    child,
    infant,
    journeyType,
  } = req.query;
  let whereClause = {};
  if (!apiKey) {
    await getApiToken();
  }
  const apiUrl =
    'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Search';

  const payload = {
    EndUserIp: '3.109.160.75',
    TokenId: await getApiToken(), // '7edd8a62-340b-4f10-9373-e29650d6437f',
    AdultCount: adult,
    ChildCount: child,
    InfantCount: infant,
    DirectFlight: false,
    OneStopFlight: false,
    JourneyType: journeyType,
    PreferredAirlines: null,
    Segments: [
      {
        Origin: flyingFrom,
        Destination: flyingTo,
        FlightCabinClass: 1,
        PreferredDepartureTime: '2024-10-13T08:00:00',
        PreferredArrivalTime: '2024-10-14T14:00:00',
      },
    ],
  };

  let checkForLastDoc = await db.flightApiResponse.findOne({
    order: [['id', 'DESC']],
  });
  let searchNumber = 0;

  if (checkForLastDoc) {
    searchNumber = checkForLastDoc.searchNumber + 1;
  }

  let bulkData = [];
  await axios
    .post(apiUrl, payload, {
      headers: {
        'Accept-Encoding': 'gzip, deflate',
      },
    })
    .then((response) => {
      console.log('Response ============>>>>>>>>>>>>>');
      console.log(JSON.stringify(response.data.Response));
      let traceId = response.data.Response.TraceId;
      let origin = response.data.Response.Origin;
      let destination = response.data.Response.Destination;
      for (
        let index = 0;
        index < response.data.Response.Results[0].length;
        index++
      ) {
        const element = response.data.Response.Results[0][index];
        let obj = {};
        obj.TraceId = traceId;
        obj.searchNumber = searchNumber;
        obj.Origin = origin;
        obj.Destination = destination;
        obj.IsLcc = element.IsLCC;
        obj.ResultIndex = element.ResultIndex;
        obj.ResultFareType = element.ResultFareType;
        obj.Fare = element.Fare;
        obj.FareBreakdown = element.FareBreakdown;
        obj.Segments = element.Segments;
        obj.FareRules = element.FareRules;
        obj.ValidatingAirline = element.ValidatingAirline;
        obj.AirlineCode = element.AirlineCode;
        obj.FareClassification = element.FareClassification;
        bulkData.push(obj);
      }
    })
    .catch((error) => {
      console.error('Error:', error);
    });

  await db.flightApiResponse.bulkCreate(bulkData, {
    returning: false, // This ensures the inserted records are returned
  });

  let results = await db.flightApiResponse.findAll({
    where: {
      searchNumber: searchNumber,
    },
  });
  let result = results.map((result) => {
    const segment = result.Segments[0][0]; // Getting the first segment
    const id = result.id;
    const airlineCode = segment.Airline.AirlineCode;
    const depTime = formatTime(segment.Origin.DepTime);
    const arrTime = formatTime(segment.Destination.ArrTime);
    const originAirport = segment.Origin.Airport.AirportName;
    const originCity = capitalizeCity(segment.Origin.Airport.CityName);
    const destinationAirport = segment.Destination.Airport.AirportName;
    const destinationCity = capitalizeCity(
      segment.Destination.Airport.CityName
    );
    const journeyDuration = segment.Duration;
    const CabinBaggage = segment.CabinBaggage;
    const Baggage = segment.Baggage;

    const Airline = segment.Airline;
    const Origin = segment.Origin;
    const Destination = segment.Destination;

    console.log(`Airline Code: ${airlineCode}`);
    console.log(`Departure: ${depTime} from ${originAirport}, ${originCity}`);
    console.log(
      `Arrival: ${arrTime} at ${destinationAirport}, ${destinationCity}`
    );
    console.log(`Journey Duration: ${journeyDuration} minutes`);

    let adultFare = 0;
    let childFare = 0;
    let infantFare = 0;

    result.FareBreakdown.forEach((fare) => {
      const totalFare = fare.BaseFare + fare.Tax;

      switch (fare.PassengerType) {
        case 1: // Adult
          adultFare += totalFare;
          break;
        case 2: // Child
          childFare += totalFare;
          break;
        case 3: // Infant
          infantFare += totalFare;
          break;
      }
    });

    console.log(`Total Fare for Adults: ${adultFare} INR`);
    console.log(`Total Fare for Children: ${childFare} INR`);
    console.log(`Total Fare for Infants: ${infantFare} INR`);
    let res = {};
    res.adultFare = adultFare;
    res.childFare = childFare;
    res.infantFare = infantFare;
    res.airlineCode = airlineCode;
    res.depTime = depTime;
    res.originAirport = originAirport;
    res.originCity = originCity;
    res.arrTime = arrTime;
    res.destinationAirport = destinationAirport;
    res.destinationCity = destinationCity;
    res.journeyDuration = journeyDuration;
    res.id = id;
    res.cabinBaggage = CabinBaggage;
    res.baggage = Baggage;
    res.depTime = depTime;
    res.originAirport = originAirport;
    res.originCity = originCity;
    res.arrTime = arrTime;
    res.destinationAirport = destinationAirport;
    res.destinationCity = destinationCity;
    res.journeyDuration = journeyDuration;
    res.airlineCode = airlineCode;
    res.Airline = Airline;
    res.Destination = Destination;
    res.Origin = Origin;
    return res;
  });

  return result;
}

// async function searchFlight(req) {
//   const {
//     flyingFrom,
//     flyingTo,
//     fromDate,
//     returnDate,
//     adult,
//     child,
//     infant,
//     journeyType,
//     cabinClass,
//     preferredDepartureTimeMorning,
//     preferredArrivalTimeAfternoon,
// 	preferredAirlines,
//     directFlight,
// 	oneStopFlight
//   } = req.body;

//   // Construct dynamic segments
//   const segments = [
//     {
//       Origin: flyingFrom,
//       Destination: flyingTo,
//       FlightCabinClass: parseInt(cabinClass, 10) || 1, // Dynamic Cabin Class
//       PreferredDepartureTime: `${fromDate}T${preferredDepartureTimeMorning || '08:00:00'}`,
//       PreferredArrivalTime: `${fromDate}T${preferredArrivalTimeAfternoon || '14:00:00'}`,
//     },
//   ];

//   // Add return segment if journey type is round trip
//   if (journeyType === '2') {
//     segments.push({
//       Origin: flyingTo,
//       Destination: flyingFrom,
//       FlightCabinClass: parseInt(cabinClass, 10) || 1, // Dynamic Cabin Class
//       PreferredDepartureTime: `${returnDate}T${preferredDepartureTimeMorning || '08:00:00'}`,
//       PreferredArrivalTime: `${returnDate}T${preferredArrivalTimeAfternoon || '14:00:00'}`,
//     });
//   }

// 	const tokenId = await getApiToken();
// 	console.log(tokenId,"llllllllllllqqq``llllllll")
// 	console.log(req.headers['x-forwarded-for'],"llllllllllllqqq``llllllll")
// 	console.log(req.ip,"llllllllllllqqq``llllllll")

//   const payload = {
//     EndUserIp: "3.109.160.75",
//     // EndUserIp: req.socket.remoteAddress || req.headers['x-forwarded-for']  || req.ip || "3.109.160.75",
//     TokenId: tokenId,
//     AdultCount: parseInt(adult, 10) || 0,
//     ChildCount: parseInt(child, 10) || 0,
//     InfantCount: parseInt(infant, 10) || 0,
//     DirectFlight: directFlight || false,
//     OneStopFlight: oneStopFlight || false,
//     JourneyType: parseInt(journeyType, 10), // '1' or '2'
//     PreferredAirlines:  null,
//     Segments: segments,
//   };

//   try {

//     // Call the flight API
// 	console.log(payload)
//     const response = await axios.post(
//       'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Search',
//       payload
//     );
// 	console.log(response.data.Error, "response")
// 	console.log(response.data.Response, "response")
//     const { Results, TraceId } = response.data.Response;

//     if (!Results || Results.length === 0) {
//       return { message: 'No flights found' };
//     }

//     // Generate unique search number
//     const lastRecord = await db.flightApiResponse.findOne({ order: [['id', 'DESC']] });
//     const searchNumber = lastRecord ? lastRecord.searchNumber + 1 : 1;

//     // Prepare response data
// 	const formattedResults = Results[0].map(flight => {
// 		let adultFare = 0;
// 		let childFare = 0;
// 		let infantFare = 0;

// 		// Calculate individual fare types
// 		flight.FareBreakdown.forEach(fare => {
// 		  const totalFare = fare.BaseFare + fare.Tax;

// 		  switch (fare.PassengerType) {
// 			case 1: // Adult
// 			  adultFare += totalFare;
// 			  break;
// 			case 2: // Child
// 			  childFare += totalFare;
// 			  break;
// 			case 3: // Infant
// 			  infantFare += totalFare;
// 			  break;
// 		  }
// 		});

// 		// Calculate total fare
// 		const totalFare = adultFare + childFare + infantFare;

// 		return {
// 		  flightNumber: flight.Segments[0][0].Airline.FlightNumber,
// 		  airlineName: flight.Segments[0][0].Airline.AirlineName,
// 		  airlineCode: flight.Segments[0][0].Airline.AirlineCode,
// 		  isLCC: flight.IsLCC,
// 		  validatingAirline: flight.ValidatingAirline,
// 		  totalFare, // Total calculated fare
// 		  adultFare, // Adult fare
// 		  childFare, // Child fare
// 		  infantFare, // Infant fare
// 		  duration: flight.Segments[0][0].Duration,
// 		  oneWayTrip: {
// 			origin: flight.Segments[0][0].Origin.Airport.CityName,
// 			destination: flight.Segments[0][0].Destination.Airport.CityName,
// 			departureTime: flight.Segments[0][0].Origin.DepTime,
// 			arrivalTime: flight.Segments[0][0].Destination.ArrTime,
// 		  },
// 		  returnTrip: journeyType === '2' && flight.Segments[1] ? {
// 			origin: flight.Segments[1][0].Origin.Airport.CityName,
// 			destination: flight.Segments[1][0].Destination.Airport.CityName,
// 			departureTime: flight.Segments[1][0].Origin.DepTime,
// 			arrivalTime: flight.Segments[1][0].Destination.ArrTime,
// 		  } : null,
// 		};
// 	  });

//     // Save data to database
//     await db.flightApiResponse.create({
//       searchNumber,
//       traceId: TraceId,
//       isReturnTrip: journeyType === '2', // Save isReturnTrip as top-level key
//       segments, // Store segments as an array
//       results: Results[0], // Raw API results if needed later
//       fareDetails: Results[0].map(flight => flight.Fare), // Store fare details
//     });

//     return formattedResults;
//   } catch (error) {
//     console.error('Error fetching flights:', error.message);
//     throw error;
//   }
// }

// async function searchFlight(req) {
// 	const {
// 		flyingFrom,
// 		flyingTo,
// 		fromDate,
// 		returnDate,
// 		adult,
// 		child,
// 		infant,
// 		journeyType,
// 		cabinClass,
// 		preferredDepartureTimeMorning,
// 		preferredArrivalTimeAfternoon,
// 		preferredAirlines,
// 		directFlight,
// 		oneStopFlight,
// 	} = req.body;

// 	if (req.body.fareType === 'Student' && !req.body.studentId) {
// 		throw new Error('Student ID is required for Student Fare.');
// 	  }
// 	  if (req.body.fareType === 'SeniorCitizen' && !req.body.seniorCitizenId) {
// 		throw new Error('Senior Citizen ID is required for Senior Citizen Fare.');
// 	  }

// 	const segments = [
// 		{
// 			Origin: flyingFrom,
// 			Destination: flyingTo,
// 			FlightCabinClass: parseInt(cabinClass, 10) || 1,
// 			PreferredDepartureTime: `${fromDate}T${preferredDepartureTimeMorning || '08:00:00'}`,
// 			PreferredArrivalTime: `${fromDate}T${preferredArrivalTimeAfternoon || '14:00:00'}`,
// 		},
// 	];

// 	if (journeyType === '2') {
// 		segments.push({
// 			Origin: flyingTo,
// 			Destination: flyingFrom,
// 			FlightCabinClass: parseInt(cabinClass, 10) || 1,
// 			PreferredDepartureTime: `${returnDate}T${preferredDepartureTimeMorning || '08:00:00'}`,
// 			PreferredArrivalTime: `${returnDate}T${preferredArrivalTimeAfternoon || '14:00:00'}`,
// 		});
// 	}

// 	const payload = {
// 		EndUserIp: req.headers['x-forwarded-for'] || req.ip || '3.109.160.75',
// 		TokenId: await getApiToken(),
// 		AdultCount: parseInt(adult, 10) || 0,
// 		ChildCount: parseInt(child, 10) || 0,
// 		InfantCount: parseInt(infant, 10) || 0,
// 		DirectFlight: directFlight || false,
// 		OneStopFlight: oneStopFlight || false,
// 		JourneyType: parseInt(journeyType, 10),
// 		PreferredAirlines: preferredAirlines || null,
// 		Segments: segments,
// 		ResultFareType: FARE_TYPES[req.body.fareType] || FARE_TYPES.Regular
// 	};
// 	console.log(payload);

// 	try {
// 		const response = await axios.post(
// 			'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Search',
// 			payload
// 		);

// 		const { Results, TraceId } = response.data.Response;

// 		if (!Results || Results.length === 0) {
// 			return { message: 'No flights found' };
// 		}

// 		const lastRecord = await db.flightApiResponse.findOne({ order: [['id', 'DESC']] });
// 		const searchNumber = lastRecord ? lastRecord.searchNumber + 1 : 1;

// 		const structuredResults = {
// 			onward: [],
// 			return: [],
// 		};

// 		Results.forEach((result, index) => {
// 			const isReturnTrip = index === 1;

// 			const trips = result.map((flight) => {
// 				let adultFare = 0,
// 					childFare = 0,
// 					infantFare = 0;

// 				flight.FareBreakdown.forEach((fare) => {
// 					const totalFare = fare.BaseFare + fare.Tax;
// 					if (fare.PassengerType === 1) adultFare += totalFare;
// 					else if (fare.PassengerType === 2) childFare += totalFare;
// 					else if (fare.PassengerType === 3) infantFare += totalFare;
// 				});

// 				const totalFare = adultFare + childFare + infantFare;

// 				return {
// 					searchNumber,
// 					traceId: TraceId,
// 					isReturnTrip,
// 					segments: flight.Segments,
// 					fareDetails: flight.Fare,
// 					flightNumber: flight.Segments[0][0].Airline.FlightNumber,
// 					airlineName: flight.Segments[0][0].Airline.AirlineName,
// 					airlineCode: flight.Segments[0][0].Airline.AirlineCode,
// 					isLCC: flight.IsLCC,
// 					journeyType: journeyType,
// 					ResultIndex: flight.ResultIndex,
// 					validatingAirline: flight.ValidatingAirline,
// 					duration: flight.Segments[0][0].Duration,
// 					tripDetails: {
// 						origin: flight.Segments[0][0].Origin.Airport.CityName,
// 						destination: flight.Segments[0][0].Destination.Airport.CityName,
// 						departureTime: flight.Segments[0][0].Origin.DepTime,
// 						arrivalTime: flight.Segments[0][0].Destination.ArrTime,
// 					},
// 					totalFare,
// 					adultFare,
// 					childFare,
// 					infantFare,
// 				};
// 			});

// 			if (isReturnTrip) {
// 				structuredResults.return.push(...trips);
// 			} else {
// 				structuredResults.onward.push(...trips);
// 			}
// 		});

// 		(async () => {
// 			try {
// 				await db.flightApiResponse.bulkCreate([...structuredResults.onward, ...structuredResults.return]);
// 			} catch (dbError) {
// 				console.error('Error saving data to the database:', dbError.message);
// 			}
// 		})();

// 		return structuredResults;
// 	} catch (error) {
// 		console.error('Error fetching flights:', error.message);
// 		throw error;
// 	}
// }

// const _ = require('lodash');

async function searchFlight(req) {
  const {
    flyingFrom,
    flyingTo,
    fromDate,
    returnDate,
    adult,
    child,
    infant,
    journeyType,
    cabinClass,
    preferredDepartureTimeMorning,
    preferredArrivalTimeAfternoon,
    preferredAirlines,
    directFlight,
    oneStopFlight,
    fareType,
    studentId,
    seniorCitizenId,
    armedForceId,
    minPrice,
    maxPrice,
    minDuration,
    maxDuration,
    sources,
  } = req.body;

  const FARE_TYPES = {
    Regular: 2,
    Student: 3,
    ArmedForce: 4,
    SeniorCitizen: 5,
  };

  const segments = [
    {
      Origin: flyingFrom,
      Destination: flyingTo,
      FlightCabinClass: parseInt(cabinClass, 10) || 1,
      PreferredDepartureTime: `${fromDate}T${
        preferredDepartureTimeMorning || '08:00:00'
      }`,
      PreferredArrivalTime: `${fromDate}T${
        preferredArrivalTimeAfternoon || '14:00:00'
      }`,
    },
  ];

  if (journeyType === '2') {
    segments.push({
      Origin: flyingTo,
      Destination: flyingFrom,
      FlightCabinClass: parseInt(cabinClass, 10) || 1,
      PreferredDepartureTime: `${returnDate}T${
        preferredDepartureTimeMorning || '08:00:00'
      }`,
      PreferredArrivalTime: `${returnDate}T${
        preferredArrivalTimeAfternoon || '14:00:00'
      }`,
    });
  }

  const payload = {
    EndUserIp: process.env.ENDUSERID || '3.109.160.75',
    TokenId: await getApiToken(),
    AdultCount: parseInt(adult, 10) || 0,
    ChildCount: parseInt(child, 10) || 0,
    InfantCount: parseInt(infant, 10) || 0,
    DirectFlight: directFlight || false,
    OneStopFlight: oneStopFlight || false,
    JourneyType: parseInt(journeyType, 10),
    PreferredAirlines: preferredAirlines || null,
    Segments: segments,
    Sources: sources || null,
    ResultFareType: FARE_TYPES[fareType] || FARE_TYPES.Regular,
    ...(fareType === 'Student' && studentId && { StudentId: studentId }),
    ...(fareType === 'SeniorCitizen' &&
      seniorCitizenId && { SeniorCitizenId: seniorCitizenId }),
    ...(fareType === 'ArmedForce' &&
      armedForceId && { ArmedForceId: armedForceId }),
  };
  // console.log(payload,"payload")

  try {
    const response = await tboPost(
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Search',
      payload,
      {
          headers: {
              'Accept-Encoding': 'gzip, deflate'
          }
      }
    );

    console.log('resposne =>> ', response.data.Response);
    const { Results, TraceId } = response.data.Response;
    if (!Results || Results.length === 0) {
      return { message: 'No flights found' };
    }

    const lastRecord = await db.flightApiResponse.findOne({
      order: [['id', 'DESC']],
    });
    const searchNumber = lastRecord ? lastRecord.searchNumber + 1 : 1;

    const structuredResults = {
      onward: [],
      return: [],
    };

    Results.forEach((result, index) => {
      const isReturnTrip = index === 1;

      const processedFlights = _.chain(result)
        .map((flight) => {
          const segmentsData = flight.Segments.flat();
          const multipleStops = segmentsData.length > 1;

          const stopsDetails = multipleStops
            ? segmentsData.map((segment) => ({
                origin: segment.Origin.Airport.CityName,
                destination: segment.Destination.Airport.CityName,
                departureTime: segment.Origin.DepTime,
                arrivalTime: segment.Destination.ArrTime,
                airlineName: segment.Airline.AirlineName,
                airlineCode: segment.Airline.AirlineCode,
                flightNumber: segment.Airline.FlightNumber,
              }))
            : [];

          const firstSegment = segmentsData[0];
          const lastSegment = segmentsData[segmentsData.length - 1];

          const tripDetails = {
            origin: firstSegment.Origin.Airport.CityName,
            destination: lastSegment.Destination.Airport.CityName,
            departureTime: firstSegment.Origin.DepTime,
            arrivalTime: lastSegment.Destination.ArrTime,
          };

          const fareBreakdown = _.reduce(
            flight.FareBreakdown,
            (acc, fare) => {
              const totalFare = fare.BaseFare + fare.Tax;
              if (fare.PassengerType === 1) acc.adultFare += totalFare;
              else if (fare.PassengerType === 2) acc.childFare += totalFare;
              else if (fare.PassengerType === 3) acc.infantFare += totalFare;
              return acc;
            },
            { adultFare: 0, childFare: 0, infantFare: 0 }
          );

          const totalFare =
            fareBreakdown.adultFare +
            fareBreakdown.childFare +
            fareBreakdown.infantFare;
          const duration = segmentsData.reduce(
            (sum, segment) => sum + segment.Duration,
            0
          );

          return {
            searchNumber,
            traceId: TraceId,
            isReturnTrip,
            segments: segmentsData,
            multipleStops,
            stopsDetails,
            tripDetails,
            fareDetails: flight.Fare,
            flightNumber: segmentsData
              .map((s) => s.Airline.FlightNumber)
              .join(', '),
            airlineName: segmentsData[0].Airline.AirlineName,
            airlineCode: segmentsData[0].Airline.AirlineCode,
            isLCC: flight.IsLCC,
            journeyType: journeyType,
            ResultIndex: flight.ResultIndex,
            validatingAirline: flight.ValidatingAirline,
            duration,
            totalFare,
            ...fareBreakdown,
          };
        })
        .filter((flight) => {
          if (minPrice && flight.totalFare < minPrice) return false;
          if (maxPrice && flight.totalFare > maxPrice) return false;
          if (minDuration && flight.duration < minDuration) return false;
          if (maxDuration && flight.duration > maxDuration) return false;
          return true;
        })
        .value();
      // console.log(...processedFlights)
      if (isReturnTrip) {
        structuredResults.return.push(...processedFlights);
      } else {
        structuredResults.onward.push(...processedFlights);
      }
    });

    await db.flightApiResponse.bulkCreate([
      ...structuredResults.onward,
      ...structuredResults.return,
    ]);
    //    console.log(structuredResults)
    return structuredResults;
  } catch (error) {
    console.error('Error fetching flights:', error.message);
    throw error;
  }
}

// async function searchFlight(req) {
//     try {
//         // Extract filter parameters from request
//         const {
//             minPrice,
//             maxPrice,
//             minDuration,
//             maxDuration,
//             ...searchParams
//         } = req.body;

//         // Call the original TBO API
//         const response = await axios.post(
//             'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Search',
//             searchParams
//         );

//         const { Results, TraceId } = response.data.Response;

//         if (!Results || Results.length === 0) {
//             return { message: 'No flights found' };
//         }

//         // Process and structure the results
//         const structuredResults = {
//             onward: [],
//             return: []
//         };

//         Results.forEach((result, index) => {
//             const isReturnTrip = index === 1;

//             // Process each flight with lodash
//             const processedFlights = _.chain(result)
//                 .map(flight => {
//                     // Calculate fares
//                     const fareBreakdown = _.reduce(flight.FareBreakdown, (acc, fare) => {
//                         const totalFare = fare.BaseFare + fare.Tax;
//                         switch(fare.PassengerType) {
//                             case 1: acc.adultFare += totalFare; break;
//                             case 2: acc.childFare += totalFare; break;
//                             case 3: acc.infantFare += totalFare; break;
//                         }
//                         return acc;
//                     }, { adultFare: 0, childFare: 0, infantFare: 0 });

//                     const totalFare = fareBreakdown.adultFare + fareBreakdown.childFare + fareBreakdown.infantFare;
//                     const duration = parseInt(flight.Segments[0][0].Duration);

//                     return {
//                         searchNumber: lastRecord ? lastRecord.searchNumber + 1 : 1,
//                         traceId: TraceId,
//                         isReturnTrip,
//                         segments: flight.Segments,
//                         fareDetails: flight.Fare,
//                         flightNumber: flight.Segments[0][0].Airline.FlightNumber,
//                         airlineName: flight.Segments[0][0].Airline.AirlineName,
//                         airlineCode: flight.Segments[0][0].Airline.AirlineCode,
//                         isLCC: flight.IsLCC,
//                         journeyType: searchParams.journeyType,
//                         ResultIndex: flight.ResultIndex,
//                         validatingAirline: flight.ValidatingAirline,
//                         duration,
//                         tripDetails: {
//                             origin: flight.Segments[0][0].Origin.Airport.CityName,
//                             destination: flight.Segments[0][0].Destination.Airport.CityName,
//                             departureTime: flight.Segments[0][0].Origin.DepTime,
//                             arrivalTime: flight.Segments[0][0].Destination.ArrTime,
//                         },
//                         totalFare,
//                         ...fareBreakdown
//                     };
//                 })
//                 // Apply price filter if specified
//                 .filter(flight => {
//                     if (minPrice && flight.totalFare < minPrice) return false;
//                     if (maxPrice && flight.totalFare > maxPrice) return false;
//                     return true;
//                 })
//                 // Apply duration filter if specified
//                 .filter(flight => {
//                     if (minDuration && flight.duration < minDuration) return false;
//                     if (maxDuration && flight.duration > maxDuration) return false;
//                     return true;
//                 })
//                 .value();

//             // Add to appropriate array
//             if (isReturnTrip) {
//                 structuredResults.return.push(...processedFlights);
//             } else {
//                 structuredResults.onward.push(...processedFlights);
//             }
//         });

//         // Add metadata about price and duration ranges
//         const allFlights = [...structuredResults.onward, ...structuredResults.return];
//         const metadata = {
//             priceRange: {
//                 min: _.min(_.map(allFlights, 'totalFare')),
//                 max: _.max(_.map(allFlights, 'totalFare'))
//             },
//             durationRange: {
//                 min: _.min(_.map(allFlights, 'duration')),
//                 max: _.max(_.map(allFlights, 'duration'))
//             },
//             totalFlights: allFlights.length,
//             filteredFlights: allFlights.length
//         };

//         return {
//             ...structuredResults,
//             metadata
//         };

//     } catch (error) {
//         console.error('Error fetching flights:', error.message);
//         throw error;
//     }
// }

async function getFlightRule(req) {
  console.log(req.body);
  const { traceId, resultIndex } = req.body;

  const payload = {
    EndUserIp: req.headers?.['x-forwarded-for'] || req.ip || '3.109.160.75',
    TokenId: await getApiToken(),
    TraceId: traceId,
    ResultIndex: resultIndex,
  };

  try {
    const response = await tboPost(
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/FareRule',
      payload,
      {
        headers: {
          'Accept-Encoding': 'gzip, deflate',
        },
      }
    );

    if (response.data.Error) {
      return {
        message: 'Error fetching fare rules',
        error: response.data.Error,
      };
    }

    console.log(response.data);
    const fareRules = response.data.Response.FareRules;

    //   await db.fareRule.create({
    // 	traceId,
    // 	resultIndex,
    // 	fareRules,
    //   });

    return fareRules;
  } catch (error) {
    console.error('Error fetching fare rules:', error.message);
    throw error;
  }
}

const getFareQuote = async (req, res) => {
  const { traceId, resultIndex } = req.body;

  const payload = {
    EndUserIp: req.headers?.['x-forwarded-for'] || req.ip || '3.109.160.75',
    TokenId: await getApiToken(),
    TraceId: traceId,
    ResultIndex: resultIndex,
  };

  try {
    const apiUrl =
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/FareQuote';
    // Make API call
    const response = await tboPost(apiUrl, payload, {
      headers: {
        'Accept-Encoding': 'gzip, deflate',
      },
    });
    const fareQuote = response.data;
    console.log(fareQuote, 'fareQuote');
    if (fareQuote.Response.ResponseStatus === 1) {
      const fareDetails = fareQuote.Response.Results.Fare;
      console.log(fareDetails, 'fareDetails');
      const segments = fareQuote.Response.Results.Segments;

      // Extract fare and segment details
      const formattedResponse = {
        isPriceChanged: fareQuote.Response.IsPriceChanged,
        isRefundable: fareQuote.Response.Results.IsRefundable, // Refund status
        penalty: fareQuote.Penalty,
        reissueCharge: fareQuote.ReissueCharge,
        cancellationCharge: fareQuote.CancellationCharge,
        fare: {
          currency: fareDetails.Currency,
          baseFare: fareDetails.BaseFare,
          taxes: {
            yqTax: fareDetails.YQTax,
            otherCharges: fareDetails.OtherCharges,
            serviceFee: fareDetails.ServiceFee,
          },
          transactionFee: fareDetails.TransactionFee,
          incentives: {
            commissionEarned: fareDetails.CommissionEarned,
            tdsOnCommission: fareDetails.TdsOnCommission,
            tdsOnPLB: fareDetails.TdsOnPLB,
            tdsOnIncentive: fareDetails.TdsOnIncentive,
          },
          finalPrice: fareDetails.PublishedFare, // Total payable amount
          offeredFare: fareDetails.OfferedFare, // Total Offered amount
        },
        fareBreakdown: fareQuote.Response.Results.FareBreakdown.map(
          (breakdown) => ({
            passengerType: breakdown.PassengerType,
            passengerCount: breakdown.PassengerCount,
            baseFare: breakdown.BaseFare,
            tax: breakdown.Tax,
          })
        ),
        segments: segments.map((segmentArray) =>
          segmentArray.map((segment) => ({
            airline: `${segment.Airline.AirlineName} (${segment.Airline.AirlineCode})`,
            flightNumber: segment.Airline.FlightNumber,
            baggage: segment.Baggage,
            cabinBaggage: segment.CabinBaggage,
            numberOfSeatAvailable: segment.NoOfSeatAvailable,
            departure: {
              city: segment.Origin.Airport.CityName,
              airport: segment.Origin.Airport.AirportCode,
              time: segment.Origin.DepTime,
            },
            arrival: {
              city: segment.Destination.Airport.CityName,
              airport: segment.Destination.Airport.AirportCode,
              time: segment.Destination.ArrTime,
            },
            duration: segment.Duration,
          }))
        ),
      };

      return fareQuote.Response;
    } else {
      console.error(
        'Error fetching fare rules:',
        fareQuote.Response.Error.ErrorMessage
      );
      throw fareQuote.Response.Error;
    }
  } catch (error) {
    console.error('Error fetching fare rules:', error.message);
    throw error;
  }
};

const callSsr = async () => {
  const apiUrl =
    'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/SSR';

  const payload = {
    EndUserIp: '3.109.160.75',
    TokenId: '63981545-96ef-4680-9289-b91a6ef7b59d',
    TraceId: '8bb7deb1-bff0-4cc0-8897-50aa6c6335bf',
    ResultIndex:
      'OB3[TBO]BLR-BLR-IN$COK-COK-IN$QP$1353$V2$Economy$$2024-10-13T11:00:00$2024-10-13T12:10:00$$7 Kg$T1$T1$$7MA$0$0$V9O7NBIX$$$0[TBO]1338$306$Adult$1$0[FBD]1338$306$Child$1$0[FBD]1750$0$Infant$1$0[TBO]109$UVBERUw3MDA1Ql8wMw==$$PUB$A-0[CM] |O-0[CM] |S-0$612$3814$1$INR$INR$True$INR$1$False$False$OneWay$$QP$RegularFare$8bb7deb1-bff0-4cc0-8897-50aa6c6335bf$$BookingAPI$0$False$INR$False$False$TBOIndia$False$0$63$$$False$True$False$False$-1$Normal$57748$QPDEL7005B_03$4426.00$$612$3814$Fixed$QP$$0$True[TBO]$$$$$$$[TBO]None',
  };
};

const bookeing = async () => {
  const apiUrl =
    'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/SSR';

  const payload = {
    EndUserIp: '3.109.160.75',
    TokenId: '63981545-96ef-4680-9289-b91a6ef7b59d',
    TraceId: '8bb7deb1-bff0-4cc0-8897-50aa6c6335bf',
    ResultIndex:
      'OB3[TBO]BLR-BLR-IN$COK-COK-IN$QP$1353$V2$Economy$$2024-10-13T11:00:00$2024-10-13T12:10:00$$7 Kg$T1$T1$$7MA$0$0$V9O7NBIX$$$0[TBO]1338$306$Adult$1$0[FBD]1338$306$Child$1$0[FBD]1750$0$Infant$1$0[TBO]109$UVBERUw3MDA1Ql8wMw==$$PUB$A-0[CM] |O-0[CM] |S-0$612$3814$1$INR$INR$True$INR$1$False$False$OneWay$$QP$RegularFare$8bb7deb1-bff0-4cc0-8897-50aa6c6335bf$$BookingAPI$0$False$INR$False$False$TBOIndia$False$0$63$$$False$True$False$False$-1$Normal$57748$QPDEL7005B_03$4426.00$$612$3814$Fixed$QP$$0$True[TBO]$$$$$$$[TBO]None',
  };
};

// without handle the is Price changes key

// const Ticket = async (req, res) => {
// 	const { TraceId, ResultIndex, PassengersInput, FareBreakdown, Baggage, MealDynamic, SeatDynamic } = req.body;

// 	if (!FareBreakdown || !PassengersInput) {
// 		throw { error: 'FareBreakdown and PassengersInput are required.' }
// 	}

// 	try {
// 		// Process FareBreakdown to calculate passenger fares
// 		const Passengers = PassengersInput.map((passengerInput, index) => {
// 			const { PaxType } = passengerInput;
// 			const breakdown = FareBreakdown.find(b => b.PassengerType === PaxType);
// 			console.log(breakdown)
// 			const passengerCount = breakdown.PassengerCount || 1;

// 			// Split BaseFare and Tax
// 			const BaseFare = breakdown.BaseFare / passengerCount;
// 			const Tax = breakdown.Tax / passengerCount;

// 			return {
// 				...passengerInput,
// 				Fare: {
// 					BaseFare: parseFloat(BaseFare.toFixed(2)),
// 					Tax: parseFloat(Tax.toFixed(2)),
// 					YQTax: breakdown.YQTax || 0,
// 					AdditionalTxnFeePub: breakdown.AdditionalTxnFeePub || 0,
// 					AdditionalTxnFeeOfrd: breakdown.AdditionalTxnFeeOfrd || 0,
// 				},
// 				Baggage: Baggage || [], // Add baggage details dynamically
// 				MealDynamic: MealDynamic || [], // Add meal details dynamically
// 				SeatDynamic: SeatDynamic || [], // Add seat details dynamically
// 				GSTCompanyAddress: "",
// 				GSTCompanyContactNumber: "",
// 				GSTCompanyName: "",
// 				GSTNumber: "",
// 				GSTCompanyEmail: ""
// 			};
// 		});

// 		// Construct final payload
// 		const finalPayload = {
// 			TraceId,
// 			ResultIndex,
// 			Passengers
// 		};
// 		console.log(finalPayload.Passengers[0].Fare, "final payload");

// 		finalPayload.EndUserIp = req.headers['x-forwarded-for'] || req.ip || '3.109.160.75'
// 			finalPayload.TokenId = await getApiToken()
//         // Call booking API

// 		const apiUrl = 'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Ticket';
// 		// Make API call
// 		const response = await axios.post(apiUrl, finalPayload);

// 		return response.data.Response

// 	} catch (error) {
// 		console.error("Error fetching fare rules:", error.message);
// 		throw error;
// 	}
// }

const Ticket = async (req, res) => {
  const {
    TraceId,
    ResultIndex,
    PassengersInput,
    FareBreakdown,
    Baggage,
    MealDynamic,
    SeatDynamic,
    IsPriceChangeAccepted, // New parameter for handling price changes
    PreviousResponse, // Store previous response for price comparison
  } = req.body;

  // Validation
  if (!FareBreakdown || !PassengersInput) {
    throw { error: 'FareBreakdown and PassengersInput are required.' };
  }

  try {
    // Process FareBreakdown to calculate passenger fares
    const Passengers = PassengersInput.map((passengerInput, index) => {
      const { PaxType } = passengerInput;
      const breakdown = FareBreakdown.find((b) => b.PassengerType === PaxType);

      if (!breakdown) {
        throw {
          error: `No fare breakdown found for passenger type: ${PaxType}`,
        };
      }

      const passengerCount = breakdown.PassengerCount || 1;
      const BaseFare = breakdown.BaseFare / passengerCount;
      const Tax = breakdown.Tax / passengerCount;

      const passengerPayload = {
        ...passengerInput,
        Fare: {
          BaseFare: parseFloat(BaseFare.toFixed(2)),
          Tax: parseFloat(Tax.toFixed(2)),
          YQTax: parseFloat((breakdown.YQTax || 0).toFixed(2)),
          AdditionalTxnFeePub: parseFloat(
            (breakdown.AdditionalTxnFeePub || 0).toFixed(2)
          ),
          AdditionalTxnFeeOfrd: parseFloat(
            (breakdown.AdditionalTxnFeeOfrd || 0).toFixed(2)
          ),
        },
      };

      // Conditionally add GST fields
      const gstFields = [
        'GSTCompanyAddress',
        'GSTCompanyContactNumber',
        'GSTCompanyName',
        'GSTNumber',
        'GSTCompanyEmail',
      ];

      gstFields.forEach((field) => {
        if (passengerInput[field]) {
          passengerPayload[field] = passengerInput[field];
        }
      });

      // Conditionally add Baggage, MealDynamic, and SeatDynamic
      if (Baggage && Baggage.length > 0) {
        passengerPayload.Baggage = Baggage;
      }
      if (MealDynamic && MealDynamic.length > 0) {
        passengerPayload.MealDynamic = MealDynamic;
      }
      if (SeatDynamic && SeatDynamic.length > 0) {
        passengerPayload.SeatDynamic = SeatDynamic;
      }

      return passengerPayload;
    });

    // Construct final payload
    const finalPayload = {
      TraceId,
      ResultIndex,
      Passengers,
      EndUserIp: '3.109.160.75',
      TokenId: await getApiToken(),
      // IsPriceChangeAccepted: !!IsPriceChangeAccepted // Convert to boolean
    };

    //   const finalPayload = {
    // 	"TraceId": "8e781667-acc5-46d8-8336-14d4a4c43475",
    // 	"ResultIndex": "OB2[TBO]96As/IInKEqIFIb4/ic0UsogeO1giUsWcTorS9G8TCSo1FLrUfN6s0uEb1K0tSOJXMs9qUpmebGoqcQvr5ce3rVeIEQaEHLBR+chL8P+vDzygMFlOJy3n9If18yHBfnpYasc3fV3fvROM3DFK2vBEu3wyQiLIMWZ4ICc1BnQ9E19Nxh307OXKsm5RsH7AXT4tSp7x2o9MKmQpb20gC79IhXlnUhHrsRvpSrcAyr8X/LXbQeNWAVliz0VTx2U8dGtWAUqB8IbkQZ3eLdVEIG6N5H+wWzRbzbUHCLIOSu5dUDmQMf9lzEhiSpWoT9kNALydaH1NygGz8yqAwkG2MvaOo+Ij8wzK8C+IPaJzSaFUa45cKaB32hF3vikyq7bzSXqovRR4dZ2SvDPCpLM+KBWSu2ZmBlHuJTEjJsR4O/TJIDupi9/RfmEjmZQorRt/8Ab+anpgOgTnYjsIv8btQLb3+k5k6QLfc/RLLI+nWBeC1LpV8xUqTSZ+7oOvxb7XM8NbUQsPsrqBdpgrgA6lEVkJ8O0O9G7yzMyDRyPuv4bcc31fWpoIiFd12WodXeUVyijhnonqgxzrzeVMv5eBI8uGw==",
    // 	"Passengers": [
    // 	  {
    // 		"Title": "Mr",
    // 		"FirstName": "John",
    // 		"LastName": "Doe",
    // 		"PaxType": 1,
    // 		"DateOfBirth": "1987-12-06T00:00:00",
    // 		"Gender": 1,
    // 		"PassportNo": "A1234567",
    // 		"PassportExpiry": "2030-12-06T00:00:00",
    // 		"AddressLine1": "123 Test Street",
    // 		"City": "New Delhi",
    // 		"CountryCode": "IN",
    // 		"CountryName": "India",
    // 		"Nationality": "IN",
    // 		"ContactNo": "9876543210",
    // 		"Email": "john.doe@example.com",
    // 		"IsLeadPax": true,
    // 		"Fare": {
    // 		  "BaseFare": 3753,
    // 		  "Tax": 1237,
    // 		  "YQTax": 0,
    // 		  "AdditionalTxnFeePub": 0,
    // 		  "AdditionalTxnFeeOfrd": 0,
    // 		  "OtherCharges": 0
    // 		},
    // 		"GSTCompanyAddress": "",
    // 		"GSTCompanyContactNumber": "",
    // 		"GSTCompanyName": "",
    // 		"GSTNumber": "",
    // 		"GSTCompanyEmail": ""
    // 	  }
    // 	],
    // 	"EndUserIp": "::1",
    // 	"TokenId": "493774a7-47d5-404d-8e54-30e719efb4f3"
    //   };

    console.log(JSON.stringify(finalPayload), 'finalPayload');
    const apiUrl =
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Ticket';
    const response = await tboPost(apiUrl, finalPayload, {
      headers: {
        'Accept-Encoding': 'gzip, deflate',
      },
    });
    console.log(response, 'response');
    // Handle price or time changes
    if (response.data.Response) {
      const ticketResponse = response.data.Response;

      // Check for price or time changes
      if (ticketResponse.IsPriceChanged || ticketResponse.IsTimeChanged) {
        // If price change is not accepted, return the response for client handling
        if (!IsPriceChangeAccepted) {
          return {
            ...ticketResponse,
            requiresResubmission: true,
            message: `${ticketResponse.IsPriceChanged ? 'Price' : ''}${
              ticketResponse.IsPriceChanged && ticketResponse.IsTimeChanged
                ? ' and '
                : ''
            }${
              ticketResponse.IsTimeChanged ? 'Time' : ''
            } has changed. Please review and submit again.`,
          };
        }

        // Validate new price against old price if available
        if (PreviousResponse && ticketResponse.IsPriceChanged) {
          const priceChange = calculatePriceChange(
            PreviousResponse,
            ticketResponse
          );
          console.log(`Price changed by ${priceChange.percentage}%`);
          throw {
            error: 'Price and Timings are changed ',
            priceChange,
          };
        }
      }

      // Check ticket status
      if (ticketResponse.TicketStatus === 8) {
        // PriceChanged status
        return {
          ...ticketResponse,
          requiresResubmission: true,
          message: 'Price has changed. Please resubmit with updated price.',
        };
      }

      if (ticketResponse.ResponseStatus == 1) {
        //  Save booking details to database
        let ticketData = await saveBookingDetails(response.data.Response, getUserIdFromRequest(req));
        return {
          success: true,
          data: ticketData,
        };
      }
    }

    return response.data.Response;
  } catch (error) {
    console.error('Error in ticket generation:', error);
    throw {
      error: error.message || 'Ticket generation failed',
      details: error.response?.data || error,
    };
  }
};

// Helper function to calculate price change percentage
const calculatePriceChange = (previousResponse, newResponse) => {
  const getPassengerTotalFare = (passenger) => {
    const fare = passenger.Fare;
    return (
      (fare.BaseFare || 0) +
      (fare.Tax || 0) +
      (fare.YQTax || 0) +
      (fare.AdditionalTxnFeePub || 0)
    );
  };

  const previousTotal = previousResponse.Passengers.reduce(
    (sum, passenger) => sum + getPassengerTotalFare(passenger),
    0
  );

  const newTotal = newResponse.Passengers.reduce(
    (sum, passenger) => sum + getPassengerTotalFare(passenger),
    0
  );

  const difference = newTotal - previousTotal;
  const percentage = ((difference / previousTotal) * 100).toFixed(2);

  return {
    previousTotal,
    newTotal,
    difference,
    percentage: parseFloat(percentage),
  };
};

// const saveBookingDetails = async (response) => {
//     const {
//       TraceId,
//       BookingId,
//       PNR,
//       IsPriceChanged,
//       IsTimeChanged,
//       IsLCC,
//       Invoice: { InvoiceId, InvoiceNo, InvoiceAmount },
//       Passengers,
//       LoggedInUserId,
//     } = response;

//     // Transform passenger details
//     const passengerDetails = Passengers.map((pax) => ({
//       PaxId: pax.PaxId,
//       Title: pax.Title,
//       FirstName: pax.FirstName,
//       LastName: pax.LastName,
//       PaxType: pax.PaxType,
//       DateOfBirth: pax.DateOfBirth,
//       Gender: pax.Gender,
//       City: pax.City,
//       CountryCode: pax.CountryCode,
//       CountryName: pax.CountryName,
//       Nationality: pax.Nationality,
//       ContactNo: pax.ContactNo,
//       Email: pax.Email,
//       IsLeadPax: pax.IsLeadPax,
//       PassportNo: pax.PassportNo,
//       AddressLine1: pax.AddressLine1,
//       Ticket: {
//         TicketId: pax.Ticket?.TicketId,
//         TicketNumber: pax.Ticket?.TicketNumber,
//         IssueDate: pax.Ticket?.IssueDate,
//         Status: pax.Ticket?.Status,
//       },
//       Fare: {
//         PublishedFare: pax.Fare?.PublishedFare,
//         OfferedFare: pax.Fare?.OfferedFare,
//       },
//       SegmentAdditionalInfo: pax.SegmentAdditionalInfo,
//     }));

//     // Data to Save
//     const bookingData = {
//       traceId: TraceId,
//       bookingId: BookingId,
//       pnr: PNR,
//       isPriceChanged: IsPriceChanged,
//       isTimeChanged: IsTimeChanged,
//       isLcc: IsLCC,
//       invoiceId: InvoiceId,
//       invoiceNo: InvoiceNo,
//       invoiceAmount: InvoiceAmount,
//       passengers: passengerDetails, // Save as JSON
//       loggedInUserId: LoggedInUserId,
//     };

//     try {
//       // Save to Database
//       const Booking = require('./models/Booking'); // Adjust the path as needed
//       await Booking.create(bookingData);

//       console.log("Booking details saved successfully!");
//     } catch (error) {
//       console.error("Error saving booking details:", error);
//     }
//   };

const saveBookingDetails = async (response, userId = 0) => {
  const {
    TraceId,
    ResponseStatus,
    Response: {
      BookingId,
      PNR,
      IsPriceChanged,
      IsTimeChanged,
      FlightItinerary: {
        IsLCC,
        Invoice: [{ InvoiceId, InvoiceNo, InvoiceAmount }],
        Segments,
        Passenger,
      },
    },
  } = response;

  // Transform passenger details
  const passengerDetails = response.Response.FlightItinerary.Passenger.map(
    (pax) => ({
      PaxId: pax.PaxId,
      Title: pax.Title,
      FirstName: pax.FirstName,
      LastName: pax.LastName,
      PaxType: pax.PaxType,
      DateOfBirth: pax.DateOfBirth,
      Gender: pax.Gender,
      City: pax.City,
      CountryCode: pax.CountryCode,
      CountryName: pax.CountryName,
      Nationality: pax.Nationality,
      ContactNo: pax.ContactNo,
      Email: pax.Email,
      IsLeadPax: pax.IsLeadPax,
      PassportNo: pax.PassportNo,
      AddressLine1: pax.AddressLine1,
      Ticket: {
        TicketId: pax.Ticket?.TicketId,
        TicketNumber: pax.Ticket?.TicketNumber,
        IssueDate: pax.Ticket?.IssueDate,
        Status: pax.Ticket?.Status,
      },
      Fare: {
        PublishedFare: pax.Fare?.PublishedFare,
        OfferedFare: pax.Fare?.OfferedFare,
      },
      SegmentAdditionalInfo: pax.SegmentAdditionalInfo,
    })
  );

  // Transform segments details
  const segmentDetails = response.Response.FlightItinerary.Segments.map(
    (segment) => ({
      Airline: segment.Airline,
      Origin: segment.Origin,
      Destination: segment.Destination,
      CabinBaggage: segment.CabinBaggage,
      Duration: segment.Duration,
      FlightStatus: segment.FlightStatus,
    })
  );

  // Data to Save
  const bookingData = {
    userId,
    traceId: TraceId,
    bookingId: BookingId,
    pnr: PNR,
    isPriceChanged: IsPriceChanged,
    isTimeChanged: IsTimeChanged,
    isLcc: IsLCC,
    invoiceId: InvoiceId,
    invoiceNo: InvoiceNo,
    invoiceAmount: InvoiceAmount,
    passengers: passengerDetails,
    segments: segmentDetails,
  };

  console.log(bookingData, 'bookingData');

  try {
    await db.bookingDetails.create(bookingData);

    console.log('Booking details saved successfully!');
    return bookingData;
  } catch (error) {
    console.error('Error saving booking details:', error);
    throw error;
  }
};

/**
 * Book API for Non-LCC Airlines
 * Creates a held booking with PNR
 */
const NonLCCBooking = async (req, res) => {
  console.log(';eflken');
  const { TraceId, ResultIndex, PassengersInput, FareBreakdown } = req.body;
  try {
    // Validation
    if (!FareBreakdown || !PassengersInput) {
      return 'FareBreakdown, PassengersInput, and Segments are required.';
    }
    // Process passengers as per FareBreakdown
    const Passengers = PassengersInput.map((passengerInput) => {
      const { PaxType } = passengerInput;
      const breakdown = FareBreakdown.find((b) => b.PassengerType === PaxType);

      if (!breakdown) {
        throw {
          error: `No fare breakdown found for passenger type: ${PaxType}`,
        };
      }

      const passengerCount = breakdown.PassengerCount || 1;
      const BaseFare = breakdown.BaseFare / passengerCount;
      const Tax = breakdown.Tax / passengerCount;

      return {
        ...passengerInput,
        Fare: {
          BaseFare: parseFloat(BaseFare.toFixed(2)),
          Tax: parseFloat(Tax.toFixed(2)),
          YQTax: parseFloat((breakdown.YQTax || 0).toFixed(2)),
          AdditionalTxnFeePub: parseFloat(
            (breakdown.AdditionalTxnFeePub || 0).toFixed(2)
          ),
          AdditionalTxnFeeOfrd: parseFloat(
            (breakdown.AdditionalTxnFeeOfrd || 0).toFixed(2)
          ),
        },
      };
    });

    const finalBookingPayload = {
      TraceId,
      ResultIndex,
      Passengers,
      EndUserIp: '3.109.160.75',
      TokenId: await getApiToken(),
    };

    const bookingApiUrl =
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Book';
    const bookingResponse = await tboPost(
      bookingApiUrl,
      finalBookingPayload,
      {
        headers: {
          'Accept-Encoding': 'gzip, deflate',
        },
      }
    );

    // if (bookingResponse.data.ResponseStatus === 1) {
    //     // Return booking details for ticketing step
    //     return {
    //         success: true,
    //         bookingDetails: bookingResponse.data.Response
    //     }
    // } else {
    //     throw { error: 'Booking failed', details: bookingResponse.data };
    // }

    return bookingResponse.data.Response;
  } catch (error) {
    console.error('Error in Bookin request:', error);
    throw error;
  }
};

/**
 * Ticket API for Non-LCC Airlines
 * Issues tickets for held bookings
 */
const NonLCCTicket = async (req, res) => {
  const {
    TraceId,
    BookingId, // The ID returned by the Booking API
    IsPriceChangeAccepted,
    PNR,
    PreviousResponse,
  } = req.body;

  // Validation
  if (!TraceId || !BookingId) {
    throw { error: 'TraceId and BookingId are required for ticketing.' };
  }

  try {
    const ticketPayload = {
      TraceId,
      BookingId,
      PNR,
      ...(IsPriceChangeAccepted ? { IsPriceChangeAccepted } : {}),
      EndUserIp: req.headers?.['x-forwarded-for'] || req.ip || '3.109.160.75',
      TokenId: await getApiToken(),
    };

    const ticketApiUrl =
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/Ticket';
    const ticketResponse = await tboPost(ticketApiUrl, ticketPayload, {
      headers: {
        'Accept-Encoding': 'gzip, deflate',
      },
    });

    if (ticketResponse.data.Response) {
      const ticketData = ticketResponse.data.Response;

      // Handle price or time changes
      if (ticketData.IsPriceChanged || ticketData.IsTimeChanged) {
        if (!IsPriceChangeAccepted) {
          return res.status(400).json({
            ...ticketData,
            requiresResubmission: true,
            message: `${ticketData.IsPriceChanged ? 'Price' : ''}${
              ticketData.IsPriceChanged && ticketData.IsTimeChanged
                ? ' and '
                : ''
            }${
              ticketData.IsTimeChanged ? 'Time' : ''
            } has changed. Please review and resubmit.`,
          });
        }

        // Validate price difference if applicable
        if (PreviousResponse && ticketData.IsPriceChanged) {
          const priceChange = calculatePriceChange(
            PreviousResponse,
            ticketData
          );
          console.log(`Price changed by ${priceChange.percentage}%`);
          throw {
            error: 'Price and Timings are changed',
            priceChange,
          };
        }
      }

      // Check ticket status
      if (ticketData.TicketStatus === 8) {
        return {
          ...ticketData,
          requiresResubmission: true,
          message: 'Price has changed. Please resubmit with updated price.',
        };
      }

      if (ticketData.ResponseStatus === 1) {
        // Save ticket details to database
        await saveBookingDetails(ticketData, getUserIdFromRequest(req));
        return {
          success: true,
          data: ticketData,
        };
      }
    }

    return ticketResponse.data.Response;
  } catch (error) {
    console.error('Error in Non-LCC Ticketing:', error);
    throw error;
  }
};

const getBookingDetails = async (req) => {
  const { traceId, bookingId, pnr } = req.body;

  // Construct payload dynamically based on input
  const payload = {
    EndUserIp: req.headers?.['x-forwarded-for'] || req.ip || '3.109.160.75',
    TokenId: await getApiToken(),
    ...(traceId && { TraceId: traceId }),
    ...(bookingId && { BookingId: bookingId }),
    ...(pnr && { PNR: pnr }),
  };

  try {
    const apiUrl =
      'http://api.tektravels.com/BookingEngineService_Air/AirService.svc/rest/GetBookingDetails';
    const response = await tboPost(apiUrl, payload, {
      headers: {
        'Accept-Encoding': 'gzip, deflate',
      },
    });
    const bookingDetails = response.data;

    if (bookingDetails.Response.ResponseStatus === 1) {
      const result = bookingDetails.Response.Results;

      const formattedResponse = {
        bookingStatus: result.BookingStatus,
        pnr: result.PNR,
        traceId: bookingDetails.Response.TraceId,
        passengers: result.Passengers.map((passenger) => ({
          firstName: passenger.FirstName,
          lastName: passenger.LastName,
          ticketNumber: passenger.Ticket.TicketNumber,
        })),
        flightDetails: result.Segments.map((segment) => ({
          airline: `${segment.Airline.AirlineName} (${segment.Airline.AirlineCode})`,
          flightNumber: segment.Airline.FlightNumber,
          departure: {
            city: segment.Origin.Airport.CityName,
            airport: segment.Origin.Airport.AirportCode,
            time: segment.Origin.DepTime,
          },
          arrival: {
            city: segment.Destination.Airport.CityName,
            airport: segment.Destination.Airport.AirportCode,
            time: segment.Destination.ArrTime,
          },
          duration: segment.Duration,
        })),
      };

      return formattedResponse;
    } else {
      console.error(
        'Error fetching booking details:',
        bookingDetails.Response.Error.ErrorMessage
      );
      throw new Error(bookingDetails.Response.Error.ErrorMessage);
    }
  } catch (error) {
    console.error('Error fetching booking details:', error.message);
    throw error;
  }
};

const getSimpleFlightFilters = async (req) => {
  try {
    // Get flight search results
    const searchResults = await searchFlight(req);
    // console.log(searchResults, "searchResults");

    // Handle case where searchResults contains an error message
    if (searchResults && searchResults.message) {
      console.warn('Search results contain a message:', searchResults.message);
      return []; // Return an empty array or handle based on the message
    }

    // Validate search results structure
    if (
      !searchResults ||
      !Array.isArray(searchResults.onward) ||
      !Array.isArray(searchResults.return)
    ) {
      console.warn('Invalid searchResults structure:', searchResults);
      return []; // Return an empty array or an appropriate default value
    }

    // Combine onward and return flights
    const allFlights = [...searchResults.onward, ...searchResults.return];

    // Check if there are flights to process
    if (!allFlights.length) {
      console.warn('No flights found in search results');
      return []; // Return an empty array or an appropriate default value
    }

    // Group by airline and get minimum price for each
    const airlineFilters = _.chain(allFlights)
      .groupBy('airlineName')
      .map((flights, airlineName) => ({
        airlineName,
        airlineCode: flights[0]?.airlineCode || 'Unknown',
        priceStarts: _.floor(_.min(_.map(flights, 'totalFare')) || 0), // Handle undefined fares
      }))
      .sortBy('priceStarts')
      .value();

    return airlineFilters;
  } catch (error) {
    console.error('Error generating flight filters:', error.message);
    return []; // Return an empty array or an appropriate default value in case of an error
  }
};

module.exports = {
  getUserIdFromRequest,
  getFlight,
  searchFlight,
  getFlightRule,
  getFareQuote,
  Ticket,
  getSimpleFlightFilters,
  getBookingDetails,
  NonLCCBooking,
  NonLCCTicket,
};
