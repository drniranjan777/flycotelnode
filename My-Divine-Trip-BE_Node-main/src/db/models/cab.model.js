module.exports = (sequelize, DataTypes) => {
	const cab = sequelize.define(
		'cab',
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
			image: {
				type: DataTypes.STRING,
				allowNull: false,
			},
			type: {
				type: DataTypes.STRING,
				allowNull: false
			},
			seats: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			day_rent: {
				type: DataTypes.INTEGER,
				allowNull: true,
			},
			description:{
				type: DataTypes.JSON,
				allowNull: true,
			},
			status: {
				type: DataTypes.BOOLEAN,
				allowNull: true,
				defaultValue: true
			},
			action: {
				type: DataTypes.STRING,
				allowNull: false,
				defaultValue: "Active"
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
			}
		},
		{
			/**
			 * By default, sequelize will automatically transform all passed model names into plural
			 * References: https://sequelize.org/master/manual/model-basics.html#table-name-inference
			 */
			tableName: 'cab',
		}
	);


	return cab;
};
