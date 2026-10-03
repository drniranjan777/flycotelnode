module.exports = (sequelize, DataTypes) => {
    const FlightSearch = sequelize.define(
        'FlightSearch',
        {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                autoIncrement: true,
            },
            searchNumber: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            resultIndex: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            resultFareType: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            currency: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            baseFare: {
                type: DataTypes.FLOAT,
                allowNull: false,
            },
            tax: {
                type: DataTypes.FLOAT,
                allowNull: false,
            },
            taxBreakup: {
                type: DataTypes.ARRAY(DataTypes.JSON),
                allowNull: false,
            },
            fareBreakdown: {
                type: DataTypes.ARRAY(DataTypes.JSON),
                allowNull: false,
            },
            segments: {
                type: DataTypes.ARRAY(DataTypes.JSONB),
                allowNull: false,
            },
            fareRules: {
                type: DataTypes.ARRAY(DataTypes.JSONB),
                allowNull: true,
            },
            airlineCode: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            validatingAirline: {
                type: DataTypes.STRING,
                allowNull: false,
            },
        },
        {
            tableName: 'flightSearches',
            timestamps: true,
            createdAt: 'created_date_time',
            updatedAt: 'modified_date_time',
        }
    );

    return FlightSearch;
};
