module.exports = (sequelize, DataTypes) => {
	const api_tokens = sequelize.define(
		'api_tokens',
		{
			id: {
				type: DataTypes.INTEGER,
				allowNull: false,
				primaryKey: true,
				autoIncrement: true,
			},
            token_id: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
            },
            expiration_time:{
                type: DataTypes.DATE,
                allowNull: false,
                validate: {
                    isDate: true,
                }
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
		},
		{
			/**
			 * By default, sequelize will automatically transform all passed model names into plural
			 * References: https://sequelize.org/master/manual/model-basics.html#table-name-inference
			 */
			tableName: 'api_tokens',
		}
	);


	return api_tokens;
};
