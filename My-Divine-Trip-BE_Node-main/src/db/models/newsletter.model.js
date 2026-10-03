module.exports = (sequelize, DataTypes) => {
  const Newsletter = sequelize.define(
    'Newsletter',
    {
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'active',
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
      tableName: 'newsletter',
    }
  );

  return Newsletter;
};
