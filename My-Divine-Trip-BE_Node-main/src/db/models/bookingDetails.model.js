// module.exports = (sequelize, DataTypes) => {
// 	const BookingDetails = sequelize.define(
// 		'bookingDetails',
// 		{
// 			id: {
// 				type: DataTypes.INTEGER,
// 				allowNull: false,
// 				primaryKey: true,
// 				autoIncrement: true,
// 			},
// 			userId: {
// 				type: DataTypes.INTEGER,
// 				allowNull: false
// 			},
// 			packageId: {
// 				type: DataTypes.INTEGER,
// 				allowNull: false
// 			},
// 			contactDetailsId: {
// 				type: DataTypes.INTEGER,
// 				allowNull: true
// 			},
// 			travellerDetailsIDs: {
// 				type: DataTypes.ARRAY(DataTypes.INTEGER),
// 				allowNull: true,
// 			},
// 			flightSearchId: {
// 				type: DataTypes.INTEGER,
// 				allowNull: true
// 			},
// 			adult: {
// 				type: DataTypes.INTEGER,
// 				allowNull: false
// 			},
// 			child: {
// 				type: DataTypes.INTEGER,
// 				allowNull: false
// 			},
// 			infant: {
// 				type: DataTypes.INTEGER,
// 				allowNull: false
// 			},
// 			flightIncluded: {
// 				type: DataTypes.BOOLEAN,
// 				allowNull: true
// 			},
// 			cab: {
// 				type: DataTypes.JSON, // Storing the cab details as an object
// 				allowNull: false,
// 			},
// 			hotel: {
// 				type: DataTypes.ARRAY(DataTypes.JSON), // Storing the hotel details as an object
// 				allowNull: false,
// 			},
// 			total: {
// 				type: DataTypes.INTEGER,
// 				allowNull: true
// 			},
// 			payMent: {
// 				type: DataTypes.BOOLEAN,
// 				allowNull: true,
// 			},
// 			payMentInfoId: {
// 				type: DataTypes.INTEGER,
// 				allowNull: true
// 			},
// 			startDate: {
// 				type: DataTypes.DATE,
// 				allowNull: false,
// 			},
// 			endDate: {
// 				type: DataTypes.DATE,
// 				allowNull: false,
// 			},
// 			created_date_time: {
// 				type: DataTypes.DATE,
// 				defaultValue: DataTypes.NOW,
// 				allowNull: false,
// 			},
// 			modified_date_time: {
// 				type: DataTypes.DATE,
// 				defaultValue: DataTypes.NOW,
// 				allowNull: false,
// 			},
// 		},
// 		{
// 			tableName: 'bookingDetails'
// 		}
// 	);

// 	return BookingDetails;
// };







module.exports = (sequelize, DataTypes) => {
	const bookingDetails = sequelize.define(
		'bookingDetails',
		{
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				primaryKey: true,
				autoIncrement: true,
			},
			userId: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			traceId: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			bookingId: {
				type: DataTypes.STRING,
				allowNull: false,
				unique: true,
			},
			pnr: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			isPriceChanged: {
				type: DataTypes.BOOLEAN,
				allowNull: false,
			},
			isTimeChanged: {
				type: DataTypes.BOOLEAN,
				allowNull: false,
			},
			isLcc: {
				type: DataTypes.BOOLEAN,
				allowNull: false,
			},
			invoiceId: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			invoiceNo: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			invoiceAmount: {
				type: DataTypes.FLOAT,
				allowNull: false,
			},
			passengers: {
				type: DataTypes.JSONB, // Storing passenger details as JSON
				allowNull: false,
			},
			segments: {
				type: DataTypes.JSONB, // Storing passenger details as JSON
				allowNull: false,
			},
		},
		{
			tableName: 'bookingDetails',
			timestamps: false,
		}
	);

	return bookingDetails;
};

