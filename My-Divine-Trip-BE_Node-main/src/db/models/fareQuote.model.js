module.exports = (sequelize, DataTypes) => {
    const FareQuote = sequelize.define('fareQuote', {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        Fare: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        FareBreakdown: {
            type: DataTypes.ARRAY(DataTypes.JSON),
            allowNull: false,
        },
        Segments: {
            type: DataTypes.ARRAY(DataTypes.JSON), // Storing the cab details as an object
            allowNull: false,
        }
    }, {
        tableName: 'fareQuote', // Explicitly defining the table name
        timestamps: true,
        createdAt: 'created_date_time',
        updatedAt: 'modified_date_time',
        underscored: true, // Use snake_case for column names
    });

    return FareQuote;
};
