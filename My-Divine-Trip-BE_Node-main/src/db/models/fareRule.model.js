module.exports = (sequelize, DataTypes) => {
    const FareRule = sequelize.define(
        'FareRule',
        {
            id: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                autoIncrement: true,
            },
            airline: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            departureTime: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            destination: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            fareBasisCode: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            fareInclusions: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            fareRestriction: {
                type: DataTypes.JSON,
                allowNull: true,
            },
            fareRuleDetail: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            flightSearch: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            origin: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            returnDate: {
                type: DataTypes.DATE,
                allowNull: false,
            },
        },
        {
            tableName: 'fareRules',
            timestamps: true,
            createdAt: 'created_date_time',
            updatedAt: 'modified_date_time',
        }
    );

    return FareRule;
};
