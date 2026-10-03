module.exports = (sequelize, DataTypes) => {
	const TravellerDetails = sequelize.define('TravellerDetails', {
		id: {
			type: DataTypes.INTEGER,
			allowNull: false,
			primaryKey: true,
			autoIncrement: true,
		},
		bookingId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		travellerType: {
			type: DataTypes.ENUM('adult', 'child', 'infant'),
			allowNull: false,
		},
		firstName: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		lastName: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		dateOfBirth: {
			type: DataTypes.DATEONLY,
			allowNull: false,
		},
		gender: {
			type: DataTypes.ENUM('male', 'female'),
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
	}, {
		tableName: 'travellerDetails',
		timestamps: false,
	});

	return TravellerDetails;
};
