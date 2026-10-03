module.exports = (sequelize, DataTypes) => {
    const airport = sequelize.define(
        'airport',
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
                type: DataTypes.STRING,
                allowNull: false,
            },
            action: {
                type: DataTypes.STRING,
                defaultValue: 'active'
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
            tableName: 'airport',
        }
    );

    airport.associate = (models) => {
        airport.belongsToMany(models.city, {
            through: 'cityairport',
            foreignKey: 'airport_id',
            otherKey: 'city_id',
            onDelete: 'CASCADE',
        });
    };

    return airport;
};
