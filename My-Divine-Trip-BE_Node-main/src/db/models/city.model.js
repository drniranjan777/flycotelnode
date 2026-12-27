module.exports = (sequelize, DataTypes) => {
    const city = sequelize.define(
        'city',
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
            code: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            image: {
                type: DataTypes.STRING,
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
                defaultValue: 'Active'
            },
            isPopularDestinations: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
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
            tableName: 'city',
        }
    );

    city.associate = (models) => {
        city.belongsToMany(models.airport, {
            through: 'cityairport',
            foreignKey: 'city_id',
            otherKey: 'airport_id',
            onDelete: 'CASCADE',
        });
        city.hasMany(models.hotel, {
            foreignKey: 'city_id',
            onDelete: 'CASCADE',
        });
    };

   

    return city;
};
