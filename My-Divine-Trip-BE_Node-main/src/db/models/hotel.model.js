module.exports = (sequelize, DataTypes) => {
	const hotel = sequelize.define(
		'hotel',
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
			address: {
				type: DataTypes.STRING(1000),  // Increased length
				allowNull: false,
				unique: false,
			},
			images: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			included: {
				type: DataTypes.ARRAY(DataTypes.INTEGER),
				allowNull: false,
			},
			status: {
				type: DataTypes.STRING,
				allowNull: true,
				defaultValue: true
			},
			action: {
				type: DataTypes.STRING,
				allowNull: true,
				defaultValue: "Active"
			},
			starts: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			trip_advisor_rating: {
				type: DataTypes.INTEGER,
				allowNull: false
			},
			trip_advisor_reviews: {
				type: DataTypes.STRING(1000),  // Increased length
				allowNull: false
			},
			rating: {
				type: DataTypes.INTEGER,
				allowNull: false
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
			max_persons_per_room: {
				type: DataTypes.ARRAY(DataTypes.JSON),
				allowNull: false,
			},
			roomType: {
				type: DataTypes.STRING,
				allowNull: false
			}
		},
		{
			tableName: 'hotel',
		}
	);

	hotel.associate = (models) => {
		hotel.belongsTo(models.city, {
			foreignKey: 'city_id',
			onDelete: 'CASCADE',
		});
	};

	return hotel;
};
