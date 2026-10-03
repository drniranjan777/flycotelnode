module.exports = (sequelize, DataTypes) => {
	const package = sequelize.define(
		'package',
		{
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				primaryKey: true,
				autoIncrement: true,
			},
			name: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			images: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			flightIncluded: {
				type: DataTypes.BOOLEAN,
				allowNull: false,
				defaultValue: true,
			},
			packageType: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			miscellaneousFees: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			included: {
				type: DataTypes.ARRAY(DataTypes.INTEGER),
				allowNull: false,
			},
			status: {
				type: DataTypes.STRING,
				allowNull: true,
				defaultValue: true,
			},
			action: {
				type: DataTypes.STRING,
				allowNull: true,
				defaultValue: 'active',
			},
			metaData: {
				type: DataTypes.ARRAY(DataTypes.JSON),
				allowNull: true,
			},
			categoryId: {
				type: DataTypes.ARRAY(DataTypes.INTEGER),
				allowNull: false,
			},
			flightStops: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			night: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			day: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			travelConvenienceFee: {
				type: DataTypes.JSON,
				allowNull: false,
			},
			hotel: {
				type: DataTypes.ARRAY(DataTypes.JSONB),
				allowNull: false,
			},
			cities: {
				type: DataTypes.ARRAY(DataTypes.JSONB),
				allowNull: false,
			},
			cab: {
				type: DataTypes.ARRAY(DataTypes.JSONB),
				allowNull: false,
			},
			basePrice: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			itenarary: {
				type: DataTypes.ARRAY(DataTypes.JSON),
				allowNull: false,
			},
			overview: {
				type: DataTypes.TEXT,
				allowNull: true,
			},
			departureFlightTime: {
				type: DataTypes.STRING,
				allowNull: true,
			},
			arrivalFlightTime: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			created_date_time: {
				type: DataTypes.DATE,
				defaultValue: DataTypes.NOW,
				allowNull: false,
			},
			modified_date_time: {
				type: DataTypes.DATE,
				defaultValue: DataTypes.NOW,
				allowNull: false,
			},
			pickup_point: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			drop_point: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			bullet_points: {
				type: DataTypes.STRING,
				allowNull: false,
			},
		},
		{
			tableName: 'package',
		}
	);


	return package;
};
