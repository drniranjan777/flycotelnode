module.exports = (sequelize, DataTypes) => {
    const FlightApiResponse = sequelize.define('flightApiResponse', {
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
        traceId: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        journeyType: {
            type: DataTypes.INTEGER, // 1 for one-way, 2 for round-trip
            allowNull: false,
        },
        isReturnTrip: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        segments: {
            type: DataTypes.JSON, // Store segments as JSON
            allowNull: false,
        },
        multipleStops: {
            type: DataTypes.BOOLEAN, // True if there are multiple stops
            allowNull: false,
        },
        stopsDetails: {
            type: DataTypes.JSON, // Array of stop details
            allowNull: true,
        },
        fareDetails: {
            type: DataTypes.JSON, // Store full fare details as JSON
            allowNull: false,
        },
        flightNumber: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        airlineName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        airlineCode: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        isLCC: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        ResultIndex: {
            type: DataTypes.TEXT, // Using TEXT for potentially large strings
            allowNull: false,
        },
        validatingAirline: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        duration: {
            type: DataTypes.INTEGER, // Duration in minutes
            allowNull: false,
        },
        totalFare: {
            type: DataTypes.DECIMAL(10, 2), // Total fare
            allowNull: false,
        },
        adultFare: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        childFare: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        infantFare: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        tripDetails: {
            type: DataTypes.JSON, // Details of the trip
            allowNull: false,
        },
    }, {
        tableName: 'flightApiResponse',
        timestamps: true,
        underscored: true,
    });

    return FlightApiResponse;
};
