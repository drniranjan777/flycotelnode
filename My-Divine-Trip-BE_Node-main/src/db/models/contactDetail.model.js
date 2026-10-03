module.exports = (sequelize, DataTypes) => {
	const ContactDetails = sequelize.define('ContactDetails', {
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
		firstName: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		lastName: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		email: {
			type: DataTypes.STRING,
			allowNull: false,
			validate: {
				isEmail: true,
			},
		},
		phoneNumber: {
			type: DataTypes.STRING,
			allowNull: false,
			validate: {
				isNumeric: true,
				len: [10, 15], // Assuming phone numbers between 10 to 15 digits
			},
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
		tableName: 'contactDetails',
		timestamps: false,
	});

	return ContactDetails;
};
